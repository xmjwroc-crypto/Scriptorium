#!/usr/bin/env python3
"""
Scriptorium - buduje prywatną paczkę słownika Popowskiego (.scrdict) z pliku JSON przygotowanego przez autora programu.
Hasła Popowskiego nie mają numerów Stronga, więc są dopasowywane po lemacie (SBLGNT + leksykon Stronga w bazie).
Wiele haseł Popowskiego o tym samym numerze Stronga jest łączonych w jeden wpis. Dane NIE są częścią repozytorium.

  python3 popowski_buduj.py --json popowski.json --db biblia_base.db --out paczki
"""
import argparse, collections, gzip, html, json, os, re, sqlite3, unicodedata


def norm(s, strip=False):
    s = unicodedata.normalize("NFD", s)
    if strip:
        s = "".join(c for c in s if not unicodedata.combining(c))
    return unicodedata.normalize("NFC", s.replace("ς", "σ").lower())


def md(s):
    s = html.escape(s, quote=False).replace("\\*", "\x00")
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s, flags=re.S)
    s = re.sub(r"\*(.+?)\*", r"<i>\1</i>", s, flags=re.S)
    return s.replace("\x00", "*")


def body(e):
    lines = [l for l in e["tekst"].split("\n") if l.strip()]
    out = "".join(f'<div class="lx d0">{md(l)}</div>' for l in lines)
    if e.get("skan"):
        out += f'<div class="lx d0 small">skan: {html.escape(e["skan"])}</div>'
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--json", required=True)
    ap.add_argument("--db", required=True)
    ap.add_argument("--out", default=".")
    a = ap.parse_args()
    d = json.load(open(a.json, encoding="utf-8"))
    db = sqlite3.connect(a.db)
    ex, st = collections.defaultdict(set), collections.defaultdict(set)
    src = list(db.execute("SELECT lemma, strong FROM tokens WHERE translation_id=4 AND strong LIKE 'G%' GROUP BY lemma, strong"))
    src += list(db.execute("SELECT lemma, strong FROM tokens WHERE translation_id=18 AND strong LIKE 'G%' GROUP BY lemma, strong"))
    src += list(db.execute("SELECT lemma, strong FROM lexicon WHERE strong LIKE 'G%' AND lemma IS NOT NULL"))
    for lem, s in src:
        ex[norm(lem)].add(s)
        st[norm(lem, True)].add(s)
    groups, miss, n_ok = collections.defaultdict(list), [], 0
    for e in d["hasla"]:
        keys = ex.get(norm(e["haslo"])) or st.get(norm(e["haslo"], True))
        if not keys:
            miss.append(e)
            continue
        n_ok += 1
        for k in keys:
            groups[k].append(e)
    lem = collections.defaultdict(list)          # zapasowe klucze po lemacie (bez akcentów), jak lemmaKey() w programie
    for e in d["hasla"]:
        lem["L:" + norm(e["haslo"], True)].append(e)
    entries = []
    for k in sorted(lem):
        entries.append([k, "<hr>".join(body(e) for e in lem[k])])
    for k in sorted(groups, key=lambda x: int(re.sub(r"\D", "", x))):
        entries.append([k, "<hr>".join(body(e) for e in groups[k])])
    legend = "Skróty: " + "; ".join(f"{x[0]} = {', '.join(x[1:])}" for x in d["skroty"])
    meta = dict(code="popowski", name="Popowski, słownik grecko-polski NT", lang="pl", scope="G",
                license="Prywatny użytek, nie do rozpowszechniania", credit="Rémi Popowski, Wielki słownik grecko-polski Nowego Testamentu (przepisany ze skanu)",
                url="", restricted=1, note=d["opis"] + " " + legend)
    os.makedirs(a.out, exist_ok=True)
    path = os.path.join(a.out, "popowski.scrdict")
    with gzip.open(path, "wb", compresslevel=9) as f:
        f.write(json.dumps({"format": 1, "dict": meta, "entries": entries}, ensure_ascii=False).encode("utf-8"))
    with open(os.path.join(a.out, "popowski_niedopasowane.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(f'{e["numer"]}\t{e["haslo"]}' for e in miss))
    print(f"{path}: {os.path.getsize(path)/1e6:.1f} MB, {len(entries)} wpisów (Strong + lemat); haseł dopasowanych {n_ok}/{len(d['hasla'])}, niedopasowanych {len(miss)}")


if __name__ == "__main__":
    main()
