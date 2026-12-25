import { useEffect, useMemo, useState } from "react";
import { PLANY, listaRozdzialow, podzielNaDni, wczytajPlany, zapiszPlany, type KsiegaInfo, type Ref, type Postep } from "./plany";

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
  useEffect(() => { zapiszPlany(wsz); }, [wsz]);

  const plan = PLANY.find((p) => p.id === planId) ?? PLANY[0];
  const dni = useMemo(() => podzielNaDni(listaRozdzialow(plan.id, books, rozdzialy), plan.dni), [plan, books, rozdzialy]);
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
        <div className="ntbody">
          <div className="nttools">
            <select value={planId} onChange={(e) => setPlanId(e.target.value)} aria-label="Plan">
              {PLANY.map((x) => <option key={x.id} value={x.id}>{x.nazwa}</option>)}
            </select>
            {!p
              ? <button className="btn on" onClick={() => ustaw({ start: dzis(), done: [] })}>Rozpocznij plan od dziś</button>
              : <button className="btn" onClick={() => { if (confirm("Zresetować postęp tego planu?")) ustaw(null); }}>Resetuj plan</button>}
          </div>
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
