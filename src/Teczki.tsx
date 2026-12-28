import { useEffect, useState } from "react";

// Teczka kazania / homilii: zbiór miejsc biblijnych z konspektem i notatkami do jednego tematu.
export type MiejsceT = { bookId: number; chapter: number; v1: number; v2: number };
export type Teczka = { id: string; nazwa: string; konspekt: string; miejsca: MiejsceT[]; zmiana: string };
type Ksiega = { id: number; short_pl: string };

const KLUCZ = "biblia.teczki";
export function wczytajTeczki(): Teczka[] {
  try { return JSON.parse(localStorage.getItem(KLUCZ) ?? "[]") as Teczka[]; } catch { return []; }
}
const zapisz = (t: Teczka[]) => { try { localStorage.setItem(KLUCZ, JSON.stringify(t)); } catch { /* */ } };

type Props = {
  books: Ksiega[];
  biezace: { bookId: number; chapter: number; verse: number };
  tekst: (m: MiejsceT) => Promise<string>;
  onGo: (m: MiejsceT) => void;
  onClose: () => void;
};

const opis = (m: MiejsceT, k: Ksiega[]) =>
  `${k.find((b) => b.id === m.bookId)?.short_pl ?? "?"} ${m.chapter},${m.v1}${m.v2 > m.v1 ? "-" + m.v2 : ""}`;

export default function TeczkiOkno({ books, biezace, tekst, onGo, onClose }: Props) {
  const [lista, setLista] = useState<Teczka[]>(wczytajTeczki);
  const [sel, setSel] = useState<string | null>(lista[0]?.id ?? null);
  const [doW, setDoW] = useState(0);
  const [msg, setMsg] = useState("");
  useEffect(() => { zapisz(lista); }, [lista]);

  const t = lista.find((x) => x.id === sel) ?? null;
  const zmien = (p: Partial<Teczka>) => setLista((l) => l.map((x) => (x.id === sel ? { ...x, ...p, zmiana: new Date().toISOString().slice(0, 10) } : x)));
  function nowa() {
    const n: Teczka = { id: String(Date.now()), nazwa: "Nowa teczka", konspekt: "", miejsca: [], zmiana: new Date().toISOString().slice(0, 10) };
    setLista((l) => [n, ...l]); setSel(n.id);
  }
  function dodaj() {
    if (!t) return;
    const v2 = doW > biezace.verse ? doW : biezace.verse;
    zmien({ miejsca: [...t.miejsca, { bookId: biezace.bookId, chapter: biezace.chapter, v1: biezace.verse, v2 }] });
    setDoW(0);
  }
  async function kopiuj() {
    if (!t) return;
    const czesci: string[] = [t.nazwa, ""];
    if (t.konspekt.trim()) czesci.push(t.konspekt.trim(), "");
    for (const m of t.miejsca) czesci.push(`${opis(m, books)}: ${await tekst(m).catch(() => "")}`, "");
    try { await navigator.clipboard.writeText(czesci.join("\n").trim()); setMsg("Skopiowano teczkę do schowka (konspekt i teksty wersetów)."); }
    catch { setMsg("Nie udało się skopiować do schowka."); }
  }

  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal ntdlg" role="dialog" aria-modal="true" aria-label="Teczki kazań">
        <div className="modal-head"><span>Teczki kazań i homilii</span><button className="btn" onClick={onClose}>Zamknij</button></div>
        <div className="ntbody ntpad teczki">
          <div className="nttools">
            <button className="btn on" onClick={nowa}>Nowa teczka</button>
            {lista.length > 0 && (
              <select value={sel ?? ""} onChange={(e) => setSel(e.target.value)} aria-label="Teczka">
                {lista.map((x) => <option key={x.id} value={x.id}>{x.nazwa}</option>)}
              </select>
            )}
            {t && <button className="btn" onClick={() => { if (confirm(`Usunąć teczkę „${t.nazwa}”?`)) { setLista((l) => l.filter((x) => x.id !== t.id)); setSel(null); } }}>Usuń</button>}
          </div>
          {!t && <p className="muted">Teczka zbiera miejsca biblijne i konspekt do jednego kazania lub homilii. Utwórz pierwszą.</p>}
          {t && (
            <>
              <input className="teczka-nazwa" value={t.nazwa} onChange={(e) => zmien({ nazwa: e.target.value })} aria-label="Nazwa teczki" />
              <label className="small muted">Konspekt i notatki</label>
              <textarea className="teczka-konspekt" rows={8} value={t.konspekt} onChange={(e) => zmien({ konspekt: e.target.value })}
                placeholder="Wstęp, myśli przewodnie, zastosowanie…" />
              <div className="nttools">
                <span>Bieżące miejsce: <b>{opis({ ...biezace, v1: biezace.verse, v2: biezace.verse }, books)}</b></span>
                <label>do wersetu <input type="number" min={0} value={doW || ""} onChange={(e) => setDoW(+e.target.value || 0)} style={{ width: 56 }} /></label>
                <button className="btn" onClick={dodaj}>Dodaj do teczki</button>
              </div>
              {t.miejsca.map((m, i) => (
                <div key={i} className="plan-dzien">
                  <button className="ntgo" onClick={() => { onGo(m); onClose(); }}>{opis(m, books)}</button>
                  <button className="mini" aria-label="Usuń miejsce" onClick={() => zmien({ miejsca: t.miejsca.filter((_, j) => j !== i) })}>✕</button>
                </div>
              ))}
              <div className="nttools">
                <button className="btn" onClick={kopiuj}>Kopiuj teczkę (konspekt + wersety)</button>
                {msg && <span className="muted small">{msg}</span>}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
