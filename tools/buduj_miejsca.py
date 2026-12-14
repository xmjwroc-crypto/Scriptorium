# -*- coding: utf-8 -*-
"""Buduje dane mapy miejsc biblijnych (public/miejsca/).
Źródła: OpenBible.info Bible-Geocoding-Data (CC BY 4.0) oraz Natural Earth (domena publiczna, przez npm world-atlas).
Użycie: python buduj_miejsca.py <katalog Bible-Geocoding-Data> <land.geojson> <katalog wyjściowy>"""
import json, sys, os
from shapely.geometry import shape, box, mapping
from shapely.ops import unary_union

OB, LAND, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
BBOX = (17.0, 9.0, 50.0, 43.0)  # lon0, lat0, lon1, lat1
os.makedirs(OUT, exist_ok=True)

def r3(c): return [round(c[0], 3), round(c[1], 3)]
def rings(g, tol):
    g = g.simplify(tol, preserve_topology=True)
    out = []
    polys = [g] if g.geom_type == "Polygon" else list(getattr(g, "geoms", []))
    for p in polys:
        if p.geom_type != "Polygon" or p.is_empty: continue
        out.append([[r3(c) for c in p.exterior.coords]])
    return out

# --- miejsca
anc = [json.loads(l) for l in open(os.path.join(OB, "data", "ancient.jsonl"), encoding="utf8")]
places = []
for a in anc:
    best, bs, cands = None, -1, 0
    for idf in a.get("identifications", []) or []:
        for rs in idf.get("resolutions", []) or []:
            ll = rs.get("lonlat")
            if not ll: continue
            sc = (idf.get("score") or {}).get("vote_average", 0)
            cands += 1
            if sc > bs: bs, best = sc, (ll, rs.get("type") or (a.get("types") or [""])[0])
    if not best: continue
    lon, lat = [float(x) for x in best[0].split(",")]
    vs = []
    for v in a.get("verses", []) or []:
        it = v.get("instance_types", {}) or {}
        if it and "name" not in it: continue
        vs.append(v["osis"])
    if not vs: continue
    places.append({"i": a["id"], "n": a["friendly_id"], "t": best[1], "x": round(lon, 4), "y": round(lat, 4),
                   "u": 1 if cands > 1 else 0, "v": vs})
json.dump(places, open(os.path.join(OUT, "miejsca.json"), "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))

# --- podkład: ląd + jeziora + rzeki
_l = json.load(open(LAND))
land = shape(_l["features"][0]["geometry"]) if "features" in _l else shape(_l["geometry"])
clip = box(*BBOX)
land = land.buffer(0).intersection(clip)
base = {"bbox": BBOX, "land": rings(land, 0.01), "lakes": [], "rivers": []}
mod = {m["friendly_id"]: m for m in (json.loads(l) for l in open(os.path.join(OB, "data", "modern.jsonl"), encoding="utf8"))}
def gj(name):
    f = os.path.join(OB, "geometry", mod[name]["geojson_file"])
    d = json.load(open(f, encoding="utf8"))
    gs = [shape(x["geometry"]) for x in d["features"]] if "features" in d else [shape(d)]
    return unary_union(gs)
for nm in ["Dead Sea", "Sea of Galilee"]:
    if nm in mod:
        base["lakes"].append({"n": nm, "p": rings(gj(nm), 0.002)})
for nm in ["Jordan River", "Nile River", "Euphrates River", "Tigris River"]:
    if nm in mod:
        g = gj(nm).intersection(clip).simplify(0.01)
        ls = [g] if g.geom_type == "LineString" else list(getattr(g, "geoms", []))
        lines = [[r3(c) for c in l.coords] for l in ls if l.geom_type == "LineString"]
        base["rivers"].append({"n": nm, "l": lines})
json.dump(base, open(os.path.join(OUT, "podklad.json"), "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
print("miejsc:", len(places), "ląd poligonów:", len(base["land"]))
