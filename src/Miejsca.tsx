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

// rzutowanie Mercatora
const mx = (lon: number) => lon;
const my = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * (180 / Math.PI);

export default function Miejsca({ slowo, miejsce, alternatywy, podklad, wszystkie, nazwy, onClose, onOpenRef }: Props) {
  const [akt, setAkt] = useState<Miejsce>(miejsce);
  const [view, setView] = useState<{ cx: number; cy: number; w: number }>({ cx: miejsce.x, cy: my(miejsce.y), w: 3.5 });
  const [pokazInne, setPokazInne] = useState(true);
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const W = 800, H = 560;

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);

  function wycentruj(m: Miejsce, w = 3.5) {
    setAkt(m);
    setView({ cx: m.x, cy: my(m.y), w });
  }

  const h = (view.w * H) / W;
  const px = (lon: number) => ((mx(lon) - (view.cx - view.w / 2)) / view.w) * W;
  const py = (lat: number) => ((view.cy + h / 2 - my(lat)) / h) * H;
  const path = (rings: number[][][][]) =>
    rings.map((poly) => poly.map((r) => "M" + r.map((c) => `${px(c[0]).toFixed(1)},${py(c[1]).toFixed(1)}`).join("L") + "Z").join("")).join("");

  const land = useMemo(() => (podklad ? path(podklad.land) : ""), [podklad, view]); // eslint-disable-line react-hooks/exhaustive-deps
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

  // inne miejsca widoczne w kadrze (tylko przy przybliżeniu, aby nie zaśmiecać)
  const inne = useMemo(() => {
    if (!pokazInne || view.w > 8) return [];
    const x0 = view.cx - view.w / 2, x1 = view.cx + view.w / 2;
    return wszystkie
      .filter((m) => m.i !== akt.i && m.x > x0 && m.x < x1 && my(m.y) > view.cy - h / 2 && my(m.y) < view.cy + h / 2 && m.v.length >= (view.w > 2.5 ? 25 : view.w > 1 ? 8 : 2))
      .slice(0, 60);
  }, [pokazInne, view, wszystkie, akt, h]);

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
              <path d={land} className="m-land" />
              {jeziora.map((d, i) => (
                <path key={i} d={d} className="m-sea" />
              ))}
              {podklad?.rivers.map((r, i) => (
                <path key={i} className="m-river" d={r.l.map((l) => "M" + l.map((c) => `${px(c[0]).toFixed(1)},${py(c[1]).toFixed(1)}`).join("L")).join("")} />
              ))}
              {inne.map((m) => (
                <g key={m.i} className="m-other" onClick={() => wycentruj(m, view.w)}>
                  <circle cx={px(m.x)} cy={py(m.y)} r={3} />
                  <text x={px(m.x) + 5} y={py(m.y) + 3}>{nazwaPokaz(m, nazwy)}</text>
                </g>
              ))}
              <g className="m-pin">
                <circle cx={px(akt.x)} cy={py(akt.y)} r={16} className="m-halo" />
                <circle cx={px(akt.x)} cy={py(akt.y)} r={6} />
                <text x={px(akt.x) + 12} y={py(akt.y) - 12}>{nazwaPokaz(akt, nazwy)}</text>
              </g>
            </svg>
            <div className="miejsca-ctl">
              <button className="btn" onClick={() => zoom(1 / 1.5)} title="Przybliż">+</button>
              <button className="btn" onClick={() => zoom(1.5)} title="Oddal">−</button>
              <button className="btn" onClick={() => wycentruj(akt, 3.5)} title="Wróć do miejsca">◎</button>
              <label className="small"><input type="checkbox" checked={pokazInne} onChange={(e) => setPokazInne(e.target.checked)} /> inne miejsca</label>
            </div>
            <div className="miejsca-attr">Dane miejsc: OpenBible.info (CC BY 4.0) · podkład: Natural Earth</div>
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
