# -*- coding: utf-8 -*-
"""Buduje paczke slownika Thayera (1889) dla Scriptorium: public/pakiety/slownik_thayer.json (format .scrdict, nie spakowany).
Zrodlo: https://github.com/imbennyhim/Every-Promise-Thayers (CC0; tekst Thayera 1889 w domenie publicznej), katalog book/*.md.
    python buduj_thayer.py --src <katalog book> --out public/pakiety/slownik_thayer.json
"""
import argparse, glob, html, json, os, re, sys

BW = {  # skroty Thayera -> kody BibleWorks z tabeli books (klikalne odnosniki)
    "Mat": "Mat", "Mar": "Mar", "Luk": "Luk", "Joh": "Joh", "Act": "Act", "Rom": "Rom", "1Co": "1Co", "2Co": "2Co", "Gal": "Gal", "Eph": "Eph",
    "Php": "Phi", "Col": "Col", "1Th": "1Th", "2Th": "2Th", "1Ti": "1Ti", "2Ti": "2Ti", "Tit": "Tit", "Phm": "Phm", "Heb": "Heb", "Jas": "Jam",
    "1Pe": "1Pe", "2Pe": "2Pe", "1Jn": "1Jo", "2Jn": "2Jo", "3Jn": "3Jo", "Jud": "Jud", "Rev": "Rev",
    "Gen": "Gen", "Exo": "Exo", "Lev": "Lev", "Num": "Num", "Deu": "Deu", "Jos": "Jos", "Jdg": "Jdg", "Rth": "Rut", "1Sa": "1Sa", "2Sa": "2Sa",
    "1Ki": "1Ki", "2Ki": "2Ki", "1Ch": "1Ch", "2Ch": "2Ch", "Ezr": "Ezr", "Neh": "Neh", "Est": "Est", "Job": "Job", "Psa": "Psa", "Pro": "Pro",
    "Ecc": "Ecc", "Son": "Sol", "Isa": "Isa", "Jer": "Jer", "Lam": "Lam", "Eze": "Eze", "Dan": "Dan", "Hos": "Hos", "Joe": "Joe", "Amo": "Amo",
    "Oba": "Oba", "Jon": "Jon", "Mic": "Mic", "Nah": "Nah", "Hab": "Hab", "Zep": "Zep", "Hag": "Hag", "Zec": "Zec", "Mal": "Mal",
    "Tob": "Tob", "Jdt": "Jdt", "Wis": "Wis", "Sap": "Wis", "Sir": "Sir", "Bar": "Bar", "1Ma": "1Ma", "2Ma": "2Ma",
}
REF = re.compile(r"(?<![A-Za-z0-9])((?:[123])?[A-Z][a-z]{2}) (\d{1,3}):(\d{1,3})")
nieznane = {}

def linkuj(t):
    def r(m):
        ab = m.group(1)
        bw = BW.get(ab)
        if not bw:
            nieznane[ab] = nieznane.get(ab, 0) + 1
            return m.group(0)
        return f'<a class="ref" data-ref="{bw}.{m.group(2)}.{m.group(3)}">{m.group(0)}</a>'
    return REF.sub(r, t)

def akapit(p, pierwszy, glowa):
    e = html.escape(p.strip(), quote=False)
    e = linkuj(e)
    if pierwszy:
        return f'<div class="lx d0 head"><b>{html.escape(glowa, quote=False)}</b></div><div class="lx d0">{e}</div>'
    d = "d0" if re.match(r"^\d+\. ", p.strip()) else ("d1" if re.match(r"^[a-z]\. ", p.strip()) else "d0")
    return f'<div class="lx {d}">{e}</div>'

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--src", required=True); ap.add_argument("--out", required=True); a = ap.parse_args()
    entries = []
    for f in sorted(glob.glob(os.path.join(a.src, "[0-9]*.md"))):
        txt = open(f, encoding="utf-8").read()
        for blok in re.split(r"\n---\n", txt):
            m = re.search(r"^### (.+?)(?: — (.+?))?\n`Strong's (G\d+)`\n\n(.*)$", blok.strip("\n") + "\n", re.S | re.M)
            if not m: continue
            gr, tr, s, body = m.groups()
            paras = [p for p in re.split(r"\n\s*\n", body.strip()) if p.strip()]
            h = "".join(akapit(p, i == 0, gr) for i, p in enumerate(paras))
            entries.append([s, h])
    pkg = {"format": 1, "dict": {
        "code": "thayer", "name": "Słownik Thayera (ang., 1889)", "lang": "en", "scope": "G",
        "license": "domena publiczna (tekst Thayera, 1889); edycja cyfrowa Every Promise: CC0",
        "credit": "Thayer's Greek-English Lexicon of the New Testament (corrected ed., 1889), oprac. Every Promise (CC0); numeracja wg Stronga (1890)",
        "url": "https://github.com/imbennyhim/Every-Promise-Thayers", "restricted": 0,
        "note": "Hasła w oryginalnej angielszczyźnie. Możliwe pojedyncze błędy przepisania z digitalizacji."}, "entries": entries}
    os.makedirs(os.path.dirname(a.out), exist_ok=True)
    json.dump(pkg, open(a.out, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(len(entries), "hasel;", os.path.getsize(a.out) // 1024, "KB; nieznane skroty ksiag:", dict(sorted(nieznane.items(), key=lambda x: -x[1])[:15]))

if __name__ == "__main__":
    main()
