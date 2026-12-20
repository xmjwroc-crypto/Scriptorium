import { useEffect, useMemo, useRef, useState } from "react";
import type { Miejsce, NazwyPl, Podklad } from "./miejscaDane";
import { nazwaPokaz, obToBw } from "./miejscaDane";

type Props = {
  slowo: string;
  miejsce: Miejsce;
  alternatywy: Miejsce[];
  podklad: Podklad | null;
  wszystkie: Miejsce[];
  nazwy: NazwyPl;
  onClose: () => void;
  onOpenRef?: (bw: string, ch: number, v: number) => void;
};

const TYPY: Record<string, string> = {
  settlement: "miejscowość", region: "kraina / region", valley: "dolina", mountain: "góra", campsite: "miejsce obozowania",
  river: "rzeka", gate: "brama", hill: "wzgórze", spring: "źródło", "natural area": "obszar naturalny", island: "wyspa",
  structure: "budowla", "body of water": "zbiornik wodny", road: "droga", wadi: "wadi (suchy strumień)", pool: "sadzawka",
  well: "studnia", "mountain range": "pasmo górskie", "people group": "lud",
};

// Polskie etykiety mórz, zatok i krain dla kontekstu mapy: [nazwa, lon, lat, rodzaj, największy w (zakres lon) przy którym się pokazuje]
const ETYKIETY: [string, number, number, "m" | "k", number][] = [
  ["Morze Śródziemne", 25.5, 34.2, "m", 60], ["Morze Czerwone", 37.5, 20.5, "m", 60], ["Zatoka Perska", 51.5, 27.2, "m", 60],
  ["Morze Czarne", 34.5, 43.6, "m", 60], ["Morze Kaspijskie", 51.0, 40.5, "m", 60], ["Morze Egejskie", 25.2, 38.9, "m", 30],
  ["Zatoka Akaba", 34.9, 28.7, "m", 8], ["Zatoka Sueska", 32.8, 28.4, "m", 8], ["Morze Adriatyckie", 16.5, 42.8, "m", 20],
  ["Morze Martwe", 35.45, 31.45, "m", 3], ["Jezioro Genezaret", 35.59, 32.82, "m", 1.2], ["Półwysep Synaj", 33.8, 29.4, "k", 14],
  ["Pustynia Syryjska", 40.5, 32.3, "k", 40], ["Pustynia Arabska", 43.5, 26.5, "k", 60], ["Pustynia Libijska", 25.5, 27.0, "k", 60],
  ["Anatolia", 33.5, 39.0, "k", 60], ["Mezopotamia", 43.5, 34.6, "k", 60], ["Pustynia Negeb", 34.8, 30.7, "k", 4],
];
const metrySzer = (lat: number) => 111.32 * Math.cos((lat * Math.PI) / 180);
const ladny = (km: number) => {
  const p = Math.pow(10, Math.floor(Math.log10(km)));
  const f = km / p;
  return (f >= 5 ? 5 : f >= 2 ? 2 : 1) * p;
};

// rzutowanie Mercatora
const mx = (lon: number) => lon;
const my = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * (180 / Math.PI);

// próg liczby wersetów, od którego miejsce pokazujemy jako kontekst przy danym przybliżeniu (w = szerokość kadru w stopniach)
const progDlaW = (w: number) => (w > 30 ? 40 : w > 14 ? 12 : w > 7 ? 4 : 1); // minimalna liczba wersetów miejsca-kontekstu
const limitDlaW = (w: number) => (w > 30 ? 25 : w > 14 ? 40 : w > 7 ? 55 : w > 3.5 ? 70 : 90);
// początkowe przybliżenie: tak, by w kadrze było kilka innych miejsc dla orientacji
function poczatkowaSzerokosc(m: Miejsce, wszystkie: Miejsce[]): number {
  if (m.t === "region" || m.t === "body of water") return 14;
  for (const w of [3.5, 6, 10, 16, 24]) {
    const h2 = (w * 560) / 800, cy = my(m.y);
    const n = wszystkie.filter((q) => q.i !== m.i && Math.abs(q.x - m.x) < w / 2 && Math.abs(my(q.y) - cy) < h2 / 2 && q.v.length >= progDlaW(w)).length;
    if (n >= 5) return w;
  }
  return 24;
}

