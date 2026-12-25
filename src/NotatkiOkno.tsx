import { useEffect, useMemo, useRef, useState } from "react";
import { KOLORY, klucz, type Kolor, type Wpis } from "./notatki";

type Ksiega = { id: number; bw: string; short_pl: string; name_pl: string };

/** Małe ikony przy numerze wersetu: zakładka i notatka. */
export function Znaczniki({ w }: { w?: Wpis }) {
  if (!w || (!w.bookmark && !w.note.trim())) return null;
  return (
    <span className="ntmarks">
      {w.bookmark && (
        <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" role="img" aria-label="Zakładka"><path d="M7 3h10v18l-5-4-5 4z" /></svg>
      )}
      {w.note.trim() && (
        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="Notatka"><path d="M4 4h16v12H9l-5 4z" /><path d="M8 9h8M8 12h5" /></svg>
      )}
    </span>
  );
}

/** Okienko przy numerze wersetu: kolor, zakładka, przejście do notatki. */
export function MenuWersetu({ x, y, etykieta, w, onColor, onBookmark, onNote, onClose }: {
  x: number; y: number; etykieta: string; w?: Wpis;
  onColor: (c: Kolor | "") => void; onBookmark: () => void; onNote: () => void; onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const down = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) onClose(); };
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", key); };
  }, [onClose]);
  const left = Math.max(8, Math.min(x, window.innerWidth - 320));
  const top = Math.max(8, Math.min(y, window.innerHeight - 190));
  const maNotatke = !!w?.note.trim();
  return (
    <div className="ntmenu" ref={ref} role="dialog" aria-label={`Opcje wersetu ${etykieta}`} style={{ left, top }}>
      <div className="nthead">{etykieta}: podkreślenie</div>
      <div className="ntcolors">
        {KOLORY.map((k) => (
          <button key={k.id} className={`ntdot ${w?.color === k.id ? "on" : ""}`} style={{ background: k.tlo }}
            aria-label={k.nazwa} aria-pressed={w?.color === k.id} title={k.nazwa} onClick={() => onColor(w?.color === k.id ? "" : k.id)} />
        ))}
        <button className="btn" onClick={() => onColor("")} disabled={!w?.color}>Bez koloru</button>
      </div>
      <div className="ntrow">
        <button className={`btn ${w?.bookmark ? "on" : ""}`} aria-pressed={!!w?.bookmark} onClick={onBookmark}>
          {w?.bookmark ? "Usuń zakładkę" : "Dodaj zakładkę"}
        </button>
        <button className={`btn ${maNotatke ? "on" : ""}`} onClick={onNote}>{maNotatke ? "Edytuj notatkę" : "Dodaj notatkę"}</button>
      </div>
    </div>
  );
}

/** Edytor notatki w panelu po prawej: zapis przy wyjściu z pola (i po krótkiej przerwie w pisaniu). */
export function EdytorNotatki({ etykieta, w, onSave, onClose }: {
  etykieta: string; w?: Wpis; onSave: (tekst: string) => void; onClose: () => void;
}) {
  const [txt, setTxt] = useState(w?.note ?? "");
  const last = useRef(w?.note ?? "");
  const timer = useRef<number | null>(null);
  const zapis = (t: string) => { if (t !== last.current) { last.current = t; onSave(t); } };
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);
  return (
    <section className="nted" aria-label={`Notatka do wersetu ${etykieta}`}>
      <div className="ntedhead"><b>Notatka: {etykieta}</b><button className="btn" onClick={onClose} aria-label="Zamknij notatkę">✕</button></div>
      <textarea className="ntarea" autoFocus value={txt} placeholder="Wpisz własną notatkę do tego wersetu…"
        onChange={(e) => {
          setTxt(e.target.value);
          if (timer.current) window.clearTimeout(timer.current);
          const v = e.target.value;
          timer.current = window.setTimeout(() => zapis(v), 800);
        }}
        onBlur={() => { if (timer.current) window.clearTimeout(timer.current); zapis(txt); }} />
      <p className="muted small">Zapisuje się samo, na tym komputerze (plik notatki.db).</p>
    </section>
  );
}

type Filtr = "all" | "note" | "bm" | "col";

