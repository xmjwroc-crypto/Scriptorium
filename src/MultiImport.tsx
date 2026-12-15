// Import wielu paczek .scrmod naraz: wybór folderu, lista przekładów z polami wyboru, import kolejno.
import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

type PackFile = { path: string; size: number };
type Item = { path: string; size: number; code: string; name: string; lang: string; priv: boolean; installed: boolean; checked: boolean };
type Result = { code: string; ok: boolean; msg: string };

type Props = {
  files: PackFile[];
  installedCodes: string[];
  install: (path: string, onProgress: (msg: string, frac: number) => void) => Promise<unknown>;
  onClose: () => void;
  onDone: () => void;
};

const mb = (n: number) => (n / 1048576).toFixed(1).replace(".", ",") + " MB";

async function readHead(path: string): Promise<{ code: string; name: string; lang: string; priv: boolean }> {
  const base = path.split(/[\\/]/).pop()!.replace(/\.scrmod$/i, "");
  try {
    const head = await invoke<string>("read_scrmod_head", { path });
    const m = head.match(/"translation"\s*:\s*(\{[^{}]*\})/);
    if (m) {
      const t = JSON.parse(m[1]);
      return { code: String(t.code ?? base), name: String(t.name ?? base), lang: String(t.lang ?? ""), priv: !!t.private };
    }
  } catch { /* uszkodzony plik – pokażemy po nazwie pliku */ }
  return { code: base, name: base, lang: "", priv: false };
}

export default function MultiImport({ files: initial, installedCodes, install, onClose, onDone }: Props) {
  const [phase, setPhase] = useState<"scan" | "list" | "run" | "done">("scan");
  const [items, setItems] = useState<Item[]>([]);
  const [cur, setCur] = useState("");
  const [msg, setMsg] = useState("");
  const [frac, setFrac] = useState(0);
  const [pos, setPos] = useState(0);
  const [results, setResults] = useState<Result[]>([]);

  useEffect(() => {
    (async () => {
      const files = initial;
      if (!files.length) { onClose(); return; }
      const have = new Set(installedCodes);
      const out: Item[] = [];
      for (const f of files) {
        const h = await readHead(f.path);
        out.push({ ...f, ...h, installed: have.has(h.code), checked: false });
      }
      setItems(out);
      setPhase("list");
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chosen = items.filter((i) => i.checked);
  const toggle = (path: string) => setItems((v) => v.map((i) => (i.path === path ? { ...i, checked: !i.checked } : i)));
  const setAll = (val: boolean) => setItems((v) => v.map((i) => ({ ...i, checked: val })));
  const setNew = () => setItems((v) => v.map((i) => ({ ...i, checked: !i.installed })));

  async function run() {
    setPhase("run");
    const res: Result[] = [];
    for (let k = 0; k < chosen.length; k++) {
      const it = chosen[k];
      setPos(k + 1); setCur(`${it.code} – ${it.name}`); setFrac(0); setMsg("");
      try {
        await install(it.path, (m, f) => { setMsg(m); setFrac(f); });
        res.push({ code: it.code, ok: true, msg: "zainstalowano" });
      } catch (e) {
        res.push({ code: it.code, ok: false, msg: String((e as Error)?.message ?? e) });
      }
    }
    setResults(res);
    setPhase("done");
    onDone();
  }

  const box: React.CSSProperties = {
    background: "var(--panel, var(--bg, #fff))", color: "inherit", border: "1px solid var(--border, #888)",
    borderRadius: 8, padding: 16, width: 560, maxWidth: "92vw", maxHeight: "82vh", display: "flex", flexDirection: "column", gap: 10,
    boxShadow: "0 8px 32px rgba(0,0,0,.35)",
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.45)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={box}>
        <strong>Import wielu paczek</strong>

        {phase === "scan" && <div className="small muted">Przeszukuję folder…</div>}

        {phase === "list" && (
          <>
            <div className="small muted">Znaleziono paczek: {items.length}. Zaznacz te, które chcesz zainstalować.</div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <button className="btn" onClick={() => setAll(true)}>Zaznacz wszystkie</button>
              <button className="btn" onClick={setNew}>Tylko nowe</button>
              <button className="btn" onClick={() => setAll(false)}>Odznacz</button>
            </div>
            <div style={{ overflowY: "auto", border: "1px solid var(--border, #8884)", borderRadius: 6 }}>
              {items.map((i) => (
                <label key={i.path} style={{ display: "flex", gap: 8, padding: "6px 10px", alignItems: "center", cursor: "pointer", borderBottom: "1px solid var(--border, #8882)" }}>
                  <input type="checkbox" checked={i.checked} onChange={() => toggle(i.path)} />
                  <strong style={{ minWidth: 64 }}>{i.code}</strong>
                  <span style={{ flex: 1 }}>{i.name}{i.lang ? ` (${i.lang})` : ""}</span>
                  {i.installed && <span className="small muted">zainstalowany</span>}
                  <span className="small muted">{mb(i.size)}</span>
                </label>
              ))}
            </div>
            <div className="small muted">Przekład o tym samym kodzie, który już masz, zostanie zastąpiony nową wersją.</div>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button className="btn" onClick={onClose}>Anuluj</button>
              <button className="btn on" disabled={!chosen.length} onClick={run}>Importuj ({chosen.length})</button>
            </div>
          </>
        )}

        {phase === "run" && (
          <>
            <div>Paczka {pos} z {chosen.length}: <strong>{cur}</strong></div>
            <div className="pkgbar"><span style={{ width: `${Math.round(frac * 100)}%` }} /></div>
            <div className="small muted">{msg}</div>
            <div className="small muted">Nie zamykaj programu do końca importu.</div>
          </>
        )}

        {phase === "done" && (
          <>
            <div>Zainstalowano: {results.filter((r) => r.ok).length} z {results.length}.</div>
            <div style={{ overflowY: "auto", maxHeight: "40vh" }}>
              {results.map((r) => (
                <div key={r.code} className="small">{r.ok ? "✓" : "✗"} <strong>{r.code}</strong> – {r.msg}</div>
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button className="btn on" onClick={onClose}>Zamknij</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