export default function Miejsca({ slowo, miejsce, alternatywy, podklad, wszystkie, nazwy, onClose, onOpenRef }: Props) {
  const [akt, setAkt] = useState<Miejsce>(miejsce);
  const [view, setView] = useState<{ cx: number; cy: number; w: number }>(() => ({ cx: miejsce.x, cy: my(miejsce.y), w: poczatkowaSzerokosc(miejsce, wszystkie) }));
  const [pokazInne, setPokazInne] = useState(true);
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const W = 800, H = 560;

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);

  function wycentruj(m: Miejsce, w = poczatkowaSzerokosc(m, wszystkie)) {
    setAkt(m);
    setView({ cx: m.x, cy: my(m.y), w });
  }

  const h = (view.w * H) / W;
  const px = (lon: number) => ((mx(lon) - (view.cx - view.w / 2)) / view.w) * W;
  const py = (lat: number) => ((view.cy + h / 2 - my(lat)) / h) * H;
  const x0 = view.cx - view.w / 2, x1 = view.cx + view.w / 2;
  const widoczny = (r: number[][]) => {
    // szybkie odrzucanie wielokątów poza kadrem (po prostokącie otaczającym)
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const q of r) { if (q[0] < a) a = q[0]; if (q[0] > b) b = q[0]; if (q[1] < c) c = q[1]; if (q[1] > d) d = q[1]; }
    return b >= x0 - 0.5 && a <= x1 + 0.5 && my(d) >= view.cy - h / 2 - 1 && my(c) <= view.cy + h / 2 + 1;
  };
  const path = (rings: number[][][][]) =>
    rings
      .map((poly) => (widoczny(poly[0]) ? poly.map((r) => "M" + r.map((c) => `${px(c[0]).toFixed(1)},${py(c[1]).toFixed(1)}`).join("L") + "Z").join("") : ""))
      .join("");

  const ladDane = podklad ? (view.w > 7 && podklad.landC ? podklad.landC : podklad.land) : null;
  const land = useMemo(() => (ladDane ? path(ladDane) : ""), [ladDane, view]); // eslint-disable-line react-hooks/exhaustive-deps
  const jeziora = useMemo(() => (podklad ? podklad.lakes.map((l) => path(l.p)) : []), [podklad, view]); // eslint-disable-line react-hooks/exhaustive-deps

  function zoom(f: number) {
    setView((v) => ({ ...v, w: Math.min(40, Math.max(0.15, v.w * f)) }));
  }
  function onWheel(e: React.WheelEvent) {
    zoom(e.deltaY > 0 ? 1.2 : 1 / 1.2);
  }
  function onDown(e: React.PointerEvent) {
    drag.current = { x: e.clientX, y: e.clientY };
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  }
  function onMove(e: React.PointerEvent) {
    if (!drag.current || !svgRef.current) return;
    const r = svgRef.current.getBoundingClientRect();
    const dx = ((e.clientX - drag.current.x) / r.width) * view.w;
    const dy = ((e.clientY - drag.current.y) / r.height) * ((view.w * H) / W);
    drag.current = { x: e.clientX, y: e.clientY };
    setView((v) => ({ ...v, cx: v.cx - dx, cy: v.cy + dy }));
  }
  const onUp = () => (drag.current = null);

  // inne miejsca widoczne w kadrze: im większe przybliżenie, tym więcej; nazwy się nie nakładają
  const inne = useMemo(() => {
    if (!pokazInne) return [];
    const prog = progDlaW(view.w);
    const yMin = view.cy - h / 2, yMax = view.cy + h / 2;
    const kand = wszystkie
      .filter((m) => m.i !== akt.i && m.x > x0 && m.x < x1 && my(m.y) > yMin && my(m.y) < yMax && m.v.length >= prog)
      .sort((a, b) => b.v.length - a.v.length);
    const zajete: { a: number; b: number; c: number; d: number }[] = [];
    const wyn: { m: Miejsce; nazwa: string }[] = [];
    const pin = { a: px(akt.x) - 8, b: px(akt.x) + 8 + 9 * nazwaPokaz(akt, nazwy).length, c: py(akt.y) - 24, d: py(akt.y) + 10 };
    zajete.push(pin);
    for (const m of kand) {
      const nazwa = nazwaPokaz(m, nazwy);
      const X = px(m.x), Y = py(m.y);
      const box = { a: X - 4, b: X + 8 + 6.2 * nazwa.length, c: Y - 9, d: Y + 6 };
      if (zajete.some((z) => box.a < z.b && box.b > z.a && box.c < z.d && box.d > z.c)) continue;
      zajete.push(box);
      wyn.push({ m, nazwa });
      if (wyn.length >= limitDlaW(view.w)) break;
    }
    return wyn;
  }, [pokazInne, view, wszystkie, akt, h, nazwy]); // eslint-disable-line react-hooks/exhaustive-deps

  // siatka współrzędnych
  const siatka = useMemo(() => {
    const krok = view.w > 40 ? 10 : view.w > 16 ? 5 : view.w > 7 ? 2 : view.w > 3 ? 1 : view.w > 1.5 ? 0.5 : view.w > 0.7 ? 0.25 : 0.1;
    const lon: number[] = [], lat: number[] = [];
    for (let v = Math.ceil(x0 / krok) * krok; v < x1; v += krok) lon.push(+v.toFixed(3));
    const latMin = (Math.atan(Math.sinh(((view.cy - h / 2) * Math.PI) / 180)) * 180) / Math.PI;
    const latMax = (Math.atan(Math.sinh(((view.cy + h / 2) * Math.PI) / 180)) * 180) / Math.PI;
    for (let v = Math.ceil(latMin / krok) * krok; v < latMax; v += krok) lat.push(+v.toFixed(3));
    return { lon, lat, krok };
  }, [view, h]); // eslint-disable-line react-hooks/exhaustive-deps

  // podziałka
  const latSrodka = (Math.atan(Math.sinh((view.cy * Math.PI) / 180)) * 180) / Math.PI;
  const kmNaPx = (view.w * metrySzer(latSrodka)) / W;
  const kmPod = ladny(kmNaPx * 140);
  const pxPod = kmPod / kmNaPx;

  const refs = akt.v.slice(0, 60);

  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal miejsca" role="dialog" aria-label={`Mapa: ${slowo}`} onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <strong>
            {nazwaPokaz(akt, nazwy)}
          </strong>
          <button className="btn" onClick={onClose}>Zamknij</button>
        </div>
        <div className="miejsca-body">
          <div className="miejsca-map">
            <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} onWheel={onWheel} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp}>
              <rect width={W} height={H} className="m-sea" />
              {siatka.lon.map((v) => (
                <line key={"lo" + v} x1={px(v)} x2={px(v)} y1={0} y2={H} className="m-grid" />
              ))}
              {siatka.lat.map((v) => (
                <line key={"la" + v} y1={py(v)} y2={py(v)} x1={0} x2={W} className="m-grid" />
              ))}
              <path d={land} className="m-shore" />
              <path d={land} className="m-land" fillRule="evenodd" />
              {jeziora.map((d, i) => (
                <path key={i} d={d} className="m-lake" fillRule="evenodd" />
              ))}
              {podklad?.rivers.map((r, i) =>
                (r.r ?? 1) <= 1 || view.w <= 12 ? (
                  <path
                    key={i}
                    className={`m-river r${r.r ?? 1}`}
                    d={r.l.map((l) => "M" + l.map((c) => `${px(c[0]).toFixed(1)},${py(c[1]).toFixed(1)}`).join("L")).join("")}
                  />
                ) : null,
              )}
              {ETYKIETY.filter(([, lon, lat, , maxw]) => view.w <= maxw && lon > x0 && lon < x1 && my(lat) > view.cy - h / 2 && my(lat) < view.cy + h / 2).map(([n, lon, lat, k]) => (
                <text key={n} x={px(lon)} y={py(lat)} className={k === "m" ? "m-etyk-m" : "m-etyk-k"} textAnchor="middle">
                  {n}
                </text>
              ))}
              {view.w <= 12 &&
                podklad?.rivers
                  .filter((r) => (r.r ?? 1) <= (view.w > 5 ? 1 : 3))
                  .map((r) => {
                    let c: number[] | null = null, best = 1e9;
                    for (const l of r.l) for (const q of l) {
                      const dx = q[0] - view.cx, dy = my(q[1]) - view.cy;
                      const d = dx * dx + dy * dy;
                      if (d < best && Math.abs(dx) < view.w * 0.4 && Math.abs(dy) < h * 0.4) { best = d; c = q; }
                    }
                    if (!c) return null;
                    return (
                      <text key={"rl" + r.n} x={px(c[0]) + 6} y={py(c[1])} className="m-etyk-r">
                        {r.n}
                      </text>
                    );
                  })}
              {inne.map(({ m, nazwa }) => (
                <g key={m.i} className={`m-other t-${m.t.replace(/\s+/g, "-")}`} onClick={() => wycentruj(m, view.w)}>
                  {m.t === "region" || m.t === "body of water" || m.t === "natural area" ? null : m.t === "mountain" || m.t === "hill" || m.t === "mountain range" ? (
                    <path d={`M${px(m.x) - 4},${py(m.y) + 3}L${px(m.x)},${py(m.y) - 4}L${px(m.x) + 4},${py(m.y) + 3}Z`} className="m-gora" />
                  ) : (
                    <circle cx={px(m.x)} cy={py(m.y)} r={3} />
                  )}
                  <text x={px(m.x) + 6} y={py(m.y) + 3}>{nazwa}</text>
                </g>
              ))}
              <g className="m-pin">
                <circle cx={px(akt.x)} cy={py(akt.y)} r={16} className="m-halo" />
                <circle cx={px(akt.x)} cy={py(akt.y)} r={6} />
                <text x={px(akt.x) + 12} y={py(akt.y) - 12}>{nazwaPokaz(akt, nazwy)}</text>
              </g>
              <g className="m-podz" transform={`translate(${W - pxPod - 16},${H - 34})`}>
                <rect x={-6} y={-14} width={pxPod + 12} height={32} rx={4} />
                <path d={`M0,4v-5H${pxPod}v5M${pxPod / 2},4v-3`} />
                <text x={0} y={-3}>0</text>
                <text x={pxPod} y={-3} textAnchor="end">{kmPod} km</text>
              </g>
            </svg>
            <div className="miejsca-ctl">
              <button className="btn" onClick={() => zoom(1 / 1.5)} title="Przybliż">+</button>
              <button className="btn" onClick={() => zoom(1.5)} title="Oddal">−</button>
              <button className="btn" onClick={() => wycentruj(akt)} title="Wróć do miejsca">◎</button>
              <label className="small"><input type="checkbox" checked={pokazInne} onChange={(e) => setPokazInne(e.target.checked)} /> inne miejsca</label>
            </div>
            <div className="miejsca-attr">Dane miejsc: OpenBible.info (CC BY 4.0) · ląd: Natural Earth · jeziora: © współtwórcy OpenStreetMap (ODbL)</div>
          </div>
          <div className="miejsca-side">
            <p>
              <strong>{nazwaPokaz(akt, nazwy)}</strong>
              <br />
              <span className="muted small">
                {TYPY[akt.t] ?? akt.t} · {akt.y.toFixed(3)}°N, {akt.x.toFixed(3)}°E
              </span>
            </p>
            {akt.u === 1 && <p className="muted small">Położenie tego miejsca nie jest pewne – pokazano najbardziej prawdopodobną identyfikację.</p>}
            {alternatywy.length > 0 && (
              <>
                <h4>Inne miejsca o tej nazwie</h4>
                {[miejsce, ...alternatywy].map((m) => (
                  <button key={m.i} className={`btn small ${m.i === akt.i ? "on" : ""}`} onClick={() => wycentruj(m)}>
                    {nazwaPokaz(m, nazwy)} ({m.v.length})
                  </button>
                ))}
              </>
            )}
            <h4>Występuje w ({akt.v.length})</h4>
            <div className="miejsca-refs">
              {refs.map((r) => {
                const [b, c, v] = r.split(".");
                const bw = obToBw(b);
                return (
                  <a
                    key={r}
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      if (bw && onOpenRef) onOpenRef(bw, Number(c), Number(v));
                    }}
                  >
                    {bw ? `${bw} ${c},${v}` : r}
                  </a>
                );
              })}
              {akt.v.length > refs.length && <span className="muted small"> … i {akt.v.length - refs.length} więcej</span>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
