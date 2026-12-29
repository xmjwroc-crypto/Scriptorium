# -*- coding: utf-8 -*-
"""TYMCZASOWE glosy interlinearne (heurystyka z lexicon.gloss_pl) - tylko do testow widoku. Docelowo: tools/glosy_buduj.py.
    python glosy_tymczasowe.py --db biblia_base.db --out public/interlinear"""
import argparse, json, os, re, sqlite3

def krotko(t):
    t = re.sub(r"\([^)]*\)", "", t or "")
    t = re.split(r"[;]", t)[0]
    t = re.split(r",", t)[0]
    t = re.sub(r"^(tj\.|właściwie:?|w znaczeniu)\s*", "", t.strip(), flags=re.I).strip(" .:-")
    return (t[:28].rsplit(" ", 1)[0] if len(t) > 28 else t)

ap = argparse.ArgumentParser(); ap.add_argument("--db", required=True); ap.add_argument("--out", required=True); a = ap.parse_args()
db = sqlite3.connect(a.db); os.makedirs(a.out, exist_ok=True)
for pre, f in (("G", "glosy_grc.json"), ("H", "glosy_he.json")):
    d = {}
    for s, pl, en in db.execute("SELECT strong, gloss_pl, gloss_en FROM lexicon WHERE strong LIKE ?", (pre + "%",)):
        n = re.sub(r"\D", "", s)
        if n and (s == pre + n):
            g = krotko(pl) or (en or "")
            if g: d[n] = g
    json.dump(d, open(os.path.join(a.out, f), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(f, len(d))
