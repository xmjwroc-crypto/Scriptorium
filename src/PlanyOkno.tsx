import { useEffect, useMemo, useState } from "react";
import { PLANY, listaRozdzialow, podzielNaDni, wczytajPlany, zapiszPlany, wczytajWlasne, zapiszWlasne, type KsiegaInfo, type Ref, type Postep, type PlanWlasny } from "./plany";

type Props = {
  books: KsiegaInfo[];
  rozdzialy: Record<number, number>;
  onGo: (r: Ref) => void;
  onClose: () => void;
};

const dzis = () => new Date().toISOString().slice(0, 10);

function zakresy(d: Ref[], nazwa: (id: number) => string): { tekst: string; pierwszy: Ref }[] {
  const out: { tekst: string; pierwszy: Ref }[] = [];
  let i = 0;
  while (i < d.length) {
    let j = i;
    while (j + 1 < d.length && d[j + 1].bookId === d[i].bookId && d[j + 1].chapter === d[j].chapter + 1) j++;
    out.push({ tekst: `${nazwa(d[i].bookId)} ${d[i].chapter}${j > i ? "–" + d[j].chapter : ""}`, pierwszy: d[i] });
    i = j + 1;
  }
  return out;
}

export default function PlanyOkno({ books, rozdzialy, onGo, onClose }: Props) {
  const [planId, setPlanId] = useState(PLANY[0].id);
  const [wsz, setWsz] = useState(wczytajPlany);
  const [wlasne, setWlasne] = useState<PlanWlasny[]>(wczytajWlasne);
  const [nowy, setNowy] = useState(false);
  const [nNazwa, setNNazwa] = useState("");
  const [nOd, setNOd] = useState(books[0]?.id ?? 1);
  const [nDo, setNDo] = useState(books[0]?.id ?? 1);
  const [nDni, setNDni] = useState(30);
  useEffect(() => { zapiszPlany(wsz); }, [wsz]);
  useEffect(() => { zapiszWlasne(wlasne); }, [wlasne]);

  const wszystkie = [...PLANY, ...wlasne];
  const plan = wszystkie.find((p) => p.id === planId) ?? PLANY[0];
  const dni = useMemo(() => podzielNaDni(listaRozdzialow(plan.id, books, rozdzialy, wlasne), plan.dni), [plan, books, rozdzialy, wlasne]);
  const nazwaK = (id: number) => books.find((b) => b.id === id)?.short_pl ?? "?";
  function dodajWlasny() {
    const a = books.findIndex((b) => b.id === nOd), b = books.findIndex((x) => x.id === nDo);
    if (a < 0 || b < a || nDni < 1) { alert("Zakres ksiąg jest błędny: księga początkowa musi być przed końcową."); return; }
    const p: PlanWlasny = { id: "wl-" + Date.now(), nazwa: nNazwa.trim() || `${nazwaK(nOd)}${nDo !== nOd ? "–" + nazwaK(nDo) : ""} w ${nDni} dni`,
      opis: `Własny plan: ${nazwaK(nOd)}${nDo !== nOd ? " – " + nazwaK(nDo) : ""}, ${nDni} dni.`, dni: nDni, od: nOd, do: nDo };
    setWlasne((l) => [...l, p]); setPlanId(p.id); setNowy(false); setNNazwa("");
  }
  const nazwa = (id: number) => books.find((b) => b.id === id)?.short_pl ?? "";
  const p: Postep | undefined = wsz[plan.id];
  const ustaw = (n: Postep | null) => setWsz((w) => { const c = { ...w }; if (n) c[plan.id] = n; else delete c[plan.id]; return c; });
  const dzisNr = p ? Math.floor((Date.parse(dzis()) - Date.parse(p.start)) / 86400000) : -1;

  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal ntdlg" role="dialog" aria-modal="true" aria-label="Plany czytania">
        <div className="modal-head">
          <span>Plany czytania</span>
          <button className="btn" onClick={onClose}>Zamknij</button>
        </div>
        <div className="ntbody ntpad">
          <div className="nttools">
            <select value={planId} onChange={(e) => setPlanId(e.target.value)} aria-label="Plan">
              {wszystkie.map((x) => <option key={x.id} value={x.id}>{x.nazwa}</option>)}
            </select>
            {!p
              ? <button className="btn on" onClick={() => ustaw({ start: dzis(), done: [] })}>Rozpocznij plan od dziś</button>
              : <button className="btn" onClick={() => { if (confirm("Zresetować postęp tego planu?")) ustaw(null); }}>Resetuj plan</button>}
            <button className="btn" onClick={() => setNowy((v) => !v)}>Własny plan…</button>
            {plan.id.startsWith("wl-") && (
              <button className="btn" onClick={() => { if (confirm(`Usunąć plan „${plan.nazwa}”?`)) { setWlasne((l) => l.filter((x) => x.id !== plan.id)); ustaw(null); setPlanId(PLANY[0].id); } }}>Usuń plan</button>
            )}
          </div>
          {nowy && (
            <div className="nttools plan-nowy">
              <input value={nNazwa} onChange={(e) => setNNazwa(e.target.value)} placeholder="Nazwa planu (opcjonalnie)" aria-label="Nazwa planu" />
              <label>od księgi <select value={nOd} onChange={(e) => setNOd(+e.target.value)}>{books.map((b) => <option key={b.id} value={b.id}>{b.short_pl}</option>)}</select></label>
              <label>do <select value={nDo} onChange={(e) => setNDo(+e.target.value)}>{books.map((b) => <option key={b.id} value={b.id}>{b.short_pl}</option>)}</select></label>
              <label>dni <input type="number" min={1} max={1000} value={nDni} onChange={(e) => setNDni(Math.max(1, +e.target.value || 1))} style={{ width: 70 }} /></label>
              <button className="btn on" onClick={dodajWlasny}>Utwórz plan</button>
            </div>
          )}
          {p && (
            <label className="plan-przyp">
              <input type="checkbox" checked={!!p.przypomnij} onChange={(e) => ustaw({ ...p, przypomnij: e.target.checked })} /> Przypominaj o dzisiejszym czytaniu przy starcie programu
            </label>
          )}
          <p>{plan.opis} {dni.length > 0 ? `Dni: ${dni.length}.` : "Brak rozdziałów w bazie dla tego planu."}</p>
          {p && <p>Postęp: {p.done.length} z {dni.length} dni. Start: {p.start}.</p>}
          {dni.map((d, i) => {
            const zrobione = !!p?.done.includes(i);
            return (
              <div key={i} className={`plan-dzien ${zrobione ? "ok" : ""} ${i === dzisNr ? "dzis" : ""}`}>
                {p && (
                  <input type="checkbox" checked={zrobione} aria-label={`Dzień ${i + 1} przeczytany`}
                    onChange={() => ustaw({ ...p, done: zrobione ? p.done.filter((x) => x !== i) : [...p.done, i] })} />
                )}
                <b>Dzień {i + 1}</b>
                {i === dzisNr && <span className="plan-dzis">dziś</span>}
                {zakresy(d, nazwa).map((z) => (
                  <button key={z.tekst} className="ntgo" onClick={() => { onGo(z.pierwszy); onClose(); }}>{z.tekst}</button>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
