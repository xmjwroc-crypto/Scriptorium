#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Scriptorium - PEŁNY onomastykon: wszystkie imiona (osoby) i nazwy miejscowości z STEPBible TIPNR.

Wejście: ten sam plik TIPNR i Hitchcock CSV co w buduj_onomastykon.py (pilotaż: ok. 110 najważniejszych imion
z ręcznie sprawdzonymi polskimi formami Biblii Tysiąclecia; to jedyne imiona klikalne w tekście, k=1).
Pozostałe: polska forma z listy tools/onomastykon_formy_pl.json (ręczna), dla miejsc z istniejących nazw map
(public/miejsca, tools/nazwy_pl_*.json), a w ostateczności z transliteracji (p=1, "forma przybliżona").
Znaczenia: tools/onomastykon_znaczenia.json (Hitchcock 1869 po polsku).

Użycie: python tools/buduj_onomastykon_pelny.py <TIPNR.txt> <Hitchcock.csv> <katalog wyjściowy>
Wyniki: onomastykon.json (do public/onomastykon/), onomastykon.scrdict (hasła po numerach Stronga), onomastykon_przeglad_pelny.csv
"""
import collections, csv, gzip, html, json, os, re, subprocess, sys, tempfile, unicodedata

R = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(R)
sys.path.insert(0, R)
import buduj_onomastykon as B
from onomastykon_pilot import P, GEN
from onomastykon_nazwy import Hitchcock, translit

ROLE2 = {"Edomite": "Edomita", "Arabian": "Arab", "Ammonite": "Ammonita", "Moabite": "Moabita", "Ishmaelite": "Izmaelita",
         "Persian": "Persa", "Syrian": "Aramejczyk", "Midianite": "Madianita", "Egyptian": "Egipcjanin", "Canaanite": "Kananejczyk",
         "Servant": "sługa", "Warriors": "wojownicy"}
REL2 = {"son": "syn", "wife": "żona", "husband": "mąż", "sister": "siostra", "brother": "brat", "father": "ojciec",
        "daughter": "córka", "compatriot": "rodak", "compatriots": "rodacy", "adversary": "przeciwnik", "relative": "krewny",
        "uncle": "wuj", "servant": "sługa", "warrior": "wojownik"}
ROLE_ALL = {**B.ROLE, **ROLE2}


SPEC = {"Broad_Wall": "Szeroki Mur", "Hall_of_Judgment": "Sala Sądu", "Hall_of_Pillars": "Sala Filarów",
        "Hall_of_the_Throne": "Sala Tronowa", "Holy_Place": "Miejsce Święte", "Most_Holy_Place": "Miejsce Najświętsze",
        "House_of_the_Forest": "Dom Leśny", "Diviners'_Oak": "Dąb Wróżbitów", "Dragon_Spring": "Źródło Smoka",
        "Ezel_Stone": "Kamień Ezel", "Fair_Havens": "Dobre Przystanie", "Forest_Ephraim": "Las Efraima",
        "Forum_of_Appius": "Forum Appiusza", "Geruth_Chimham": "Gerut-Kimham", "Caesarea_Philippi": "Cezarea Filipowa",
        "Caleb_Ephrathah": "Kaleb-Efrata", "City_of_Salt": "Miasto Soli", "Rock_of_Escape": "Skała Ucieczki",
        "Second_Quarter": "Dzielnica Druga", "Three_Taverns": "Trzy Gospody", "Way_of_Holiness": "Droga Świętości",
        "Wildgoats_Rocks": "Skały Dzikich Kóz", "King's_Highway": "Droga Królewska", "King's_Valley": "Dolina Królewska",
        "Solomon's_Portico": "Portyk Salomona", "Washer's_Field": "Pole Folusznika", "Travelers_Valley": "Dolina Podróżnych",
        "Moab_Plains": "Równiny Moabu", "Egypt_Sea": "Morze Egipskie", "Jazer_Sea": "Morze Jazer", "Adriatic_Sea": "Morze Adriatyckie",
        "Red_Sea": "Morze Czerwone", "Salt_Sea": "Morze Słone", "Great_Sea": "Morze Wielkie",
        "Brook_of_Egypt": "Potok Egipski", "Brook_of_the_Arabah": "Potok Araby", "Brook_of_the_Willows": "Potok Wierzbowy",
        "Tower_of_Hananel": "Wieża Chananeel", "Tower_of_Eder": "Wieża Eder", "Tower_of_the_Hundred": "Wieża Setki",
        "Tower_of_the_Ovens": "Wieża Pieców", "Beth-horon_Upper": "Bet-Choron Górne", "Beth-horon_Lower": "Bet-Choron Dolne",
        "Sinai_Wilderness": "Pustynia Synaj", "Beautiful_Gate": "Brama Piękna", "East_Gate": "Brama Wschodnia",
        "Benjamin_Gate": "Brama Beniamina", "Dung_Gate": "Brama Śmietników", "Fish_Gate": "Brama Rybna", "Sheep_Gate": "Brama Owcza",
        "Horse_Gate": "Brama Końska", "Water_Gate": "Brama Wodna", "Valley_Gate": "Brama Doliny", "Fountain_Gate": "Brama Źródlana",
        "Corner_Gate": "Brama Narożna", "Ephraim_Gate": "Brama Efraima", "Foundation_Gate": "Brama Fundamentowa",
        "Guard_Gate": "Brama Straży", "Muster_Gate": "Brama Przeglądu", "New_Gate": "Brama Nowa", "People's_Gate": "Brama Ludu",
        "Potsherd_Gate": "Brama Garncarska", "Yeshanah_Gate": "Brama Jeszana", "Olives_Mount": "Góra Oliwna",
        "Queen_of_Sheba": "Królowa Saby", "Mary_Magdalene": "Maria Magdalena", "Sergius_Paulus": "Sergiusz Paweł"}
SUF = {"Mount": "Góra", "Mountain": "Góra", "Valley": "Dolina", "Gate": "Brama", "Sea": "Morze", "Plains": "Równiny"}


def dopelniacz(n):
    """Prosty dopełniacz imienia (do opisów 'syn Nazwa-y'); dla nieznanych końcówek zostawia mianownik."""
    if n.endswith("a"):
        t = n[:-1]
        return t[:-1] + "ki" if t.endswith("k") else t[:-1] + "gi" if t.endswith("g") else t + "y"
    if n[-1:].lower() in "bcćdfhjklłmnńprsśtwzźżxq" or n.endswith("sz") or n.endswith("cz"):
        return n + "a"
    return n


def klucz_sortu(s):
    tab = {"ą": "a~", "ć": "c~", "ę": "e~", "ł": "l~", "ń": "n~", "ó": "o~", "ś": "s~", "ź": "z~", "ż": "z~~"}
    s = s.lower()
    return "".join(tab.get(c, c) for c in s)


def main():
    if len(sys.argv) != 4:
        raise SystemExit(__doc__)
    tipnr, hitch_path, out = sys.argv[1:]
    out = os.path.abspath(out)
    os.makedirs(out, exist_ok=True)

    # 1. pilotaż (istniejące wyniki)
    pil = os.path.join(out, "pilot")
    subprocess.check_call([sys.executable, os.path.join(R, "buduj_onomastykon.py"), tipnr, hitch_path, pil])
    pilot = json.load(open(os.path.join(pil, "onomastykon.json"), encoding="utf8"))
    pilot_ent = json.load(open(os.path.join(pil, "onomastykon_podglad.json"), encoding="utf8"))   # [strong, html]
    pl_of = {en: pl for en, pl, _, _ in P}
    en_z_pl = collections.defaultdict(list)
    for en, pl in pl_of.items():
        en_z_pl[pl].append(en)

    recs = [r for r in B.wczytaj_tipnr(tipnr) if r["sec"] in ("PERSON(s)", "PLACE", "PLACE+PERSON")]
    kolej = [en for en, *_ in P]

    def glowa(r):
        return r["uniq"].split("@")[0].split("|")[0]

    pilotowe = set()
    for i, r in enumerate(recs):
        czesci = r["uniq"].split("@")[0].split("|")
        if r["sec"] == "PERSON(s)" and any(k in czesci for k in kolej):
            pilotowe.add(i)

    # 2. polskie formy
    reczne = json.load(open(os.path.join(R, "onomastykon_formy_pl.json"), encoding="utf8"))
    miejsca = json.load(open(os.path.join(ROOT, "public/miejsca/miejsca.json"), encoding="utf8"))
    npl = json.load(open(os.path.join(ROOT, "public/miejsca/nazwy_pl.json"), encoding="utf8"))
    angiel = json.load(open(os.path.join(R, "nazwy_pl_angielskie.json"), encoding="utf8"))
    miejsce_pl = {}
    for m in miejsca:
        if m["i"] in npl:
            miejsce_pl.setdefault(m["n"], npl[m["i"]]["n"])
    miejsce_pl.update(angiel)

    hitch = Hitchcock([(r["Name"], r["Meaning"]) for r in csv.DictReader(open(hitch_path, encoding="utf-8-sig"))])
    znacz = json.load(open(os.path.join(R, "onomastykon_znaczenia.json"), encoding="utf8"))

    # grupy: (nazwa angielska, rodzaj) -> rekordy
    grupy = collections.OrderedDict()
    for i, r in enumerate(recs):
        if i in pilotowe:
            continue
        m = r["sec"] != "PERSON(s)"
        g = glowa(r)
        if not m and ("_" in g or "#" in g or g[:1].islower()) and g not in SPEC:
            continue          # opisy bez imienia: "daughter_of_Lot", "Unnamed#1"...
        grupy.setdefault((glowa(r), "m" if m else "o"), []).append(r)

    def polska(en, rodzaj):
        if en in SPEC:
            return SPEC[en], 0
        if "_" in en:
            *pocz, suf = en.split("_")
            if suf in SUF and len(pocz) == 1:
                nazwa = pocz[0]
                zn = miejsce_pl.get(nazwa) or reczne.get(nazwa)
                return f"{SUF[suf]} {zn or translit(nazwa)}", 0 if zn else 1
            return translit(en.replace("_", " ")), 1
        if rodzaj == "m":
            if en in miejsce_pl:
                return miejsce_pl[en], 0
            return translit(en), 1
        if en in reczne:
            return reczne[en], 0
        if en in pl_of:
            return pl_of[en], 0
        return translit(en), 1

    pl_map = {}
    for (en, rodzaj) in grupy:
        pl_map[(en, rodzaj)] = polska(en, rodzaj)
    pl_en = {}   # angielska nazwa (jakikolwiek rodzaj) -> polska, do odsyłaczy {Name}
    for (en, rodzaj), v in pl_map.items():
        pl_en.setdefault(en, v[0])
    for en, pl in pl_of.items():
        pl_en[en] = pl

    def rozwin(txt):
        return re.sub(r"\{([^}]+)\}", lambda m: pl_en.get(m.group(1), translit(m.group(1))), txt)

    def opis(r, w):
        """Opis nosiciela po polsku z TIPNR (rola + epoka), bez opisów AI."""
        d = r["desc"]
        m = re.match(r"^(.*?) living (?:at the time of|before) (.*)$", d)
        if not m:
            return ""
        rola = m.group(1).strip()
        ep = d[len(m.group(1)) + 8:]
        ep_pl = next((pl for k, pl in B.EPOKA if k in ep), "")
        rpl = ROLE_ALL.get(rola, "")
        mm = re.match(r"^(\w+)'s? (\w+)$", rola)
        if not rpl and mm and mm.group(2) in REL2:
            ojc = GEN.get(mm.group(1)) or (dopelniacz(pl_en[mm.group(1)]) if mm.group(1) in pl_en else "")
            rpl = (REL2[mm.group(2)] + " " + ojc).strip()
        return ", ".join(x for x in (rpl, ep_pl) if x)

    # 3. hasła
    wyn = []
    wiersze = []
    for (en, rodzaj), lista in grupy.items():
        pl, przybl = pl_map[(en, rodzaj)]
        f = hitch.znajdz(en, rodzaj == "m")
        zn = rozwin(znacz.get(f[0], "")) if f else ""
        heb, gr, strong = [], [], []
        nos = []
        for r in lista:
            for s in r["subs"]:
                sn = B.strong_num(s["strong"])
                if sn not in strong:
                    strong.append(sn)
                tgt = heb if sn[0] == "H" else gr
                if s["form"] and s["form"] not in tgt:
                    tgt.append(s["form"])
            gl = r["uniq"].split("=")[0]
            ref1 = gl.split("@")[1].split("-")[0] if "@" in gl else ""
            rp = B.ref_pl(ref1) if ref1 else None
            nos.append({"o": opis(r, en) if rodzaj == "o" else "", "t": rp[0] if rp else "", "r": rp[1] if rp else ""})
        wiecej = max(0, len(nos) - 20)
        h = {"t": rodzaj, "pl": pl, "en": en.replace("_", " "), "heb": heb[:4], "gr": gr[:4], "strong": strong, "zn": zn,
             "nos": nos[:20], "wiecej": wiecej}
        if przybl:
            h["p"] = 1
        wyn.append(h)
        wiersze.append([rodzaj, en, pl, "przybliżona" if przybl else "", f[0] if f else "", zn])

    for h in pilot:
        h["t"] = "o"
        h["k"] = 1
        h["en"] = " / ".join(en_z_pl.get(h["pl"], []))
    wszystkie = pilot + wyn
    wszystkie.sort(key=lambda h: (klucz_sortu(h["pl"]), h["t"], h["en"]))
    # rozróżnienie jednakowych polskich nazw (np. dwie "Anna"): pole d = nazwa angielska
    licz = collections.Counter(klucz_sortu(h["pl"]) for h in wszystkie)
    for i, h in enumerate(wszystkie):
        h["id"] = f"n{i}"
        if licz[klucz_sortu(h["pl"])] > 1:
            same = [x for x in wszystkie if klucz_sortu(x["pl"]) == klucz_sortu(h["pl"])]
            h["d"] = h["en"].replace("_", " ") if len({x["en"] for x in same}) == len(same) and h["en"] else ("miejscowość" if h["t"] == "m" else "osoba")
    json.dump(wszystkie, open(os.path.join(out, "onomastykon.json"), "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    print(f"onomastykon.json: {len(wszystkie)} haseł (osoby {sum(h['t']=='o' for h in wszystkie)}, miejsca {sum(h['t']=='m' for h in wszystkie)}, "
          f"klikalne {sum(h.get('k',0) for h in wszystkie)}, formy przybliżone {sum(h.get('p',0) for h in wszystkie)}), "
          f"{os.path.getsize(os.path.join(out, 'onomastykon.json'))/1e3:.0f} kB")

    # 4. .scrdict po numerach Stronga (hasła pilotażowe zostają bez zmian)
    esc = lambda s: html.escape(s or "", quote=False)
    entries = {e[0]: e[1] for e in pilot_ent}
    po_strong = collections.OrderedDict()
    for h in wyn:
        for sn in h["strong"]:
            po_strong.setdefault(sn, []).append(h)
    for sn, hs in po_strong.items():
        if sn in entries:
            continue
        body = ""
        for h in hs[:3]:
            formy = ", ".join(h["heb"] + h["gr"])
            body += f'<div class="lx d0 head"><b>{esc(h["pl"])}</b> · <span>{esc(formy)}</span> · <i>{"miejscowość" if h["t"]=="m" else "osoba"}</i></div>'
            if h["zn"]:
                body += f'<div class="lx d0">Znaczenie nazwy: {esc(h["zn"])}</div>'
            ns = [n for n in h["nos"] if n["t"]][:3]
            if ns:
                body += "<ul>" + "".join(
                    f'<li>{esc(n["o"] or ("miejsce" if h["t"]=="m" else "postać biblijna"))} · <a class="ref" data-ref="{n["r"]}">{esc(n["t"])}</a></li>'
                    for n in ns) + "</ul>"
        entries[sn] = body
    ent = sorted(entries.items(), key=lambda e: (e[0][0], int(e[0][1:]) if e[0][1:].isdigit() else 0))
    note = ("Wszystkie imiona i nazwy miejscowości Biblii. Formy hebrajskie i greckie, numery Stronga, pierwsze wystąpienia: "
            "STEPBible TIPNR (Tyndale House Cambridge, CC BY 4.0). Znaczenia: R. D. Hitchcock, An Interpreting Dictionary of "
            "Scripture Proper Names, 1869 (domena publiczna), w polskim tłumaczeniu. Polskie formy: Biblia Tysiąclecia (imiona "
            "najważniejsze) i transliteracja (część nazw, oznaczona w oknie programu).")
    d = dict(code="onomastykon", name="Onomastykon (imiona i nazwy biblijne)", lang="pl", scope="GH",
             license="CC BY 4.0 (TIPNR) + domena publiczna (Hitchcock)",
             credit="STEPBible.org / Tyndale House Cambridge; R. D. Hitchcock (1869)",
             url="https://github.com/STEPBible/STEPBible-Data", restricted=0, note=note)
    with gzip.open(os.path.join(out, "onomastykon.scrdict"), "wb", compresslevel=9) as f:
        f.write(json.dumps({"format": 1, "dict": d, "entries": [list(e) for e in ent]}, ensure_ascii=False).encode("utf-8"))
    print(f"onomastykon.scrdict: {len(ent)} haseł Stronga, {os.path.getsize(os.path.join(out, 'onomastykon.scrdict'))/1e3:.0f} kB")

    with open(os.path.join(out, "onomastykon_przeglad_pelny.csv"), "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["rodzaj (o/m)", "angielska", "polska", "forma", "klucz Hitchcock", "znaczenie (PL)"])
        w.writerows(sorted(wiersze, key=lambda x: (x[0], x[1].lower())))


if __name__ == "__main__":
    main()
