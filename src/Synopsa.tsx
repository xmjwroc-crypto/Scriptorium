import { useEffect, useMemo, useState } from "react";
import type Database from "@tauri-apps/plugin-sql";

// Synopsa czterech ewangelii: perykopy ułożone w kolumny Mt | Mk | Łk | J.
// Podział na perykopy: wg S. Snela, „Komparatywna cytata Ewangelii” (Wrocław 2016).
export type Item = [string, number, number, number, number]; // księga (kod BW), rozdz. od, w. od, rozdz. do, w. do (999 = do końca)
export type Peryk = { n: number; t: string; r: Item[]; p: number; s?: string; c?: string };
type Book = { id: number; bw: string; short_pl: string };
type Translation = { id: number; code: string; name: string; lang: string };
type Row = { chapter: number; verse: number; text: string };

const KOL: { bw: string; abbr: string; nazwa: string }[] = [
  { bw: "Mat", abbr: "Mt", nazwa: "Mateusz" },
  { bw: "Mar", abbr: "Mk", nazwa: "Marek" },
  { bw: "Luk", abbr: "Łk", nazwa: "Łukasz" },
  { bw: "Joh", abbr: "J", nazwa: "Jan" },
];
const KEY = "biblia.synopsa";

export function fmt(items: Item[]): string {
  return items
    .map(([, c1, v1, c2, v2]) => {
      if (v2 === 999) return c1 === c2 ? `${c1}` : `${c1}-${c2}`;
      if (c1 === c2) return v1 === v2 ? `${c1},${v1}` : `${c1},${v1}-${v2}`;
      return `${c1},${v1}-${c2},${v2}`;
    })
    .join("; ");
}
export const zawiera = (p: Peryk, bw: string, ch: number, v: number) =>
  p.r.some(([b, c1, v1, c2, v2]) => b === bw && (ch > c1 || (ch === c1 && v >= v1)) && (ch < c2 || (ch === c2 && v <= v2)));

type Props = {
  db: Database | null;
  books: Book[];
  translations: Translation[]; // przekłady biblijne (bez apokryfów)
  primaryId: number | null;
  start: { bw?: string; ch: number; v: number };
  onOpenVerse: (bw: string, ch: number, v: number) => void;
  onClose: () => void;
};

