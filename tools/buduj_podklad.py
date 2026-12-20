# -*- coding: utf-8 -*-
"""Buduje podklad mapy miejsc (public/miejsca/podklad.json).
Zrodla: Natural Earth 10m (land-10m.json z npm world-atlas, domena publiczna),
jeziora: OpenStreetMap (npm @geo-maps/earth-lakes-10m, ODbL),
rzeki i zatoki: OpenBible Bible-Geocoding-Data (CC BY 4.0).
Uzycie: python tools/buduj_podklad.py <land-10m.json> <lakes-10m map.geo.json> <Bible-Geocoding-Data> <out dir>"""
import json, sys, os
from shapely.geometry import shape, box, Polygon, LineString
from shapely.ops import unary_union, linemerge

LAND, LAKES, OB, OUT = sys.argv[1:5]
BBOX = (4.0, 5.0, 62.0, 47.0)
clip = box(*BBOX)

def topo_polys(path):
    t = json.load(open(path)); sc, tr = t["transform"]["scale"], t["transform"]["translate"]
    arcs = []
    for a in t["arcs"]:
        x = y = 0; p = []
        for dx, dy in a:
            x += dx; y += dy; p.append((x * sc[0] + tr[0], y * sc[1] + tr[1]))
        arcs.append(p)
    def ring(ix):
        p = []
        for i in ix:
            s = arcs[i] if i >= 0 else arcs[~i][::-1]
            p.extend(s if not p else s[1:])
        return p
    o = t["objects"]["land"]; gs = o["geometries"] if o["type"] == "GeometryCollection" else [o]
    for g in gs:
        for poly in (g["arcs"] if g["type"] == "MultiPolygon" else [g["arcs"]]):
            rs = [ring(r) for r in poly]
            try: yield Polygon(rs[0], rs[1:]).buffer(0)
            except Exception: pass

def r3(c): return [round(c[0], 3), round(c[1], 3)]
def polys_of(g):
    return [g] if g.geom_type == "Polygon" else [p for p in getattr(g, "geoms", []) if p.geom_type == "Polygon"]
def rings(g, tol, minarea=0.0):
    g = g.simplify(tol, preserve_topology=True); out = []
    for p in polys_of(g):
        if p.is_empty or p.area < minarea: continue
        out.append([[r3(c) for c in p.exterior.coords]] + [[r3(c) for c in h.coords] for h in p.interiors if Polygon(h).area >= minarea])
    return out

land = unary_union([p.intersection(clip) for p in topo_polys(LAND) if p.intersects(clip)])
base = {"bbox": BBOX, "land": rings(land, 0.004, 0.0004), "landC": rings(land, 0.03, 0.02), "lakes": [], "rivers": []}

# jeziora z OSM (duze) - polaczone w jedna geometrie
lk = json.load(open(LAKES))
lg0 = shape(lk["geometries"][0]) if lk["type"] == "GeometryCollection" else shape(lk)
lg = unary_union([q.buffer(0).intersection(clip) for q in getattr(lg0, "geoms", [lg0]) if q.intersects(clip)])
base["lakes"] = [{"n": "", "p": rings(lg, 0.004, 0.012)}]

mod = {m["friendly_id"]: m for m in (json.loads(l) for l in open(os.path.join(OB, "data", "modern.jsonl"), encoding="utf8"))}
def gj(name):
    d = json.load(open(os.path.join(OB, "geometry", mod[name]["geojson_file"]), encoding="utf8"))
    fs = [x for x in d["features"] if x["geometry"]["type"] != "Point" and x["properties"].get("role") in ("precise", "simplified_precise")]
    pr = [x for x in fs if x["properties"].get("role") == "precise"] or fs
    return unary_union([shape(x["geometry"]) for x in pr])

for nm in ["Dead Sea", "Sea of Galilee", "Lake Huleh"]:
    if nm in mod:
        g = gj(nm)
        if g.geom_type in ("Polygon", "MultiPolygon"):
            base["lakes"].append({"n": nm, "p": rings(g, 0.0015)})

def chaikin(c, n):
    for _ in range(n):
        if len(c) < 3: break
        o = [c[0]]
        for a, b in zip(c, c[1:]):
            o += [(0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]), (0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1])]
        o.append(c[-1]); c = o
    return c

RZEKI = [  # (nazwa OpenBible, nazwa polska, ranga 1=wielka 2=srednia 3=mala)
 ("Nile River","Nil",1),("Euphrates River","Eufrat",1),("Tigris River","Tygrys",1),("Jordan River","Jordan",1),
 ("Khabur River","Chabur",2),("Kishon River","Kiszon",3),("Litani River","Litani",3),("Yarkon River","Jarkon",3),
 ("Kidron River","Cedron",3),("Wadi Zerqa Main","Jabbok",3),("Wadi Mujib","Arnon",3),("Wadi al Arish","Potok Egipski",3),
 ("Barada River","Abana",3),("Karun River","Karun",2),("Aras River","Araks",2),("Balikh River","Belich",3),
 ("Diyala River","Dijala",3),("Wadi Qelt","Wadi Kelt",3),("Nahal Sorek","Sorek",3),("Wadi al Hasa","Zered",3),
]
for ob, pl, rk in RZEKI:
    if ob not in mod: print("brak", ob); continue
    g = gj(ob).intersection(clip)
    if g.geom_type != "LineString": g = linemerge([x for x in getattr(g, "geoms", []) if x.geom_type == "LineString"])
    g = g.simplify(0.015 if rk < 3 else 0.006)
    ls = [g] if g.geom_type == "LineString" else [x for x in getattr(g, "geoms", []) if x.geom_type == "LineString"]
    lines = [[r3(c) for c in chaikin(list(l.coords), 2)] for l in ls if len(l.coords) > 1]
    if lines: base["rivers"].append({"n": pl, "r": rk, "l": lines})

json.dump(base, open(os.path.join(OUT, "podklad.json"), "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
print("land", len(base["land"]), "landC", len(base["landC"]), "rzeki", len(base["rivers"]))
