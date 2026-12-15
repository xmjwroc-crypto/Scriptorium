# Dopisuje do src-tauri/src/lib.rs dwa polecenia: pick_scrmod_folder i read_scrmod_head.
p = r"src-tauri\src\lib.rs"
s = open(p, encoding="utf-8", newline="").read()
if "pick_scrmod_folder" in s:
    print("lib.rs juz zawiera zmiany - nic nie robie")
    raise SystemExit
nowy = r'''#[derive(serde::Serialize)]
struct PackFile {
    path: String,
    size: u64,
}

fn collect_scrmod(dir: &std::path::Path, depth: u32, out: &mut Vec<PackFile>) {
    if depth > 6 {
        return;
    }
    let Ok(rd) = std::fs::read_dir(dir) else { return };
    for e in rd.flatten() {
        let p = e.path();
        if p.is_dir() {
            collect_scrmod(&p, depth + 1, out);
        } else if p.extension().map(|x| x.eq_ignore_ascii_case("scrmod")).unwrap_or(false) {
            let size = e.metadata().map(|m| m.len()).unwrap_or(0);
            out.push(PackFile { path: p.to_string_lossy().to_string(), size });
        }
    }
}

/// Okno wyboru folderu; zwraca wszystkie pliki .scrmod z folderu i podfolderow.
#[tauri::command]
async fn pick_scrmod_folder(app: AppHandle, allowed: State<'_, Allowed>) -> Result<Vec<PackFile>, String> {
    let dir = app.dialog().file().blocking_pick_folder().and_then(|f| f.into_path().ok());
    let Some(dir) = dir else { return Ok(vec![]) };
    let mut out: Vec<PackFile> = Vec::new();
    collect_scrmod(&dir, 0, &mut out);
    out.sort_by(|a, b| a.path.to_lowercase().cmp(&b.path.to_lowercase()));
    for f in &out {
        allowed.add(&f.path);
    }
    Ok(out)
}

/// Poczatek rozpakowanej paczki (naglowek z nazwa i kodem przekladu), bez wczytywania calosci.
#[tauri::command]
async fn read_scrmod_head(path: String, allowed: State<'_, Allowed>) -> Result<String, String> {
    allowed.check(&path)?;
    tauri::async_runtime::spawn_blocking(move || -> Result<String, String> {
        use std::io::Read;
        let f = std::fs::File::open(&path).map_err(|e| format!("Nie mozna otworzyc pliku: {}", e))?;
        let mut d = flate2::read::GzDecoder::new(f).take(8192);
        let mut out = Vec::new();
        d.read_to_end(&mut out).map_err(|e| format!("To nie jest prawidlowa paczka: {}", e))?;
        Ok(String::from_utf8_lossy(&out).to_string())
    })
    .await
    .map_err(|e| e.to_string())?
}

'''
a = "#[cfg_attr(mobile, tauri::mobile_entry_point)]"
b = "pick_scrmod, "
assert s.count(a) == 1 and s.count(b) == 1, "nieoczekiwany ksztalt lib.rs"
s = s.replace(a, nowy.replace("\n", "\r\n" if "\r\n" in s else "\n") + a)
s = s.replace(b, "pick_scrmod, pick_scrmod_folder, read_scrmod_head, ")
open(p, "w", encoding="utf-8", newline="").write(s)
print("lib.rs: ok")
