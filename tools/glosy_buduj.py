# -*- coding: utf-8 -*-
"""Sklada pliki glos do widoku interlinearnego z jednostek glosy-grecki / glosy-hebrajski.
    python glosy_buduj.py --out public/interlinear
Wynik: glosy_grc.json  {"26": "miłość", ...}   glosy_he.json  {"1254": "stwarzać", ...}   (klucz = numer Stronga)
"""
import argparse, json, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tlumaczenia", "jednostki")

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--out", required=True); a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    for uid, plik, off in (("glosy-grecki", "glosy_grc.json", 0), ("glosy-hebrajski", "glosy_he.json", 100000)):
        d = {}
        p = os.path.join(ROOT, uid, "pl.jsonl")
        for l in open(p, encoding="utf-8"):
            if l.strip():
                r = json.loads(l); d[str(r["id"] - off)] = r["pl"].strip()
        json.dump(d, open(os.path.join(a.out, plik), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
        print(plik, len(d))

if __name__ == "__main__":
    main()
