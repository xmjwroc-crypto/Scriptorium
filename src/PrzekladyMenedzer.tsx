import { useEffect, useMemo, useState } from "react";

type Tr = { id: number; code: string; name: string; lang: string };
export type Zestaw = { nazwa: string; kody: string[] };
const KEY = "biblia.zestawy";

export function wczytajZestawy(): Zestaw[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((z) => z && typeof z.nazwa === "string" && Array.isArray(z.kody)) : [];
  } catch { return []; }
}
function zapiszZestawy(z: Zestaw[]) {
  try { localStorage.setItem(KEY, JSON.stringify(z)); } catch { /* bez pamięci: tylko do zamknięcia */ }
}

type Props = {
  translations: Tr[];          // przekłady biblijne (bez apokryfów)
  active: number[];            // kolejność = kolejność wyświetlania
  langNames: Record<string, string>;
  onChange: (ids: number[]) => void;
  onClose: () => void;
};

// Okno "Przekłady": dostępne (po lewej), aktywne w kolejności (po prawej) i zestawy
export default function PrzekladyMenedzer({ translations, active, langNames, onChange, onClose }: Props) {
  const [q, setQ] = useState("");
  const [zestawy, setZestawy] = useState<Zestaw[]>(wczytajZestawy);
  const [nazwa, setNazwa] = useState("");
  const [drag, setDrag] = useState<number | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  useEffect(() => zapiszZestawy(zestawy), [zestawy]);

  const byId = (id: number) => translations.find((t) => t.id === id);
  const act = active.map(byId).filter((t): t is Tr => !!t);
  const groups = useMemo(() => {
    const f = q.trim().toLowerCase();
    const m = new Map<string, Tr[]>();
    for (const t of translations) {
      if (active.includes(t.id)) continue;
      if (f && !(t.code.toLowerCase().includes(f) || t.name.toLowerCase().includes(f))) continue;
      m.set(t.lang, [...(m.get(t.lang) ?? []), t]);
    }
    return [...m.entries()].sort((a, b) => (langNames[a[0]] ?? a[0]).localeCompare(langNames[b[0]] ?? b[0], "pl"));
  }, [translations, active, q, langNames]);

  const add = (id: number) => onChange([...active, id]);
  const remove = (id: number) => active.length > 1 && onChange(active.filter((x) => x !== id));
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= active.length) return;
    const a = [...active];
    [a[i], a[j]] = [a[j], a[i]];
    onChange(a);
  };
  const dropOn = (to: number) => {
    if (drag == null || drag === to) return;
    const a = [...active];
    const [x] = a.splice(drag, 1);
    a.splice(to, 0, x);
    onChange(a);
    setDrag(null);
  };
  const zapisz = () => {
    const n = nazwa.trim();
    if (!n) return;
    const kody = act.map((t) => t.code);
    setZestawy((z) => [...z.filter((x) => x.nazwa !== n), { nazwa: n, kody }]);
    setNazwa("");
  };
  const zastosuj = (z: Zestaw) => {
    const ids = z.kody.map((c) => translations.find((t) => t.code === c)?.id).filter((x): x is number => x != null);
    if (ids.length) onChange(ids);
  };

  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal przmen" role="dialog" aria-modal="true" aria-label="Przekłady">
        <div className="modal-head">
          <strong>Przekłady</strong>
          <button className="btn" onClick={onClose} aria-label="Zamknij">✕</button>
        </div>
        <div className="przmen-body">
          <section>
            <h4>Dostępne</h4>
            <input className="wybor-q" placeholder="Szukaj przekładu…" value={q} onChange={(e) => setQ(e.target.value)} />
            <div className="przlist">
              {groups.map(([lang, list]) => (
                <div key={lang}>
                  <div className="przlang">{langNames[lang] ?? lang}</div>
                  {list.map((t) => (
                    <button key={t.id} className="przrow" onClick={() => add(t.id)} title="Dodaj do aktywnych">
                      <b>{t.code}</b><span>{t.name}</span><i>＋</i>
                    </button>
                  ))}
                </div>
              ))}
              {groups.length === 0 && <p className="muted small">Brak więcej przekładów.</p>}
            </div>
          </section>
          <section>
            <h4>Aktywne ({act.length}), kolejność wyświetlania</h4>
            <div className="przlist">
              {act.map((t, i) => (
                <div key={t.id} className={`przrow act ${drag === i ? "drag" : ""}`} draggable
                  onDragStart={() => setDrag(i)} onDragOver={(e) => e.preventDefault()} onDrop={() => dropOn(i)} onDragEnd={() => setDrag(null)}>
                  <span className="grip" aria-hidden="true">⠿</span>
                  <em>{i + 1}</em><b>{t.code}</b><span>{t.name}</span>
                  <button className="mini" onClick={() => move(i, -1)} disabled={i === 0} aria-label="W górę">↑</button>
                  <button className="mini" onClick={() => move(i, 1)} disabled={i === act.length - 1} aria-label="W dół">↓</button>
                  <button className="mini" onClick={() => remove(t.id)} disabled={act.length < 2} aria-label="Usuń">✕</button>
                </div>
              ))}
            </div>
            <h4>Zestawy</h4>
            <div className="przset">
              <input className="wybor-q" placeholder="Nazwa zestawu (np. Grecka + polskie)" value={nazwa}
                onChange={(e) => setNazwa(e.target.value)} onKeyDown={(e) => e.key === "Enter" && zapisz()} />
              <button className="btn" onClick={zapisz} disabled={!nazwa.trim()}>Zapisz aktywne jako zestaw</button>
            </div>
            {zestawy.map((z) => (
              <div key={z.nazwa} className="przrow">
                <button className="linkbtn" onClick={() => zastosuj(z)} title="Włącz ten zestaw"><b>{z.nazwa}</b></button>
                <span>{z.kody.join(" · ")}</span>
                <button className="mini" onClick={() => setZestawy((x) => x.filter((y) => y.nazwa !== z.nazwa))} aria-label="Usuń zestaw">✕</button>
              </div>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
}
