# -*- coding: utf-8 -*-
"""Buduje public/odnosniki/openbible.json z pliku cross_references.txt (OpenBible.info, CC BY 4.0).
   python buduj_odnosniki.py --txt cross_references.txt --db biblia_base.db [--min 3]
Klucz wersetu = id_ksiegi*1000000 + rozdzial*1000 + werset. Wynik: {"zrodlo_klucz": [cel, cel_koniec_lub_0, glosy, ...]}."""
import argparse, json, sqlite3, os, collections
NT = ["Matt","Mark","Luke","John","Acts","Rom","1Cor","2Cor","Gal","Eph","Phil","Col","1Thess","2Thess","1Tim","2Tim","Titus","Phlm","Heb","Jas","1Pet","2Pet","1John","2John","3John","Jude","Rev"]
ap = argparse.ArgumentParser(); ap.add_argument("--txt", required=True); ap.add_argument("--db", required=True); ap.add_argument("--min", type=int, default=3)
a = ap.parse_args()
c = sqlite3.connect(a.db)
ksiega = {o: i for i, o in c.execute("SELECT id, osis FROM books WHERE testament='OT' AND osis<>''")}
for k, code in enumerate(NT): ksiega[code] = 47 + k
def klucz(r):
    b, ch, v = r.split(".")
    return ksiega[b] * 1000000 + int(ch) * 1000 + int(v)
def par(s):
    p = s.split("-")
    k1 = klucz(p[0])
    k2 = klucz(p[1]) if len(p) > 1 else 0
    return k1, (k2 if k2 != k1 else 0)
out = collections.defaultdict(list); n = 0
for l in open(a.txt, encoding="utf-8"):
    p = l.rstrip("\n").split("\t")
    if len(p) != 3 or p[0].startswith("From"): continue
    g = int(p[2])
    if g < a.min: continue
    s1, s2 = par(p[0]); t1, t2 = par(p[1])
    srcs = [s1]
    if s2 and s2 // 1000 == s1 // 1000 and s2 - s1 < 40: srcs = list(range(s1, s2 + 1))
    for s in srcs: out[s].extend([t1, t2, g])
    n += 1
os.makedirs("public/odnosniki", exist_ok=True)
json.dump({str(k): v for k, v in out.items()}, open("public/odnosniki/openbible.json", "w"), separators=(",", ":"))
print(n, "par;", len(out), "wersetow zrodlowych;", os.path.getsize("public/odnosniki/openbible.json"), "B")
