// Pomoce: kalendarz kołowy. Dwanaście miesięcy (rok religijny od Nisan) na kole; dane z tabeli kalendarza biblijnego.
import { useState } from "react";
import { MIESIACE } from "./KalendarzZydowski";

const KOLORY = ["#6b8e23", "#8fae3a", "#c9a227", "#d9822b", "#c0562a", "#a0522d", "#7a4e9c", "#5a5a6e", "#2e6da4", "#3a86b0", "#2f8f83", "#6b8e23"];

function punkt(cx: number, cy: number, r: number, kat: number) {
  const a = ((kat - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

function sektor(cx: number, cy: number, r1: number, r2: number, a1: number, a2: number) {
  const [x1, y1] = punkt(cx, cy, r2, a1), [x2, y2] = punkt(cx, cy, r2, a2);
  const [x3, y3] = punkt(cx, cy, r1, a2), [x4, y4] = punkt(cx, cy, r1, a1);
  return `M${x1},${y1} A${r2},${r2} 0 0 1 ${x2},${y2} L${x3},${y3} A${r1},${r1} 0 0 0 ${x4},${y4} Z`;
}

export function KalendarzKolowy() {
  const [wyb, setWyb] = useState(0);
  const m = MIESIACE[wyb];
  const CX = 200, CY = 200;
  return (
    <div className="miary">
      <h3>Kalendarz kołowy</h3>
      <p>Kołem biegnie rok religijny od Nisan (wiosna). Kliknij miesiąc, aby zobaczyć jego nazwę, odpowiednik współczesny, porę roku i święta.</p>
      <div className="kk">
        <svg viewBox="0 0 400 400" className="kk-svg" role="img" aria-label="Kalendarz kołowy">
          {MIESIACE.map((x, i) => {
            const a1 = i * 30, a2 = a1 + 30;
            const [tx, ty] = punkt(CX, CY, 150, a1 + 15);
            return (
              <g key={x.rel} onClick={() => setWyb(i)} style={{ cursor: "pointer" }}>
                <path d={sektor(CX, CY, 80, 185, a1, a2)} fill={KOLORY[i]} fillOpacity={i === wyb ? 0.95 : 0.55} stroke="var(--surface)" strokeWidth={i === wyb ? 3 : 1.5} />
                <text x={tx} y={ty} textAnchor="middle" dominantBaseline="middle" fontSize="12" fontWeight="600" fill="var(--text)">
                  {x.nazwa.split(" (")[0]}
                </text>
              </g>
            );
          })}
          <circle cx={CX} cy={CY} r={72} fill="var(--surface)" stroke="var(--line)" />
          <text x={CX} y={CY - 6} textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--text)">{m.nazwa.split(" (")[0]}</text>
          <text x={CX} y={CY + 12} textAnchor="middle" fontSize="11" fill="var(--muted)">{m.wspolczesny}</text>
        </svg>
        <div className="kk-opis">
          <div className="os-tyt">{m.nazwa}</div>
          <p><b>Numer:</b> {m.rel}. w roku religijnym, {m.cyw}. w cywilnym · <b>Dni:</b> {m.dni}</p>
          {m.stary !== "—" && <p><b>Nazwa przedwygnaniowa:</b> {m.stary}</p>}
          <p>{m.uwagi}</p>
        </div>
      </div>
    </div>
  );
}
