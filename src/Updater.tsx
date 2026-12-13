import { useEffect, useState } from "react";
import { check, type Update } from "@tauri-apps/plugin-updater";
import { relaunch } from "@tauri-apps/plugin-process";

// Wspólna logika: pobranie i instalacja aktualizacji z paskiem postępu.
async function install(u: Update, onPct: (p: number | null) => void) {
  let total = 0, got = 0;
  await u.downloadAndInstall((ev) => {
    if (ev.event === "Started") { total = ev.data.contentLength ?? 0; onPct(total ? 0 : null); }
    else if (ev.event === "Progress") { got += ev.data.chunkLength; if (total) onPct(Math.round((got / total) * 100)); }
  });
  await relaunch();
}

const isTauri = () => typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

// Pasek na górze okna: po uruchomieniu cicho sprawdza, czy jest nowa wersja.
export function UpdateBanner() {
  const [upd, setUpd] = useState<Update | null>(null);
  const [hidden, setHidden] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pct, setPct] = useState<number | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (import.meta.env.DEV || !isTauri()) return;       // w trybie dev nie sprawdzamy
    const t = setTimeout(() => {
      check().then((u) => { if (u) setUpd(u); }).catch(() => { /* brak sieci - ignoruj */ });
    }, 4000);
    return () => clearTimeout(t);
  }, []);

  if (!upd || hidden) return null;
  return (
    <div className="updbanner">
      <span>
        Dostępna nowa wersja <strong>{upd.version}</strong> (masz {upd.currentVersion}).
        {busy && (pct === null ? " Pobieranie…" : ` Pobieranie… ${pct}%`)}
        {err && <span className="upderr"> Błąd: {err}</span>}
      </span>
      <span className="updbtns">
        <button
          className="btn on"
          disabled={busy}
          onClick={() => {
            setBusy(true); setErr("");
            install(upd, setPct).catch((e) => { setErr(String(e)); setBusy(false); });
          }}
        >Zainstaluj i uruchom ponownie</button>
        <button className="btn" disabled={busy} onClick={() => setHidden(true)}>Później</button>
      </span>
    </div>
  );
}

// Przycisk w oknie „O programie”.
export function UpdateButton() {
  const [state, setState] = useState<"idle" | "checking" | "none" | "found" | "busy" | "err">("idle");
  const [upd, setUpd] = useState<Update | null>(null);
  const [pct, setPct] = useState<number | null>(null);
  const [err, setErr] = useState("");

  async function run() {
    setState("checking"); setErr("");
    try {
      const u = await check();
      if (u) { setUpd(u); setState("found"); } else setState("none");
    } catch (e) { setErr(String(e)); setState("err"); }
  }
  async function go() {
    if (!upd) return;
    setState("busy");
    try { await install(upd, setPct); } catch (e) { setErr(String(e)); setState("err"); }
  }

  if (!isTauri()) return null;
  return (
    <p className="updrow">
      {state === "found" && upd ? (
        <>
          <button className="btn on" onClick={go}>Zainstaluj wersję {upd.version} i uruchom ponownie</button>
          {upd.body && <span className="muted small"> {upd.body.split("\n")[0]}</span>}
        </>
      ) : (
        <button className="btn" onClick={run} disabled={state === "checking" || state === "busy"}>
          {state === "checking" ? "Sprawdzam…" : "Sprawdź aktualizacje"}
        </button>
      )}
      {state === "none" && <span className="about-ok"> Masz najnowszą wersję.</span>}
      {state === "busy" && <span className="muted"> Pobieranie{pct !== null ? ` ${pct}%` : "…"}</span>}
      {state === "err" && <span className="upderr"> Nie udało się sprawdzić aktualizacji: {err}</span>}
    </p>
  );
}
