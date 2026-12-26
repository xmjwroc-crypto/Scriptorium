# -*- coding: utf-8 -*-
"""
Przygotowuje tekst źródłowy jednostki tłumaczenia komentarzy (autor x zakres ksiąg) z bazy podstawowej.

    python tlum_przygotuj.py --db biblia_base.db --id chryzostom-rdz
Jednostki są zdefiniowane w tlumaczenia/STATUS.json. Wynik: tlumaczenia/jednostki/<id>/zrodlo.jsonl
(jedna linia = jeden komentarz: id, ref, author, work, text).
"""
import argparse, json, os, sqlite3

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tlumaczenia")

def ref(b, k1, k2, short):
    c1, v1, c2, v2 = k1 // 1000, k1 % 1000, k2 // 1000, k2 % 1000
    if k1 == k2: return f"{short} {c1},{v1}"
    return f"{short} {c1},{v1}-{v2}" if c1 == c2 else f"{short} {c1},{v1}-{c2},{v2}"

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--db", required=True)
    ap.add_argument("--id", required=True)
    a = ap.parse_args()
    st = json.load(open(os.path.join(ROOT, "STATUS.json"), encoding="utf-8"))
    u = next(x for x in st["jednostki"] if x["id"] == a.id)
    db = sqlite3.connect(a.db)
    short = dict(db.execute("SELECT id, short_pl FROM books"))
    ids = ",".join(str(i) for i in u["ksiegi"])
    rows = db.execute(f"SELECT id, book_id, k1, k2, author, work, text FROM comments WHERE author=? AND book_id IN ({ids}) ORDER BY book_id, k1, k2, id", (u["autor"],)).fetchall()
    out = os.path.join(ROOT, "jednostki", a.id)
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, "zrodlo.jsonl"), "w", encoding="utf-8") as f:
        for i, b, k1, k2, au, w, t in rows:
            f.write(json.dumps({"id": i, "ref": ref(b, k1, k2, short[b]), "author": au, "work": w or "", "text": t}, ensure_ascii=False) + "\n")
    open(os.path.join(out, "pl.jsonl"), "a", encoding="utf-8").close()
    print(a.id, len(rows), "komentarzy,", sum(len(r[6]) for r in rows), "znaków")

if __name__ == "__main__":
    main()
