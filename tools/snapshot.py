# Pakuje zrodla programu do zipa (bez kluczy, baz, paczek i duzych skanow) + spis struktury.
# Uruchom z katalogu repozytorium:  python tools\snapshot.py
import os, re, subprocess, sys, zipfile, datetime

MAX = 1_500_000
SKIP_EXT = (".key", ".db", ".scrmod", ".scrdict", ".webp", ".png", ".jpg", ".jpeg", ".gif", ".pdf", ".ttf", ".woff", ".woff2", ".zip", ".ico", ".icns")
SKIP_PART = ("node_modules/", "src-tauri/target/", "dist/", ".git/", "src-tauri/gen/")

files = subprocess.run(["git", "ls-files"], capture_output=True, text=True, encoding="utf-8", check=True).stdout.splitlines()
keep, skipped = [], []
for f in files:
    low = f.lower()
    if low.endswith(SKIP_EXT) or any(x in low for x in SKIP_PART) or not os.path.isfile(f) or os.path.getsize(f) > MAX or low.endswith("package-lock.json"):
        skipped.append(f); continue
    keep.append(f)

# zabezpieczenie: zadnych kluczy prywatnych
danger = []
for f in keep:
    try:
        t = open(f, encoding="utf-8", errors="ignore").read()
    except OSError:
        continue
    if "PRIVATE KEY" in t or "untrusted comment: minisign secret key" in t:
        danger.append(f)
if danger:
    print("PRZERWANO - w plikach jest cos podobnego do klucza prywatnego:", danger); sys.exit(1)

# spis struktury
out = ["SPIS STRUKTURY - " + datetime.datetime.now().strftime("%Y-%m-%d %H:%M"), ""]
try:
    out.append("Ostatni commit: " + subprocess.run(["git", "log", "-1", "--oneline"], capture_output=True, text=True, encoding="utf-8").stdout.strip())
except Exception:
    pass
out.append("")
out.append("== Pliki w paczce (linie) ==")
for f in keep:
    try:
        n = sum(1 for _ in open(f, encoding="utf-8", errors="ignore"))
    except OSError:
        n = 0
    out.append(f"{n:6d}  {f}")
out.append("")
out.append("== Pominiete (liczba): %d (klucze, bazy, paczki, obrazy, node_modules, pliki > 1,5 MB)" % len(skipped))
kurs = sorted({f.split("/")[2] for f in skipped if f.startswith("public/kurs/") and len(f.split("/")) > 2})
out.append("Kursy w public/kurs: " + ", ".join(kurs))
if os.path.exists("src-tauri/src/lib.rs"):
    t = open("src-tauri/src/lib.rs", encoding="utf-8", errors="ignore").read()
    out.append("")
    out.append("== Polecenia Tauri ==")
    out += re.findall(r"async fn (\w+)", t)
for f in ("src/modules.ts", "src/App.tsx", "src/Kurs.tsx", "src/Pomoce.tsx"):
    if os.path.exists(f):
        t = open(f, encoding="utf-8", errors="ignore").read()
        out.append("")
        out.append("== Funkcje/eksporty: " + f)
        out += sorted(set(re.findall(r"^(?:export )?(?:async )?function (\w+)", t, re.M)))
for v in ("package.json", r"src-tauri\tauri.conf.json"):
    if os.path.exists(v):
        m = re.search(r'"version"\s*:\s*"([^"]+)"', open(v, encoding="utf-8").read())
        out.append(f"Wersja w {v}: {m.group(1) if m else '?'}")

name = os.path.join(os.path.expanduser("~"), "Desktop", "scriptorium_zrodla_" + datetime.date.today().isoformat() + ".zip")
with zipfile.ZipFile(name, "w", zipfile.ZIP_DEFLATED) as z:
    for f in keep:
        z.write(f, f)
    z.writestr("STRUKTURA.txt", "\n".join(out))
print("Gotowe:", name, "-", len(keep), "plikow,", round(os.path.getsize(name) / 1048576, 1), "MB")
