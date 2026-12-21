# -*- coding: utf-8 -*-
"""Scala polskie nazwy miejsc w jedna, spojna liste w MIANOWNIKU:
 1. tools/nazwy_pl_reczne.json   {"id miejsca": "Nazwa"}  (najwyzszy priorytet)
 2. tools/nazwy_pl_angielskie.json {"English name": "Nazwa"}
 3. gdy brak - regulowa transliteracja angielskiej nazwy OpenBible (do recznej korekty w pliku 1)
Rdzenie (s) sluzace do rozpoznawania klikniecia w tekscie: stare (z tekstu BT) + rdzenie z nowej nazwy.
Wynik: public/miejsca/nazwy_pl.json oraz tools/nazwy_pl_przeglad.csv
Uzycie: python tools/scal_nazwy_pl.py"""
import json, re, os, unicodedata
R = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(R)
P = json.load(open(os.path.join(ROOT, "public/miejsca/miejsca.json"), encoding="utf8"))
OLD = json.load(open(os.path.join(ROOT, "public/miejsca/nazwy_pl.json"), encoding="utf8"))
if os.path.exists(os.path.join(R, "nazwy_pl_stare.json")): OLD = json.load(open(os.path.join(R, "nazwy_pl_stare.json"), encoding="utf8"))
else: json.dump(OLD, open(os.path.join(R, "nazwy_pl_stare.json"), "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
ID = json.load(open(os.path.join(R, "nazwy_pl_reczne.json"), encoding="utf8"))
EN = json.load(open(os.path.join(R, "nazwy_pl_angielskie.json"), encoding="utf8"))

PREF = [("Valley of the ", "Dolina "), ("Valley of ", "Dolina "), ("Wilderness of ", "Pustynia "), ("Brook of ", "Potok "), ("Mount ", "Góra "),
        ("Pool of ", "Sadzawka "), ("Spring of ", "Źródło "), ("Well of ", "Studnia "), ("Plain of ", "Równina "), ("Waters of ", "Wody "),
        ("Tower of ", "Wieża "), ("Field of ", "Pole "), ("Road to ", "Droga do "), ("Way of ", "Droga ")]
GATE = [(" Gate", "Brama ")]
def translit_word(w):
    s = w.replace("’", "").replace("'", "").lower()
    s = re.sub(r"^beth(?=[a-z])", "bet", s)
    for a, b in [("kiriath", "kiriat"), ("ramoth", "ramot"), ("hazar", "chasar"), ("ch", "\u00a7"), ("sh", "sz"), ("kh", "ch"), ("ph", "f"),
                 ("th", "t"), ("tz", "c"), ("ts", "c"), ("qu", "ku"), ("y", "j"), ("q", "k"), ("x", "ks"), ("v", "w")]:
        s = s.replace(a, b)
    s = s.replace("c", "k")
    s = re.sub(r"^rh", "r", s)
    s = re.sub(r"^h", "\u00a7", s)
    s = re.sub(r"h(?=[aeiouj])", "\u00a7", s)
    s = s.replace("h", "").replace("\u00a7", "ch")
    return s.capitalize()
def translit(n):
    n = re.sub(r"\s+\d+$", "", n)
    for a, b in PREF:
        if n.startswith(a): return b + translit(n[len(a):])
    if n.endswith(" Gate"): return "Brama " + translit(n[:-5])
    return " ".join("-".join(translit_word(p) for p in w.split("-")) for w in n.split())
def surowa(s): return re.sub(r"[^a-z-]", "", unicodedata.normalize("NFD", s.lower().replace("ł", "l")).encode("ascii", "ignore").decode())
def rdzenie(nazwa):
    out = []
    for w in re.split(r"[\s]+", nazwa):
        for p in w.split("-"):
            r = surowa(p)
            if len(r) >= 3 and r not in ("gora", "dolina", "morze", "brama", "jezioro", "pustynia", "potok", "wody", "pole", "wieza"):
                out.append(r[:max(4, len(r) - 2)] if len(r) >= 6 else r[:max(3, len(r) - 1)] if len(r) >= 5 else r)
    return out
res = {}; rows = ["id;angielska;polska;zrodlo;wersetow"]
for m in P:
    i, n = m["i"], m["n"]
    if i in ID: pl, z = ID[i], "reczna(id)"
    elif n in EN: pl, z = EN[n], "reczna(ang)"
    else: pl, z = translit(n), "translit"
    old = OLD.get(i, {}); stems = list(old.get("s", [])) if old.get("q") == "s" or z != "translit" else []
    for r in rdzenie(pl):
        if r not in stems: stems.append(r)
    res[i] = {"n": pl, "s": stems, "q": "s"}
    rows.append(f"{i};{n};{pl};{z};{len(m['v'])}")
json.dump(res, open(os.path.join(ROOT, "public/miejsca/nazwy_pl.json"), "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
open(os.path.join(R, "nazwy_pl_przeglad.csv"), "w", encoding="utf-8-sig").write("\n".join(rows))
print("miejsc", len(P), "ręczne", sum(1 for r in rows if "reczna" in r), "translit", sum(1 for r in rows if r.endswith(";") or ";translit;" in r))
