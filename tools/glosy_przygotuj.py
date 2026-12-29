# -*- coding: utf-8 -*-
"""
Przygotowuje zrodlo.jsonl dla jednostek "glosy-hebrajski" i "glosy-grecki" (krotkie polskie glosy do widoku interlinearnego).

    python glosy_przygotuj.py --db biblia_base.db
Zrodlem sa numery Stronga, ktore faktycznie wystepuja w tekstach z rozbiorem (OSHB dla he, SBLGNT dla grc).
id: grecki = numer Stronga (np. 26), hebrajski = 100000 + numer.
"""
import argparse, json, os, re, sqlite3

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tlumaczenia", "jednostki")

def kjv(defn):
    m = re.search(r"KJV:(.*)$", defn or "", re.S)
    if m: return m.group(1).strip()
    # hebrajskie hasla: uzycie KJV po ostatnim zdaniu konczacym sie kropka/srednikiem w definicji - bierzemy ogon
    return (defn or "")[-140:]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--db", required=True); a = ap.parse_args()
    db = sqlite3.connect(a.db)
    for uid, code, pre, off in (("glosy-grecki", "SBLGNT", "G", 0), ("glosy-hebrajski", "OSHB", "H", 100000)):
        tid = db.execute("SELECT id FROM translations WHERE code=?", (code,)).fetchone()[0]
        nums = sorted({int(re.sub(r"\D", "", s)) for (s,) in db.execute(
            "SELECT DISTINCT strong FROM tokens WHERE translation_id=? AND strong LIKE ?", (tid, pre + "%"))})
        out = os.path.join(ROOT, uid); os.makedirs(out, exist_ok=True)
        n = 0
        with open(os.path.join(out, "zrodlo.jsonl"), "w", encoding="utf-8") as f:
            for k in nums:
                r = db.execute("SELECT lemma, gloss_en, gloss_pl, definition FROM lexicon WHERE strong=?", (f"{pre}{k}",)).fetchone()
                if not r: continue
                lemma, en, pl, de = r
                txt = f"{pre}{k} {lemma} | EN: {en or ''} | KJV: {kjv(de)[:170]} | PL(def.): {(pl or '')[:130]}"
                f.write(json.dumps({"id": off + k, "ref": f"{pre}{k}", "author": "Strong", "work": "", "text": txt}, ensure_ascii=False) + "\n")
                n += 1
        open(os.path.join(out, "pl.jsonl"), "a", encoding="utf-8").close()
        print(uid, n, "hasel")

if __name__ == "__main__":
    main()