export default function Synopsa({ db, books, translations, primaryId, start, onOpenVerse, onClose }: Props) {
  const [lista, setLista] = useState<Peryk[]>([]);
  const [idx, setIdx] = useState(0);
  const [filtr, setFiltr] = useState("");
  const [trId, setTrId] = useState<number | null>(primaryId);
  const [tylkoObecne, setTylkoObecne] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY) ?? "{}").tylko === true; } catch { return false; }
  });
  const [dane, setDane] = useState<Record<string, Row[]>>({});
  const [inne, setInne] = useState<{ etykieta: string; rows: Row[]; bw: string }[]>([]);
  const [blad, setBlad] = useState("");

  const tr = translations.find((t) => t.id === trId) ?? translations[0];

  useEffect(() => {
    fetch("/synopsa/synopsa.json")
      .then((r) => r.json() as Promise<Peryk[]>)
      .then((l) => {
        setLista(l);
        let i = -1;
        if (start.bw) i = l.findIndex((p) => zawiera(p, start.bw!, start.ch, start.v));
        if (i < 0) { try { i = Number(JSON.parse(localStorage.getItem(KEY) ?? "{}").idx ?? 0); } catch { i = 0; } }
        setIdx(Math.min(Math.max(i, 0), l.length - 1));
      })
      .catch(() => setBlad("Nie udało się wczytać danych synopsy."));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify({ idx, tylko: tylkoObecne })); } catch { /* ignoruj */ }
  }, [idx, tylkoObecne]);

  const p = lista[idx];

  useEffect(() => {
    if (!p || !db || !tr) return;
    let anul = false;
    (async () => {
      const wynik: Record<string, Row[]> = {};
      const reszta: { etykieta: string; rows: Row[]; bw: string }[] = [];
      const grupy = new Map<string, Item[]>();
      for (const it of p.r) grupy.set(it[0], [...(grupy.get(it[0]) ?? []), it]);
      for (const [bw, items] of grupy) {
        const b = books.find((x) => x.bw === bw);
        if (!b) continue;
        const rows: Row[] = [];
        for (const [, c1, v1, c2, v2] of items) {
          const r = await db.select<Row[]>(
            `SELECT chapter, verse, text FROM verses WHERE book_id = $1 AND translation_id = $2
             AND (chapter > $3 OR (chapter = $3 AND verse >= $4)) AND (chapter < $5 OR (chapter = $5 AND verse <= $6))
             ORDER BY chapter, verse`,
            [b.id, tr.id, c1, v1, c2, v2],
          );
          for (const x of r) if (!rows.some((y) => y.chapter === x.chapter && y.verse === x.verse)) rows.push(x);
        }
        if (KOL.some((k) => k.bw === bw)) wynik[bw] = rows;
        else reszta.push({ etykieta: `${b.short_pl} ${fmt(items)}`, rows, bw });
      }
      if (!anul) { setDane(wynik); setInne(reszta); }
    })().catch((e) => !anul && setBlad(String(e)));
    return () => { anul = true; };
  }, [p, db, tr, books]);

  const widoczne = useMemo(() => {
    if (!p) return KOL;
    return tylkoObecne ? KOL.filter((k) => p.r.some((r) => r[0] === k.bw)) : KOL;
  }, [p, tylkoObecne]);

  const podpowiedzi = useMemo(() => {
    const f = filtr.trim().toLowerCase();
    if (!f) return lista.map((x, i) => ({ x, i }));
    return lista
      .map((x, i) => ({ x, i }))
      .filter(({ x }) => `ce${x.n} ${x.t} ${x.r.map((r) => KOL.find((k) => k.bw === r[0])?.abbr + " " + fmt([r])).join(" ")}`.toLowerCase().includes(f));
  }, [lista, filtr]);

  function przejdz(d: number) {
    setIdx((i) => Math.min(Math.max(i + d, 0), Math.max(lista.length - 1, 0)));
  }

  if (blad && !p) return <section className="panel syn"><p className="error pad">{blad}</p></section>;

  return (
    <section className="panel syn">
      <h2 className="phead synhead">
        <span>Synopsa czterech ewangelii</span>
        <span className="syncontrols">
          <button className="iconbtn" onClick={() => przejdz(-1)} disabled={idx <= 0} title="Poprzednia perykopa" aria-label="Poprzednia perykopa">‹</button>
          <button className="iconbtn" onClick={() => przejdz(1)} disabled={idx >= lista.length - 1} title="Następna perykopa" aria-label="Następna perykopa">›</button>
          <button className="btn" onClick={onClose}>Zamknij synopsę</button>
        </span>
      </h2>
      <div className="synbar">
        <input className="synfilter" placeholder="Szukaj perykopy: tytuł, np. „setnik” lub odnośnik „Łk 7”" value={filtr} onChange={(e) => setFiltr(e.target.value)} />
        <select
          className="btn synpick"
          value={idx}
          onChange={(e) => setIdx(Number(e.target.value))}
          aria-label="Perykopa"
        >
          {podpowiedzi.some(({ i }) => i === idx) ? null : <option value={idx}>{p ? `CE${p.n}. ${p.t}` : "…"}</option>}
          {podpowiedzi.map(({ x, i }) => (
            <option key={x.n} value={i}>CE{x.n}. {x.t}</option>
          ))}
        </select>
        <select className="btn" value={tr?.id} onChange={(e) => setTrId(Number(e.target.value))} aria-label="Przekład">
          {translations.map((t) => <option key={t.id} value={t.id}>{t.code} · {t.name}</option>)}
        </select>
        <label className="small"><input type="checkbox" checked={tylkoObecne} onChange={(e) => setTylkoObecne(e.target.checked)} /> tylko kolumny z tekstem</label>
      </div>
      {p && (
        <div className="syntitle">
          <strong>CE{p.n}. {p.t}</strong>
          <span className="muted small"> · {p.s ?? ""}</span>
        </div>
      )}
      <div className="panel-body synbody">
        {!tr && <p className="muted pad">Włącz przynajmniej jeden przekład biblijny.</p>}
        {p && tr && (
          <div className="syngrid" style={{ gridTemplateColumns: `repeat(${widoczne.length}, minmax(0, 1fr))` }}>
            {widoczne.map((k) => {
              const items = p.r.filter((r) => r[0] === k.bw);
              const rows = dane[k.bw] ?? [];
              return (
                <div className="syncol" key={k.bw}>
                  <div className="synchead">
                    <strong>{k.nazwa}</strong>
                    <div className="muted small">{items.length ? `${k.abbr} ${fmt(items)}` : "—"}</div>
                  </div>
                  <p dir={tr.lang === "he" ? "rtl" : "ltr"} className={`chapter txt-${tr.lang} syntext`}>
                    {rows.map((r, i) => (
                      <span key={`${r.chapter}-${r.verse}`}>
                        {(i === 0 || rows[i - 1].chapter !== r.chapter) && items.length > 0 && rows.some((x) => x.chapter !== rows[0].chapter) && <span className="synch">{r.chapter}</span>}
                        <sup className="vnum synv" onClick={() => onOpenVerse(k.bw, r.chapter, r.verse)} title="Otwórz w oknie głównym">{r.verse}</sup>
                        <span className={`txt txt-${tr.lang}`}>{r.text}</span>{" "}
                      </span>
                    ))}
                    {items.length > 0 && rows.length === 0 && <span className="muted small">Brak tekstu w tym przekładzie.</span>}
                  </p>
                </div>
              );
            })}
          </div>
        )}
        {inne.map((o) => (
          <div className="syninne" key={o.etykieta}>
            <div className="muted small">Fragment dodatkowy: {o.etykieta}</div>
            <p dir={tr?.lang === "he" ? "rtl" : "ltr"} className={`chapter txt-${tr?.lang} syntext`}>
              {o.rows.map((r) => (
                <span key={`${r.chapter}-${r.verse}`}>
                  <sup className="vnum synv" onClick={() => onOpenVerse(o.bw, r.chapter, r.verse)}>{r.verse}</sup>
                  <span className={`txt txt-${tr?.lang}`}>{r.text}</span>{" "}
                </span>
              ))}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
