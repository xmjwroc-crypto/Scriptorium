#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Scriptorium - buduje paczkę słownika "Onomastykon" (.scrdict) z imion biblijnych.

Źródła (oba na wolnych licencjach):
  - STEPBible TIPNR (Tyndale House Cambridge, CC BY 4.0): formy hebrajskie i greckie, numery Stronga,
    krótkie opisy i pierwsze wystąpienia. Opisów @Short/@Article NIE używamy.
  - R. D. Hitchcock, An Interpreting Dictionary of Scripture Proper Names (1869, domena publiczna):
    znaczenia imion (tu przetłumaczone na polski w tools/onomastykon_pilot.py).

Użycie:
  python tools/buduj_onomastykon.py <TIPNR.txt> <HitchcocksBibleNamesDictionary.csv> <katalog wyjściowy>
Hasła mają klucze Stronga (H175, G2), więc słownik działa po kliknięciu imienia w tekście.
"""
import csv, collections, gzip, html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from onomastykon_pilot import P, GEN

KOD_BW = {"Mrk": "Mar", "Jhn": "Joh", "Php": "Phi", "Jas": "Jam", "Ezk": "Eze", "Jol": "Joe", "Nam": "Nah",
          "Sng": "Sol", "1Jn": "1Jo", "2Jn": "2Jo", "3Jn": "3Jo"}
SKROT_PL = {"Gen": "Rdz", "Exo": "Wj", "Lev": "Kpł", "Num": "Lb", "Deu": "Pwt", "Jos": "Joz", "Jdg": "Sdz", "Rut": "Rt",
            "1Sa": "1 Sm", "2Sa": "2 Sm", "1Ki": "1 Krl", "2Ki": "2 Krl", "1Ch": "1 Krn", "2Ch": "2 Krn", "Ezr": "Ezd",
            "Neh": "Ne", "Est": "Est", "Job": "Hi", "Psa": "Ps", "Pro": "Prz", "Ecc": "Koh", "Sol": "Pnp", "Isa": "Iz",
            "Jer": "Jr", "Lam": "Lm", "Eze": "Ez", "Dan": "Dn", "Hos": "Oz", "Joe": "Jl", "Amo": "Am", "Oba": "Ab",
            "Jon": "Jon", "Mic": "Mi", "Nah": "Na", "Hab": "Ha", "Zep": "So", "Hag": "Ag", "Zec": "Za", "Mal": "Ml",
            "Mat": "Mt", "Mar": "Mk", "Luk": "Łk", "Joh": "J", "Act": "Dz", "Rom": "Rz", "1Co": "1 Kor", "2Co": "2 Kor",
            "Gal": "Ga", "Eph": "Ef", "Phi": "Flp", "Col": "Kol", "1Th": "1 Tes", "2Th": "2 Tes", "1Ti": "1 Tm",
            "2Ti": "2 Tm", "Tit": "Tt", "Phm": "Flm", "Heb": "Hbr", "Jam": "Jk", "1Pe": "1 P", "2Pe": "2 P",
            "1Jo": "1 J", "2Jo": "2 J", "3Jo": "3 J", "Jud": "Jud", "Rev": "Ap"}
ROLE = {"Man": "mężczyzna", "Woman": "kobieta", "King": "król", "Queen": "królowa", "Prophet": "prorok",
        "Prophetess": "prorokini", "Priest": "kapłan", "High Priest": "arcykapłan", "Levite": "lewita", "Judge": "sędzia",
        "Apostle": "apostoł", "Warrior": "wojownik", "Singer": "śpiewak", "Tetrarch": "tetrarcha", "Ruler": "władca",
        "Emperor": "cesarz", "Giant": "olbrzym", "Edomite": "Edomita", "Governor": "namiestnik", "Prince": "książę",
        "Pharaoh": "faraon", "Ethnarch": "etnarcha", "Flood survivor": "ocalały z potopu"}
REL = {"son": ("syn", "córka"), "wife": ("żona",), "husband": ("mąż",), "sister": ("siostra",), "brother": ("brat",),
       "mother": ("matka",), "father": ("ojciec",), "relative": ("krewny",), "compatriot": ("towarzysz",),
       "adversary": ("przeciwnik",), "daughter": ("córka",)}
EPOKA = [("before the Flood", "przed potopem"), ("the Patriarchs", "czasy patriarchów"),
         ("Egypt and Wilderness", "Egipt i pustynia"), ("Conquest", "zdobywanie ziemi"),
         ("Israel's Monarchy", "przed monarchią"), ("United Monarchy", "monarchia zjednoczona"),
         ("Divided Monarchy", "monarchia podzielona"), ("Exile and Return", "wygnanie i powrót"),
         ("New Testament", "czasy Nowego Testamentu")]
STRONG_PL = {"G4549": "Szaweł", "G4569": "Szaweł"}   # forma grecka Saulos/Saul w Dz = Szaweł


def esc(s):
    return html.escape(s or "", quote=False)


def strong_num(s):
    m = re.match(r"([HG])0*(\d+)", s)
    return m.group(1) + m.group(2)


def ref_pl(ref):
    """Exo.4.14 -> (Wj 4,14, Exo.4.14 w kodach BibleWorks)"""
    m = re.match(r"(\w+)\.(\d+)\.(\d+)", ref)
    if not m:
        return None
    b = KOD_BW.get(m.group(1), m.group(1))
    if b not in SKROT_PL:
        return None
    return f"{SKROT_PL[b]} {m.group(2)},{m.group(3)}", f"{b}.{m.group(2)}.{m.group(3)}"


def opis_pl(desc, idx_en):
    m = re.match(r"^(.*?) living (?:at the time of|before) (.*)$", desc)
    if not m:
        return ""
    rola, ep = m.group(1).strip(), desc[len(m.group(1)) + 8:]
    ep_pl = next((pl for k, pl in EPOKA if k in ep), "")
    rola_pl = ROLE.get(rola, "")
    mm = re.match(r"^(\w+)'s? (\w+)$", rola)
    if not rola_pl and mm and mm.group(1) in GEN and mm.group(2) in REL:
        rola_pl = f"{REL[mm.group(2)][0]} {GEN[mm.group(1)]}"
    return ", ".join(x for x in (rola_pl, ep_pl) if x)


def wczytaj_tipnr(path):
    rec, cur, sec = [], None, None
    for line in open(path, encoding="utf8"):
        line = line.rstrip("\n")
        if line.startswith("$=========="):
            sec = line.split("==========")[1].strip()
            cur = None
            continue
        if sec is None:
            continue
        if re.match(r"^[^\t–@ ][^\t]*@[^\t]*=[HG]\d", line):
            p = line.split("\t")
            cur = {"sec": sec, "uniq": p[0], "desc": p[1] if len(p) > 1 else "", "subs": []}
            rec.append(cur)
            continue
        if cur and line.startswith("– "):
            p = line.split("\t")
            if p[0][2:].startswith("Total") or len(p) < 3:
                continue
            m = re.match(r"([HG]\d+[A-Za-z]?)«([HG]\d+[A-Za-z]?)=(.+)", p[2])
            if m:
                cur["subs"].append({"strong": m.group(1), "form": m.group(3).strip(), "en": p[3].strip() if len(p) > 3 else "",
                                    "ref": (p[4].split(";")[0].strip() if len(p) > 4 else "")})
    return rec


def rozstrzygnij(klucz, sub, pl_of):
    """Którą polską nazwą nazwać daną formę rekordu TIPNR (None = to nie jest imię z listy, np. Christ, Cephas).
    Zwraca (klucz_efektywny, klucz_znaczenia, szawel)."""
    en = re.split(r"[ =\[]", sub["en"])[0]
    sn = strong_num(sub["strong"])
    if klucz == "Paul" and sn in STRONG_PL:
        return "Paul", "Saul", True            # forma Saul/Saulos u Pawła: Szaweł, znaczenie jak imię Saul
    if klucz == "Israel" and en == "Jacob":
        return "Jacob", "Jacob", False         # patriarcha: rekord "Israel", forma Jacob
    if en in pl_of:
        return en, en, False
    return None


def main():
    if len(sys.argv) != 4:
        raise SystemExit(__doc__)
    tipnr_path, hitch_path, out = sys.argv[1:]
    out = os.path.abspath(out)
    os.makedirs(out, exist_ok=True)
    recs = [r for r in wczytaj_tipnr(tipnr_path) if r["sec"].startswith("PERSON")]

    hitch = collections.defaultdict(list)
    for r in csv.DictReader(open(hitch_path, encoding="utf-8-sig")):
        hitch[r["Name"]].append(r["Meaning"])

    # przegląd tłumaczeń: angielski Hitchcock obok polskiego
    with open(os.path.join(out, "onomastykon_przeglad.csv"), "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["TIPNR", "Polska forma (BT)", "Hitchcock (EN)", "Znaczenie (PL)"])
        for en, pl, hk, zn in P:
            hen = ""
            if hk:
                name, _, i = hk.partition("#")
                lst = hitch.get(name)
                if not lst:
                    raise SystemExit(f"Brak w Hitchcocku: {hk}")
                hen = lst[int(i or 0)]
            w.writerow([en, pl, hen, zn or ""])

    pl_of = {en: pl for en, pl, _, _ in P}
    zn_of = {en: zn for en, _, _, zn in P if zn}
    kolej = [en for en, *_ in P]

    # rekord -> klucz z listy pilotażowej (pierwszy pasujący wg kolejności listy)
    wybrane = []
    for r in recs:
        czesci = r["uniq"].split("@")[0].split("|")
        klucz = next((k for k in kolej if k in czesci), None)
        if klucz:
            wybrane.append((klucz, r))

    # hasła według numeru Stronga
    hasla = collections.OrderedDict()
    for klucz, r in wybrane:
        glowa = r["uniq"].split("=")[0]
        ref1 = glowa.split("@")[1].split("-")[0]
        for s in r["subs"]:
            sn = strong_num(s["strong"])
            rr = rozstrzygnij(klucz, s, pl_of)
            if rr is None:
                continue
            kl, zn_klucz, szawel = rr
            h = hasla.setdefault(sn, {"formy": collections.OrderedDict(), "osoby": [], "pl": collections.OrderedDict(), "zn": collections.OrderedDict()})
            h["formy"][s["form"]] = 1
            nazwa_pl = STRONG_PL[sn] if szawel else pl_of[kl]
            h["pl"][nazwa_pl] = h["pl"].get(nazwa_pl, 0) + 1
            if zn_klucz in zn_of:
                h["zn"][(nazwa_pl, zn_of[zn_klucz])] = 1
            if not any(o["glowa"] == glowa for o in h["osoby"]):
                h["osoby"].append({"glowa": glowa, "pl": nazwa_pl, "opis": opis_pl(r["desc"], klucz),
                                   "ref": ref_pl(s["ref"] or ref1)})

    entries = []
    for sn, h in hasla.items():
        nazwy = " / ".join(h["pl"].keys())
        formy = ", ".join(h["formy"].keys())
        body = f'<div class="lx d0 head"><b>{esc(nazwy)}</b> · <span>{esc(formy)}</span></div>'
        zn_set = list(h["zn"].keys())
        if zn_set:
            if len(set(z for _, z in zn_set)) == 1:
                body += f'<div class="lx d0">Znaczenie imienia: {esc(zn_set[0][1])}</div>'
            else:
                for n, z in zn_set:
                    body += f'<div class="lx d0">Znaczenie imienia {esc(n)}: {esc(z)}</div>'
        os_ = h["osoby"]
        body += '<div class="lx d0 small">' + ("Nosiciel imienia:" if len(os_) == 1 else "Nosiciele imienia:") + "</div><ul>"
        for o in os_[:15]:
            txt = o["opis"] or "postać biblijna"
            if len(h["pl"]) > 1:
                txt = f'{o["pl"]}: {txt}'
            r_ = ""
            if o["ref"]:
                r_ = f' · <a class="ref" data-ref="{o["ref"][1]}">{esc(o["ref"][0])}</a>'
            body += f"<li>{esc(txt)}{r_}</li>"
        body += "</ul>"
        if len(os_) > 15:
            body += f'<div class="lx d0 small">i {len(os_) - 15} innych</div>'
        entries.append([sn, body])

    # --- JSON dla okna "Onomastykon" w programie: jedno hasło na polską nazwę
    po_nazwie = collections.OrderedDict()
    for klucz, r in wybrane:
        glowa = r["uniq"].split("=")[0]
        ref_glowy = glowa.split("@")[1].split("-")[0]
        # postacie NT: pierwsze wystąpienie w NT (nie zapowiedź proroka, np. Jezus w Iz 7,14)
        pierwszy = (next((x["ref"] for x in r["subs"] if x["ref"]), "") if "New Testament" in r["desc"] else "") or ref_glowy
        for s in r["subs"]:
            sn = strong_num(s["strong"])
            rr = rozstrzygnij(klucz, s, pl_of)
            if rr is None:
                continue
            kl, zk, szawel = rr
            nazwa = STRONG_PL[sn] if szawel else pl_of[kl]
            h = po_nazwie.setdefault(nazwa, {"pl": nazwa, "heb": [], "gr": [], "strong": [], "zn": zn_of.get(zk, ""), "nos": {}})
            lst = h["heb"] if sn[0] == "H" else h["gr"]
            if s["form"] not in lst:
                lst.append(s["form"])
            if sn not in h["strong"]:
                h["strong"].append(sn)
            if glowa not in h["nos"]:
                rp = ref_pl(pierwszy)
                h["nos"][glowa] = {"o": opis_pl(r["desc"], klucz), "t": rp[0] if rp else "", "r": rp[1] if rp else ""}
    json_out = []
    for i, (n, h) in enumerate(sorted(po_nazwie.items(), key=lambda kv: kv[0].lower())):
        nos = list(h["nos"].values())
        json_out.append({"id": f"o{i}", "pl": n, "heb": h["heb"][:4], "gr": h["gr"][:4], "strong": h["strong"],
                         "zn": h["zn"], "nos": nos[:40], "wiecej": max(0, len(nos) - 40)})
    json.dump(json_out, open(os.path.join(out, "onomastykon.json"), "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    print(f"onomastykon.json: {len(json_out)} haseł")

    entries.sort(key=lambda e: (e[0][0], int(e[0][1:])))
    note = ("Pilotaż: ok. 100 najważniejszych imion. Formy hebrajskie i greckie, numery Stronga, opisy i pierwsze wystąpienia: "
            "STEPBible TIPNR (Tyndale House Cambridge, CC BY 4.0), numeracja wersetów wg ESV. Znaczenia imion: R. D. Hitchcock, "
            "An Interpreting Dictionary of Scripture Proper Names, 1869 (domena publiczna), w polskim tłumaczeniu. "
            "Polskie formy imion wg Biblii Tysiąclecia.")
    d = dict(code="onomastykon", name="Onomastykon (imiona biblijne)", lang="pl", scope="GH", license="CC BY 4.0 (TIPNR) + domena publiczna (Hitchcock)",
             credit="STEPBible.org / Tyndale House Cambridge; R. D. Hitchcock (1869)", url="https://github.com/STEPBible/STEPBible-Data",
             restricted=0, note=note)
    pkg = {"format": 1, "dict": d, "entries": entries}
    path = os.path.join(out, "onomastykon.scrdict")
    with gzip.open(path, "wb", compresslevel=9) as f:
        f.write(json.dumps(pkg, ensure_ascii=False).encode("utf-8"))
    print(f"{path}: {len(entries)} haseł, {len(wybrane)} rekordów osób, {os.path.getsize(path)/1e3:.0f} kB")
    json.dump(entries, open(os.path.join(out, "onomastykon_podglad.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