/** Okno ze wszystkimi notatkami, zakładkami i podkreśleniami. */
export function NotatkiDialog({ wpisy, books, msg, onGo, onDelete, onExport, onImport, onClose }: {
  wpisy: Wpis[]; books: Ksiega[]; msg: string;
  onGo: (w: Wpis) => void; onDelete: (w: Wpis) => void; onExport: () => void; onImport: () => void; onClose: () => void;
}) {
  const [q, setQ] = useState("");
  const [filtr, setFiltr] = useState<Filtr>("all");
  const [kol, setKol] = useState<Kolor | "">("");
  const [pewny, setPewny] = useState<string | null>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const liczby = useMemo(() => ({
    all: wpisy.length, note: wpisy.filter((w) => w.note.trim()).length,
    bm: wpisy.filter((w) => w.bookmark).length, col: wpisy.filter((w) => w.color).length,
  }), [wpisy]);
  const grupy = useMemo(() => {
    const f = q.trim().toLowerCase();
    const ok = (w: Wpis) =>
      (filtr === "all" || (filtr === "note" && w.note.trim()) || (filtr === "bm" && w.bookmark) || (filtr === "col" && w.color)) &&
      (!kol || w.color === kol) && (!f || w.note.toLowerCase().includes(f));
    const res: { b: Ksiega; lista: Wpis[] }[] = [];
    for (const b of books) {
      const lista = wpisy.filter((w) => w.bw === b.bw && ok(w)).sort((x, y) => x.chapter - y.chapter || x.verse - y.verse);
      if (lista.length) res.push({ b, lista });
    }
    return res;
  }, [wpisy, books, q, filtr, kol]);
  const tlo = (c: string) => KOLORY.find((k) => k.id === c)?.tlo;
  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal ntdlg" role="dialog" aria-modal="true" aria-label="Notatki i zakładki">
        <div className="modal-head">
          <strong>Notatki i zakładki ({liczby.all})</strong>
          <span>
            <button className="btn" onClick={onImport}>Importuj z pliku…</button>{" "}
            <button className="btn on" onClick={onExport}>Eksportuj do pliku…</button>{" "}
            <button className="btn" onClick={onClose} aria-label="Zamknij">✕</button>
          </span>
        </div>
        <div className="dlgbody ntbody">
          <div className="nttools">
            <input className="wybor-q" placeholder="Szukaj w notatkach…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Szukaj w notatkach" />
            <span className="modebox" role="group" aria-label="Rodzaj">
              {([["all", "Wszystko"], ["note", "Notatki"], ["bm", "Zakładki"], ["col", "Podkreślenia"]] as [Filtr, string][]).map(([id, nazwa]) => (
                <button key={id} className={`modeseg ${filtr === id ? "on" : ""}`} aria-pressed={filtr === id} onClick={() => setFiltr(id)}>
                  {nazwa} <i>{liczby[id]}</i>
                </button>
              ))}
            </span>
            <span className="ntcolors" role="group" aria-label="Kolor">
              {KOLORY.map((k) => (
                <button key={k.id} className={`ntdot sm ${kol === k.id ? "on" : ""}`} style={{ background: k.tlo }} aria-label={k.nazwa} aria-pressed={kol === k.id}
                  title={k.nazwa} onClick={() => setKol(kol === k.id ? "" : k.id)} />
              ))}
            </span>
          </div>
          {msg && <p className="small ntmsg" role="status">{msg}</p>}
          {wpisy.length === 0 && (
            <p className="muted">Nie masz jeszcze notatek. Kliknij numer wersetu w oknie czytania, żeby dodać kolor, zakładkę lub notatkę.</p>
          )}
          {grupy.map(({ b, lista }) => (
            <div key={b.id} className="ntgroup">
              <div className="nttitle">{b.name_pl}</div>
              {lista.map((w) => {
                const k = klucz(w.chapter, w.verse);
                return (
                  <div key={k} className="ntrowitem">
                    <button className="ntgo" onClick={() => onGo(w)} title="Przejdź do wersetu">
                      <b>{b.short_pl} {w.chapter},{w.verse}</b>
                      <span className="ntnote">{w.note.trim() || <i className="muted">bez treści</i>}</span>
                    </button>
                    <span className="ntflags">
                      {w.color && <span className="ntdot sm static" style={{ background: tlo(w.color) }} title="Podkreślenie" />}
                      <Znaczniki w={{ ...w, note: "" }} />
                    </span>
                    <button className="btn" onClick={() => { if (pewny === `${b.bw}${k}`) { onDelete(w); setPewny(null); } else setPewny(`${b.bw}${k}`); }}
                      title="Usuń kolor, zakładkę i notatkę tego wersetu">{pewny === `${b.bw}${k}` ? "Na pewno?" : "Usuń"}</button>
                  </div>
                );
              })}
            </div>
          ))}
          {wpisy.length > 0 && grupy.length === 0 && <p className="muted">Nic nie pasuje do wybranych filtrów.</p>}
        </div>
        <p className="muted small ntfoot">Notatki są zapisane w osobnym pliku notatki.db na tym komputerze. Nie wchodzą do instalatora ani do paczek. Eksport zapisuje je do pliku, który możesz przenieść na inny komputer.</p>
      </div>
    </div>
  );
}
