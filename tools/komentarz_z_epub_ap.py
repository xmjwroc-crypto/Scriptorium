# -*- coding: utf-8 -*-
"""Paczka prywatnego komentarza (.scrcom) z epuba: P. S. Williamson, Apokalipsa sw. Jana (W drodze 2024).
Uzycie: python komentarz_z_epub_ap.py APOKALIPSA.epub wyjscie.scrcom
Plik .scrcom = gzip JSON {"format":1,"cset":{...},"entries":[[ksiega_bw,k1,k2,autor,dzielo,tekst],...]}
Dane nie trafiaja do repozytorium (prywatny uzytek); w repo jest tylko ten konwerter."""
import gzip, json, re, sys, zipfile, html
import warnings
from bs4 import BeautifulSoup, XMLParsedAsHTMLWarning
warnings.filterwarnings("ignore", category=XMLParsedAsHTMLWarning)

SUP = str.maketrans("0123456789", "⁰¹²³⁴⁵⁶⁷⁸⁹")
RNG = re.compile(r"(\d+),(\d+)[a-z]?(?:\s*[–-]\s*(?:(\d+),)?(\d+)[a-z]?)?")

def rng(s):
    m = RNG.search(s)
    if not m: return None
    c1, v1, c2, v2 = int(m[1]), int(m[2]), m[3], m[4]
    c2 = int(c2) if c2 else c1
    v2 = int(v2) if v2 else v1
    return c1 * 1000 + v1, c2 * 1000 + v2

def clean(s):
    s = re.sub(r"[ \t\u00a0]+", " ", s).strip()
    s = re.sub(r"\s+([,.;:!?”)])", r"\1", s)
    return re.sub(r"([„(])\s+", r"\1", s)

def main(epub, out):
    z = zipfile.ZipFile(epub)
    names = {n.split("/")[-1]: n for n in z.namelist()}
    get = lambda f: BeautifulSoup(z.read(names[f]).decode("utf-8"), "lxml")
    # przypisy: id -> tresc (bez numeru na poczatku)
    notes = {}
    for d in get("Section0005.html").select("div._idFootnote"):
        p = d.find("p")
        a = p.find("a"); num = clean(a.get_text()) if a else ""
        if a: a.extract()
        notes[d["id"]] = (num, clean(p.get_text(" ")))
    entries = []
    def walk(fname, forced=None):
        soup = get(fname); body = soup.body
        cur = {"r": forced, "h": "", "par": [], "fn": []}
        def flush():
            txt = "\n\n".join(x for x in cur["par"] if x)
            if cur["fn"]: txt += "\n\nPrzypisy:\n" + "\n".join(f"{n}. {t}" for n, t in cur["fn"])
            if txt.strip() and cur["r"]:
                entries.append(["Rev", cur["r"][0], cur["r"][1], "Peter S. Williamson",
                                "Apokalipsa św. Jana. Katolicki Komentarz do Pisma Świętego" + (f" – {cur['h']}" if cur["h"] else ""), txt.strip()])
            cur["par"], cur["fn"] = [], []
        for p in body.find_all("p"):
            cl = " ".join(p.get("class", []))
            t = clean(p.get_text(" "))
            if not t: continue
            if "PODROZDZIAL" in cl:
                r = rng(t)
                flush()
                cur["h"] = re.sub(r"\s*\(.*$", "", t).strip() if r else t
                if "Rozważanie" in t: cur["h"] = t.split(" (")[0]
                if r: cur["r"] = r
                continue
            if "SIGLE" in cl and "linki" not in cl:
                r = rng(t)
                if r and re.fullmatch(r"\[.*\]", t):
                    flush(); cur["r"] = r
                continue
            if "SR-TYTUL" in cl:
                r = rng(t)
                if r and cur["r"] is None: cur["r"] = (r[0], r[0]); cur["h"] = "Wprowadzenie do rozdziału"
                continue
            if "PS-CYTAT" in cl or "opis-obrazu" in cl: continue   # cytaty tekstu BT pomijamy
            if "SIGLE-linki" in cl:
                cur["par"].append("Teksty powiązane – " + t); continue
            # przypisy w tekscie -> indeks gorny
            for sp in p.find_all("span", id=re.compile(r"footnote-\d+-backlink")):
                fid = sp["id"].replace("-backlink", "")
                num, nt = notes.get(fid, ("", ""))
                sp.replace_with(num.translate(SUP) if num else "")
                if nt: cur["fn"].append((num, nt))
            t = clean(p.get_text(" ")); t = re.sub(r"\s+([,.;:!?”)])", r"\1", t); t = re.sub(r"([„(])\s+", r"\1", t)
            if "TYTUL_RAMKA" in cl: t = t
            cur["par"].append(t)
        flush()
    # wstep: przypinamy do Ap 1,1
    for f, r in (("S4_0001_0003.html", (1001, 1001)),):
        walk(f, r)
    for i in range(5, 27): walk(f"S4_0001_{i:04d}.html", None)
    meta = {"code": "williamson_ap", "name": "Williamson – Apokalipsa św. Jana (W drodze, 2024)", "descr": "Katolicki Komentarz do Pisma Świętego: Apokalipsa św. Jana. Użytek prywatny.",
            "license": "© Wydawnictwo W drodze 2024; użytek prywatny, nie rozpowszechniać", "credit": "Peter S. Williamson; Wydawnictwo Polskiej Prowincji Dominikanów W drodze", "url": "", "restricted": 1}
    with gzip.open(out, "wt", encoding="utf-8") as g: json.dump({"format": 1, "cset": meta, "entries": entries}, g, ensure_ascii=False)
    print(len(entries), "wpisów;", sum(len(e[5]) for e in entries), "znaków")
main(sys.argv[1], sys.argv[2])
