# -*- coding: utf-8 -*-
"""Buduje paczke public/pakiety/komentarze_<id z _ >.json z gotowej jednostki tlumaczenia.
   python tlum_buduj_paczke.py --db biblia_base.db --tlum ../tlumaczenia --id augustyn-rdz --nazwa "Augustyn – Księga Rodzaju (PL)" """
import argparse, json, os, sqlite3
ap = argparse.ArgumentParser()
ap.add_argument("--db", required=True); ap.add_argument("--tlum", required=True); ap.add_argument("--id", required=True); ap.add_argument("--nazwa", required=True); ap.add_argument("--czesciowa", action="store_true", help="jednostka w toku: pomija jeszcze nieprzetlumaczone komentarze")
a = ap.parse_args()
st = json.load(open(os.path.join(a.tlum, "STATUS.json"), encoding="utf-8"))
u = next(x for x in st["jednostki"] if x["id"] == a.id)
d = os.path.join(a.tlum, "jednostki", a.id)
pl = {}
for l in open(os.path.join(d, "pl.jsonl"), encoding="utf-8"):
    if l.strip(): r = json.loads(l); pl[r["id"]] = r["pl"]
c = sqlite3.connect(a.db)
wpisy, ksiegi = [], set()
for l in open(os.path.join(d, "zrodlo.jsonl"), encoding="utf-8"):
    r = json.loads(l)
    b, k1, k2, t = c.execute("select book_id,k1,k2,text from comments where id=?", (r["id"],)).fetchone()
    if a.czesciowa and r["id"] not in pl: continue
    assert t == r["text"] and r["id"] in pl
    wpisy.append({"b": b, "k1": k1, "k2": k2, "t": t[:50], "pl": pl[r["id"]]}); ksiegi.add(b)
assert len(wpisy) == len(pl)
out = {"kod": a.id, "autor": u["autor"], "nazwa": a.nazwa, "wpisy": wpisy}
p = f"public/pakiety/komentarze_{a.id.replace('-', '_')}.json"
json.dump(out, open(p, "w", encoding="utf-8"), ensure_ascii=False)
print(p, len(wpisy), os.path.getsize(p))
