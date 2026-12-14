# -*- coding: utf-8 -*-
"""Wyznacza polskie nazwy miejsc biblijnych z tekstu wybranego przekładu (domyślnie BT) w bazie biblia.db.

Metoda: dla każdego miejsca z public/miejsca/miejsca.json (OpenBible) bierze listę wersetów, w których występuje,
i w tekście polskim szuka słowa pisanego wielką literą, które powtarza się w tych wersetach i jest
rzadkie poza nimi (iloraz częstości). Formy odmienione łączy w jedną grupę (wspólny początek).

Użycie (z katalogu projektu):
    python tools/polskie_nazwy_miejsc.py D:\\projekty\\Biblia_data\\biblia.db [KOD_PRZEKLADU]
Wynik:
    public/miejsca/nazwy_pl.json        - nazwy i rdzenie używane przez program
    tools/nazwy_pl_przeglad.csv         - do przejrzenia (angielska nazwa; polska; pewność; wersety)
    tools/nazwy_pl_reczne.json          - TWOJE poprawki ({"id miejsca": "Nazwa"}), wczytywane przy każdym uruchomieniu
"""
import sys, os, re, json, sqlite3, csv, collections

BW2OB = {"Gen":"Gen","Exo":"Exod","Lev":"Lev","Num":"Num","Deu":"Deut","Jos":"Josh","Jdg":"Judg","Rut":"Ruth","1Sa":"1Sam","2Sa":"2Sam",
 "1Ki":"1Kgs","2Ki":"2Kgs","1Ch":"1Chr","2Ch":"2Chr","Ezr":"Ezra","Neh":"Neh","Est":"Esth","Job":"Job","Psa":"Ps","Pro":"Prov","Ecc":"Eccl",
 "Sol":"Song","Isa":"Isa","Jer":"Jer","Lam":"Lam","Eze":"Ezek","Dan":"Dan","Hos":"Hos","Joe":"Joel","Amo":"Amos","Oba":"Obad","Jon":"Jonah",
 "Mic":"Mic","Nah":"Nah","Hab":"Hab","Zep":"Zeph","Hag":"Hag","Zec":"Zech","Mal":"Mal","Mat":"Matt","Mar":"Mark","Luk":"Luke","Joh":"John",
 "Act":"Acts","Rom":"Rom","1Co":"1Cor","2Co":"2Cor","Gal":"Gal","Eph":"Eph","Phi":"Phil","Col":"Col","1Th":"1Thess","2Th":"2Thess",
 "1Ti":"1Tim","2Ti":"2Tim","Tit":"Titus","Phm":"Phlm","Heb":"Heb","Jam":"Jas","1Pe":"1Pet","2Pe":"2Pet","1Jo":"1John","2Jo":"2John",
 "3Jo":"3John","Jud":"Jude","Rev":"Rev"}

DB = sys.argv[1]
KOD = sys.argv[2] if len(sys.argv) > 2 else "BT"
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
MIEJSCA = os.path.join(ROOT, "public", "miejsca", "miejsca.json")
OUT = os.path.join(ROOT, "public", "miejsca", "nazwy_pl.json")
CSV = os.path.join(HERE, "nazwy_pl_przeglad.csv")
RECZNE = os.path.join(HERE, "nazwy_pl_reczne.json")

def wczytaj_wersety(db, kod):
    c = sqlite3.connect(db)
    tid = c.execute("SELECT id FROM translations WHERE code=?", (kod,)).fetchone()
    if not tid: sys.exit(f"Brak przekładu {kod} w bazie")
    bw = {r[0]: r[1] for r in c.execute("SELECT id,bw FROM books")}
    out = {}
    for b, ch, v, t in c.execute("SELECT book_id,chapter,verse,text FROM verses WHERE translation_id=?", (tid[0],)):
        ob = BW2OB.get(bw.get(b))
        if ob: out[f"{ob}.{ch}.{v}"] = t
    return out

TOK = re.compile(r"[^\W\d_]+(?:-[^\W\d_]+)*", re.U)
PRE = 5   # klucz formy = pierwsze 5 liter (łączy odmiany: Cezarea/Cezarei/Cezareę)

def tokeny(tekst):
    """[(słowo, czy_pisane_wielką_literą)]"""
    return [(m.group(0), m.group(0)[0].isupper()) for m in TOK.finditer(tekst)]

def klucz(w): return w.lower()[:PRE]

def fon(s):
    """Uproszczona fonetyka (jak norm() w src/miejscaDane.ts) do porównania z nazwą angielską."""
    import unicodedata
    t = unicodedata.normalize("NFD", s.lower()).replace("ł", "l")
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    for a, b in [("th","t"),("ph","f"),("sh","sz"),("ch","h"),("c","k"),("w","v"),("y","i"),("j","i"),("ee","e"),("oo","o"),("ae","e"),("z","s"),("x","ks"),("h","")]:
        t = t.replace(a, b)
    t = re.sub(r"(.)\1", r"\1", t)
    return re.sub(r"[^a-z]", "", t)

OBL = ("ej","ią","ę","ą","ach","ami","om","ów","ego","emu","ym","im","ii","ei","ie","iu","em","owi")
def oblik(w):
    l = w.lower()
    return any(l.endswith(e) and len(l) > len(e) + 2 for e in OBL)
def mianownik(w):
    """Prosta próba sprowadzenia formy do mianownika (tylko pewne wzorce)."""
    l = w
    for a, b in (("ej", "a"), ("ią", "ia"), ("ą", "a"), ("ę", "a"), ("ei", "ea"), ("ii", "ia")):
        if l.lower().endswith(a) and len(l) > len(a) + 2: return l[:-len(a)] + b
    return l

