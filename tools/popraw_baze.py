# -*- coding: utf-8 -*-
"""
Poprawia bazę podstawową do instalatora: dodaje UBG (z paczki .scrmod) i uzupełnia BG w Ap 22,6-21.

    python popraw_baze.py --base D:\\projekty\\Biblia_data\\biblia_base.db --ubg D:\\projekty\\paczki\\UBG.scrmod --out D:\\projekty\\Biblia_data\\biblia_base_nowa.db

Nie zmienia tekstu żadnego innego przekładu. Podnosi PRAGMA user_version, dzięki czemu program zainstalowany u użytkownika
przenosi jego dane do nowej bazy (tak samo jak przy poprzednich aktualizacjach bazy podstawowej).
UBG: CC BY-ND 4.0, © 2018 Fundacja Wrota Nadziei: tekst wolno tylko kopiować bez zmian (nie poprawiamy go).
"""
import argparse, gzip, json, os, re, shutil, sqlite3, unicodedata

# Biblia Gdańska (1632), Ap 22,6-21: w bazie brakowało tych wersetów (tekst dostarczył autor programu)
BG_AP_22 = {
    6: "I rzekł mi: Te słowa wierne są i prawdziwe, a Pan, Bóg świętych proroków, posłał Anioła swego, aby ukazał sługom swoim, co się ma stać w rychle.",
    7: "Oto przychodzę rychło: Błogosławiony, który zachowuje słowa proroctwa księgi tej.",
    8: "A ja Jan widziałem i słyszałem te rzeczy. A gdym słyszał i widział, upadłem, abym się pokłonił przed nogami Anioła onego, który mi to pokazywał.",
    9: "Ale mi on rzekł: Patrz, abyś tego nie czynił; bom jest spółsługa twój i braci twoich proroków, i tych, co chowają słowa księgi tej; Bogu się kłaniaj.",
    10: "Potem mi rzekł: Nie pieczętuj słów proroctwa księgi tej; albowiem czas blisko jest.",
    11: "Kto szkodzi, niech jeszcze szkodzi; a kto jest plugawy, niech jeszcze będzie plugawszy; a kto jest sprawiedliwy, niech się jeszcze usprawiedliwi; a kto święty, niech jeszcze będzie poświęcony.",
    12: "A oto przychodzę rychło, a zapłata moja jest ze mną, abym oddał każdemu według uczynków jego.",
    13: "Jam jest Alfa i Omega, początek i koniec, pierwszy i ostateczny.",
    14: "Błogosławieni, którzy czynią przykazania jego, aby mieli prawo do drzewa żywota, i aby weszli bramami do miasta.",
    15: "A na dworze będą psy i czarownicy, i wszetecznicy, i mężobójcy, i bałwochwalcy, i każdy, który miłuje i czyni kłamstwo.",
    16: "Ja Jezus posłałem Anioła mojego, aby wam świadczył o tych rzeczach we zborach. Jam jest korzeń i rodzaj on Dawidowy, gwiazda jasna i poranna.",
    17: "A Duch i oblubienica mówią: Przyjdź! A kto słyszy, niech rzecze: Przyjdź! A kto pragnie, niech przyjdzie; a kto chce, niech bierze wodę żywota darmo.",
    18: "A oświadczam się każdemu słuchającemu słów proroctwa księgi tej: Jeźliby kto przydał do tego, przyda mu też Bóg plag opisanych w tej księdze;",
    19: "A jeźliby kto ujął ze słów księgi proroctwa tego, odejmie też Bóg część jego z księgi żywota i z miasta świętego, i z tych rzeczy, które są napisane w tej księdze.",
    20: "Tak mówi ten, który świadectwo daje o tych rzeczach: Zaiste, przyjdę rychło. Amen. I owszem przyjdź, Panie Jezusie!",
    21: "Łaska Pana naszego, Jezusa Chrystusa, niech będzie z wami wszystkimi. Amen."
}

def norm(s):
    s = s.replace("æ", "ae").replace("Æ", "AE").replace("œ", "oe").replace("Œ", "OE").replace("ł", "l").replace("Ł", "L")
    s = "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")
    s = unicodedata.normalize("NFC", s).lower().replace("ς", "σ")
    return re.sub(r"\s+", " ", re.sub(r"[^\w\s]|_", " ", s)).strip()

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", required=True)
    ap.add_argument("--ubg", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    if os.path.exists(a.out): os.remove(a.out)
    shutil.copyfile(a.base, a.out)
    db = sqlite3.connect(a.out)
    bid = {bw: i for i, bw in db.execute("SELECT id, bw FROM books")}

    # --- UBG ---
    pkg = json.load(gzip.open(a.ubg, "rt", encoding="utf-8"))
    t = pkg["translation"]
    if t["code"] != "UBG": raise SystemExit("To nie jest paczka UBG.")
    if db.execute("SELECT 1 FROM translations WHERE code='UBG'").fetchone(): raise SystemExit("UBG jest już w bazie.")
    tid = db.execute("SELECT MAX(id) FROM translations").fetchone()[0] + 1
    db.executemany("INSERT INTO verses(translation_id,book_id,chapter,verse,text,search_text) VALUES(?,?,?,?,?,?)",
                   [(tid, bid[b], c, v, tx, s) for b, c, v, tx, s in pkg["verses"]])
    db.executemany("INSERT INTO words(translation_id,word,shown,n) VALUES(?,?,?,?)", [(tid, w, s, n) for w, s, n in pkg["words"]])
    db.execute("INSERT INTO translations(id,code,name,lang,rtl,has_tokens,license,private) VALUES(?,?,?,?,?,?,?,?)",
               (tid, t["code"], t["name"], t["lang"], t["rtl"], t["has_tokens"], t["license"], t["private"]))

    # --- BG Ap 22 ---
    bg = db.execute("SELECT id FROM translations WHERE code='BG'").fetchone()[0]
    rev = bid["Rev"]
    have = {r[0] for r in db.execute("SELECT verse FROM verses WHERE translation_id=? AND book_id=? AND chapter=22", (bg, rev))}
    add = [(v, tx) for v, tx in BG_AP_22.items() if v not in have]
    db.executemany("INSERT INTO verses(translation_id,book_id,chapter,verse,text,search_text) VALUES(?,?,22,?,?,?)",
                   [(bg, rev, v, tx, norm(tx)) for v, tx in add])
    for v, tx in add:
        for tok in re.split(r"[^\w]+", tx):
            w = norm(tok)
            if not tok or not w or " " in w: continue
            if db.execute("UPDATE words SET n=n+1 WHERE translation_id=? AND word=?", (bg, w)).rowcount == 0:
                db.execute("INSERT INTO words(translation_id,word,shown,n) VALUES(?,?,?,1)", (bg, w, tok))

    db.execute("INSERT INTO verses_fts(verses_fts) VALUES('rebuild')")
    uv = db.execute("PRAGMA user_version").fetchone()[0]
    db.execute(f"PRAGMA user_version={uv + 1}")
    db.commit()
    print("integralność:", db.execute("PRAGMA integrity_check").fetchone()[0])
    db.execute("VACUUM")
    db.close()
    print(f"Dodano UBG ({len(pkg['verses'])} wersetów), uzupełniono BG Ap 22 o {len(add)} wersetów, user_version {uv} -> {uv + 1}.")
    print("Wynik:", a.out)

if __name__ == "__main__":
    main()
