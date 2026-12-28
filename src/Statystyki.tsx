import { useMemo, useState } from "react";
import { norm } from "./poprawki";

// Statystyka słownictwa: gdzie i jak często występuje słowo (w przekładzie) albo numer Stronga / lemat (w tekście z rozbiorem).
type Tr = { id: number; code: string; name: string; lang: string; has_tokens: number | boolean };
type Ksiega = { id: number; short_pl: string; ord?: number };
type Props = {
  books: Ksiega[];
  translations: Tr[];
  startTr: number | null;
  zapytaj: <T>(sql: string, args?: unknown[]) => Promise<T[]>;
  onGo: (bookId: number, chapter: number, verse: number) => void;
  onClose: () => void;
};
type Wiersz = { b: number; n: number; ch: number; v: number };

export default function StatystykiOkno({ books, translations, startTr, zapytaj, onGo, onClose }: Props) {
  const [tryb, setTryb] = useState<"slowo" | "strong">("slowo");
  const [q, setQ] = useState("");
  const [prefix, setPrefix] = useState(false);
  const [trId, setTrId] = useState<number | null>(startTr ?? translations[0]?.id ?? null);
  const [busy, setBusy] = useState(false);
  const [blad, setBlad] = useState("");
  const [wyn, setWyn] = useState<{ wiersze: Wiersz[]; razem: number; wersety: number; porownanie: { kod: string; nazwa: string; n: number }[] } | null>(null);

  const dostepne = useMemo(() => translations.filter((t) => tryb === "slowo" || !!t.has_tokens), [translations, tryb]);
  const tr = translations.find((t) => t.id === trId) ?? null;

  async function licz() {
    const s = q.trim();
    if (!s || trId == null || !tr) return;
    setBusy(true); setBlad(""); setWyn(null);
    try {
      if (tryb === "slowo") {
        const w = norm(s).split(" ")[0];
        if (!w) { setBlad("Wpisz jedno słowo."); return; }
        const match = `"${w.replace(/"/g, "")}"${prefix ? "*" : ""}`;
        const r = await zapytaj<{ book_id: number; chapter: number; verse: number; search_text: string }>(
          `SELECT v.book_id, v.chapter, v.verse, v.search_text FROM verses_fts f JOIN verses v ON v.id = f.rowid
           WHERE verses_fts MATCH $1 AND v.translation_id = $2 LIMIT 60000`, [match, trId]);
        const per = new Map<number, Wiersz>();
        let razem = 0;
        for (const x of r) {
          const n = x.search_text.split(" ").filter((t) => (prefix ? t.startsWith(w) : t === w)).length;
          if (!n) continue;
          razem += n;
          const e = per.get(x.book_id);
          if (e) e.n += n; else per.set(x.book_id, { b: x.book_id, n, ch: x.chapter, v: x.verse });
        }
        const por = await zapytaj<{ t: number; n: number }>(
          `SELECT v.translation_id AS t, COUNT(*) AS n FROM verses_fts f JOIN verses v ON v.id = f.rowid
           WHERE verses_fts MATCH $1 GROUP BY v.translation_id`, [match]);
        setWyn({
          wiersze: [...per.values()], razem, wersety: r.length,
          porownanie: translations.map((t) => ({ kod: t.code, nazwa: t.name, n: por.find((p) => p.t === t.id)?.n ?? 0 })).filter((p) => p.n > 0).sort((a, b) => b.n - a.n),
        });
      } else {
        const m = s.match(/^([HhGg]?)(\d+[a-z]?)$/);
        const args: unknown[] = [trId];
        let where = "t.translation_id = $1";
        if (m) {
          args.push((m[1].toUpperCase() || (tr.lang === "he" ? "H" : "G")) + m[2]);
          where += ` AND (t.strong = $2 OR t.strong GLOB $2 || '[a-z]')`;
        } else { args.push(s); where += " AND t.lemma = $2"; }
        const r = await zapytaj<{ book_id: number; n: number; chapter: number; verse: number }>(
          `SELECT t.book_id, COUNT(*) AS n, MIN(t.chapter * 1000 + t.verse) AS k, 0 AS chapter, 0 AS verse
           FROM tokens t WHERE ${where} GROUP BY t.book_id`, args);
        const wiersze = r.map((x: any) => ({ b: x.book_id, n: x.n, ch: Math.floor(x.k / 1000), v: x.k % 1000 }));
        setWyn({ wiersze, razem: wiersze.reduce((a, x) => a + x.n, 0), wersety: 0, porownanie: [] });
      }
    } catch (e) {
      setBlad("Błąd: " + String(e));
    } finally { setBusy(false); }
  }

  const uporz = useMemo(() => {
    if (!wyn) return [];
    const ord = new Map(books.map((b, i) => [b.id, i]));
    return [...wyn.wiersze].sort((a, b) => (ord.get(a.b) ?? 0) - (ord.get(b.b) ?? 0));
  }, [wyn, books]);
  const max = Math.max(1, ...uporz.map((x) => x.n));
  const nazwa = (id: number) => books.find((b) => b.id === id)?.short_pl ?? "?";

  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal ntdlg" role="dialog" aria-modal="true" aria-label="Statystyka słownictwa">
        <div className="modal-head"><span>Statystyka słownictwa</span><button className="btn" onClick={onClose}>Zamknij</button></div>
        <div className="ntbody ntpad">
          <div className="nttools">
            <select value={tryb} onChange={(e) => { setTryb(e.target.value as "slowo" | "strong"); setWyn(null); }} aria-label="Tryb">
              <option value="slowo">Słowo w przekładzie</option>
              <option value="strong">Strong / lemat (tekst z rozbiorem)</option>
            </select>
            <select value={trId ?? ""} onChange={(e) => setTrId(+e.target.value)} aria-label="Przekład">
              {dostepne.map((t) => <option key={t.id} value={t.id}>{t.code}: {t.name}</option>)}
            </select>
          </div>
          <div className="nttools">
            <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && licz()}
              placeholder={tryb === "slowo" ? "np. miłość" : "np. H430, G26 albo lemat"} aria-label="Szukane" style={{ flex: 1 }} />
            {tryb === "slowo" && <label><input type="checkbox" checked={prefix} onChange={(e) => setPrefix(e.target.checked)} /> początek wyrazu</label>}
            <button className="btn on" onClick={licz} disabled={busy}>Policz</button>
          </div>
          {blad && <p className="err">{blad}</p>}
          {busy && <p className="muted">Liczę…</p>}
          {wyn && (
            <>
              <p><b>{wyn.razem}</b> wystąpień{tryb === "slowo" ? <> w <b>{wyn.wersety}</b> wersetach</> : null} ({tr?.code}).</p>
              {uporz.length === 0 && <p className="muted">Brak wystąpień.</p>}
              <div className="stat-wykres">
                {uporz.map((x) => (
                  <button key={x.b} className="stat-slup" title={`${nazwa(x.b)}: ${x.n}. Kliknij, aby przejść do pierwszego wystąpienia`} onClick={() => { onGo(x.b, x.ch, x.v); onClose(); }}>
                    <span className="stat-ks">{nazwa(x.b)}</span>
                    <span className="stat-pasek"><span style={{ width: `${(x.n / max) * 100}%` }} /></span>
                    <span className="stat-n">{x.n}</span>
                  </button>
                ))}
              </div>
              {wyn.porownanie.length > 0 && (
                <>
                  <h3>W którym przekładzie (liczba wersetów z tym słowem)</h3>
                  <div className="stat-por">
                    {wyn.porownanie.map((p) => <div key={p.kod} title={p.nazwa}><b>{p.kod}</b><span>{p.n}</span></div>)}
                  </div>
                </>
              )}
            </>
          )}
          <p className="muted small">Liczone na tekście bez znaków diakrytycznych i wielkości liter; w trybie „Słowo” wyrazy w różnych formach gramatycznych są osobnymi słowami (użyj „początek wyrazu”, aby objąć odmianę).</p>
        </div>
      </div>
    </div>
  );
}