def lcp(slowa):
    k = min(len(x) for x in slowa); p = 0
    while p < k and len({x[p].lower() for x in slowa}) == 1: p += 1
    p = min(p, k - 2) if len(set(x.lower() for x in slowa)) == 1 else p   # jedna forma: odetnij końcówkę
    return slowa[0][:max(p, PRE)].lower()

def main():
    miejsca = json.load(open(MIEJSCA, encoding="utf8"))
    tekst = wczytaj_wersety(DB, KOD)
    print("wersetów w przekładzie:", len(tekst))
    N = len(tekst)
    # n-gramy z kolejnych słów pisanych wielką literą (1-3): per werset {klucz: [formy]}, oraz indeks globalny klucz -> zbiór wersetów
    per, indeks = {}, collections.defaultdict(set)
    maly = collections.Counter()
    for t in tekst.values():
        for w, wl in tokeny(t):
            if not wl: maly[klucz(w)] += 1
    for ref, t in tekst.items():
        tk = [(w, wl and maly[klucz(w)] < 3) for w, wl in tokeny(t)]; d = {}
        for i in range(len(tk)):
            for n in (1, 2, 3):
                seg = tk[i:i + n]
                if len(seg) < n or not all(w[1] for w in seg): break
                kl = tuple(klucz(w[0]) for w in seg)
                d.setdefault(kl, []).append(tuple(w[0] for w in seg))
        per[ref] = d
        for kl in d: indeks[kl].add(ref)
    reczne = json.load(open(RECZNE, encoding="utf8")) if os.path.exists(RECZNE) else {}
    wynik, przeglad = {}, []
    for m in miejsca:
        refy = [r for r in m["v"] if r in per]
        if not refy: continue
        n = len(refy)
        A = collections.Counter()
        for r in refy:
            for kl in per[r]: A[kl] += 1
        fonang = fon(re.sub(r"\s+\d+$", "", m["n"]))
        naj = None
        for kl, a in A.items():
            G = len(indeks[kl]); pokr, prec = a / n, a / G
            if len(kl) == 1 and len(kl[0]) < 4: continue
            sc = pokr * prec
            # premia za zbieżność brzmienia z angielską nazwą (rozstrzyga, gdy w wersecie jest kilka rzadkich nazw)
            fk = fon("".join(kl))
            sim = 1 if (fk[:3] == fonang[:3] and len(fk) >= 3) else 0
            sc *= 1 + 0.5 * sim
            # dłuższa nazwa przy porównywalnym wyniku
            sc *= 1 + 0.02 * len(kl)
            if naj is None or sc > naj[0]: naj = (sc, kl, a, pokr, prec, sim)
        if not naj: continue
        sc, kl, a, pokr, prec, sim = naj
        # formy powierzchniowe nazwy w wersetach miejsca
        formy = collections.Counter()
        for r in refy:
            for f in per[r].get(kl, []): formy[f] += 1
        if not formy: continue
        # preferuj formę bez końcówek przypadków zależnych; jeśli brak - spróbuj sprowadzić do mianownika
        def koszt(f): return (sum(oblik(w) for w in f), -formy[f])
        f0 = min(formy, key=koszt)
        odm = 0
        if any(oblik(w) for w in f0):
            f0 = tuple(mianownik(w) for w in f0); odm = 1
        pelna = " ".join(f0)
        stems = [lcp([f[i] for f in formy]) for i in range(len(kl))]
        pewnosc = "wysoka" if (n >= 3 and pokr >= .6 and prec >= .5) else ("srednia" if (pokr >= .5 and prec >= .25) else "niska")
        if n == 1 and not sim: pewnosc = "niska"   # jeden werset bez zgodności brzmienia: za mało danych
        id_ = m["i"]
        if id_ in reczne:
            pelna, pewnosc, odm = reczne[id_], "reczna", 0
            stems = [lcp([w]) for w in reczne[id_].split()]
        przeglad.append([m["n"], pelna, pewnosc, "tak" if odm else "", round(pokr, 2), round(prec, 2), n, " ".join(refy[:3])])
        if pewnosc in ("wysoka", "reczna") or (pewnosc == "srednia" and prec >= .4):
            wynik[id_] = {"n": pelna, "s": stems, "q": pewnosc[0], "_sc": sc, "_en": re.sub(r"\s+\d+$", "", m["n"])}
    # ta sama polska nazwa przypisana różnym miejscom: zostaje najlepiej pasujące (i jego warianty o tej samej angielskiej nazwie)
    najl = {}
    for id_, d in wynik.items():
        k = "|".join(d["s"])
        if k not in najl or d["_sc"] > najl[k][0]: najl[k] = (d["_sc"], d["_en"])
    for id_ in list(wynik):
        d = wynik[id_]
        if d["q"] != "r":
            k = "|".join(d["s"])
            if d["_en"] != najl[k][1] and d["_sc"] < 0.8 * najl[k][0]:
                del wynik[id_]
    for d in wynik.values(): d.pop("_sc"); d.pop("_en")
    json.dump(wynik, open(OUT, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    przeglad.sort(key=lambda r: (r[2] != "niska", r[3] != "tak", -r[6]))
    with open(CSV, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f, delimiter=";")
        w.writerow(["angielska", "polska", "pewność", "forma_odgadnięta", "pokrycie", "precyzja", "wersetów", "przykłady"])
        w.writerows(przeglad)
    pewn = collections.Counter(r[2] for r in przeglad)
    print("zapisano", OUT, "-", len(wynik), "nazw; pewność:", dict(pewn))

main()
