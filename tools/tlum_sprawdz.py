# -*- coding: utf-8 -*-
"""
Sprawdza tłumaczenia komentarzy i aktualizuje tlumaczenia/STATUS.json.

    python tlum_sprawdz.py            (wszystkie jednostki)
Kontrole: każde id w pl.jsonl istnieje w zrodlo.jsonl, bez duplikatów, tłumaczenie niepuste,
liczba akapitów (pusty wiersz) taka sama jak w źródle, długość 0,6-1,8 długości źródła.
Kończy się kodem 1, jeśli są błędy.
"""
import json, os, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tlumaczenia")

def wczytaj(p):
    if not os.path.exists(p): return []
    return [json.loads(l) for l in open(p, encoding="utf-8") if l.strip()]

def main():
    sp = os.path.join(ROOT, "STATUS.json")
    st = json.load(open(sp, encoding="utf-8"))
    bledy = 0
    for u in st["jednostki"]:
        d = os.path.join(ROOT, "jednostki", u["id"])
        zr = {r["id"]: r for r in wczytaj(os.path.join(d, "zrodlo.jsonl"))}
        pl = wczytaj(os.path.join(d, "pl.jsonl"))
        widziane = set()
        for r in pl:
            i = r.get("id")
            t = (r.get("pl") or "").strip()
            if i not in zr: print(f"[{u['id']}] nieznane id {i}"); bledy += 1; continue
            if i in widziane: print(f"[{u['id']}] duplikat id {i}"); bledy += 1; continue
            widziane.add(i)
            s = zr[i]["text"]
            if not t: print(f"[{u['id']}] puste tłumaczenie {i}"); bledy += 1; continue
            if u.get("typ") == "glosy":
                if "\n" in t or len(t) > 60: print(f"[{u['id']}] gloss za dlugi lub wieloliniowy {i}: {t[:70]}"); bledy += 1
                continue
            if s.count("\n\n") != t.count("\n\n"): print(f"[{u['id']}] inna liczba akapitów {i}"); bledy += 1
            if not (0.6 * len(s) <= len(t) <= 1.8 * len(s)) and len(s) > 80: print(f"[{u['id']}] podejrzana długość {i}: {len(s)} -> {len(t)}"); bledy += 1
        u["razem"] = len(zr) or u.get("razem", 0)
        u["przetlumaczone"] = len(widziane)
        u["stan"] = "gotowa" if zr and len(widziane) == len(zr) else ("w toku" if widziane else "oczekuje")
        print(f"{u['id']}: {u['przetlumaczone']}/{u['razem']} ({u['stan']})")
    dl = 0
    for u in st["jednostki"]:
        d = os.path.join(ROOT, "jednostki", u["id"])
        zr = {r["id"]: r for r in wczytaj(os.path.join(d, "zrodlo.jsonl"))}
        zrobione = sum(len(zr[r["id"]]["text"]) for r in wczytaj(os.path.join(d, "pl.jsonl")) if r.get("id") in zr)
        u["znaki_zrobione"] = zrobione
        dl += max(u["znaki_szac"] - zrobione, 0) if u["stan"] != "gotowa" else 0
    razem = sum(u["znaki_szac"] for u in st["jednostki"])
    na = st.get("znaki_na_sesje", 225000)
    st["sesje_pozostalo_szac"] = -(-dl // na)
    print(f"POSTEP: pozostalo ok. {dl} znak. = ok. {st['sesje_pozostalo_szac']} sesji; wykonanych sesji: {st.get('sesje_wykonane', 0)}; razem ok. {st.get('sesje_wykonane', 0) + st['sesje_pozostalo_szac']}")
    json.dump(st, open(sp, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    sys.exit(1 if bledy else 0)

if __name__ == "__main__":
    main()
