import { useEffect, useMemo, useState } from "react";

type Tr = { id: number; code: string; name: string; lang: string; has_tokens: number };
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
  privIds: number[];           // przekłady tylko do własnego użytku
  active: number[];            // kolejność = kolejność wyświetlania
  langNames: Record<string, string>;
  onChange: (ids: number[]) => void;
  onClose: () => void;
  onPaczka?: () => void;
  onMaker?: () => void;
  wlasne?: Record<string, string>;
  onRename?: (code: string, nazwa: string | null) => void;
};

type Filtr = "all" | "pl" | "strong" | "moje";
const GRUPY: { id: string; nazwa: string; ok: (t: Tr) => boolean }[] = [
  { id: "pl", nazwa: "Polskie", ok: (t) => t.lang === "pl" },
  { id: "he", nazwa: "Hebrajskie i aramejskie", ok: (t) => t.lang === "he" || t.lang === "arc" },
  { id: "gr", nazwa: "Greckie", ok: (t) => t.lang === "grc" },
  { id: "la", nazwa: "Łacina i inne", ok: (t) => t.lang === "la" || t.lang === "syr" || t.lang === "cop" || t.lang === "cu" },
  { id: "en", nazwa: "Angielskie", ok: (t) => t.lang === "en" },
];

// Okno "Przekłady": dostępne z polami wyboru (po lewej), kolejność wyświetlania i zestawy (po prawej)
export default function PrzekladyMenedzer({ translations, privIds, active, langNames, onChange, onClose, onPaczka, onMaker, wlasne = {}, onRename }: Props) {
  const [edytId, setEdytId] = useState<number | null>(null);
  const [edytVal, setEdytVal] = useState("");
  const [q, setQ] = useState("");
  const [filtr, setFiltr] = useState<Filtr>("all");
  const [draft, setDraft] = useState<number[]>(active);
  const [zestawy, setZestawy] = useState<Zestaw[]>(wczytajZestawy);
  const [zapisuje, setZapisuje] = useState(false);
  const [nazwa, setNazwa] = useState("");
  const [drag, setDrag] = useState<number | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  useEffect(() => zapiszZestawy(zestawy), [zestawy]);

  const byId = (id: number) => translations.find((t) => t.id === id);
  const act = draft.map(byId).filter((t): t is Tr => !!t);
  const isPriv = (t: Tr) => privIds.includes(t.id);

  const sekcje = useMemo(() => {
    const f = q.trim().toLowerCase();
    const pass = (t: Tr) =>
      (!f || t.code.toLowerCase().includes(f) || t.name.toLowerCase().includes(f)) &&
      (filtr === "all" || (filtr === "pl" && t.lang === "pl") || (filtr === "strong" && !!t.has_tokens) || (filtr === "moje" && privIds.includes(t.id)));
    const left = translations.filter(pass);
    const used = new Set<number>();
    const out: { nazwa: string; list: Tr[] }[] = [];
    for (const g of GRUPY) {
      const list = left.filter((t) => g.ok(t));
      list.forEach((t) => used.add(t.id));
      if (list.length) out.push({ nazwa: g.nazwa, list });
    }
    const rest = new Map<string, Tr[]>();
    for (const t of left.filter((t) => !used.has(t.id))) rest.set(t.lang, [...(rest.get(t.lang) ?? []), t]);
    for (const [l, list] of [...rest.entries()].sort((a, b) => (langNames[a[0]] ?? a[0]).localeCompare(langNames[b[0]] ?? b[0], "pl")))
      out.push({ nazwa: (langNames[l] ?? l).replace(/^./, (c) => c.toUpperCase()), list });
    return out;
  }, [translations, q, filtr, privIds, langNames]);

  const toggle = (id: number) =>
    setDraft((d) => (d.includes(id) ? (d.length > 1 ? d.filter((x) => x !== id) : d) : [...d, id]));
  const move = (i: number, dlt: number) => {
    const j = i + dlt;
    if (j < 0 || j >= draft.length) return;
    const a = [...draft];
    [a[i], a[j]] = [a[j], a[i]];
    setDraft(a);
  };
  const dropOn = (to: number) => {
    if (drag == null || drag === to) return;
    const a = [...draft];
    const [x] = a.splice(drag, 1);
    a.splice(to, 0, x);
    setDraft(a);
    setDrag(null);
  };
  const kodyDraft = act.map((t) => t.code);
  const zapisz = () => {
    const n = nazwa.trim();
    if (!n) return;
    setZestawy((z) => [...z.filter((x) => x.nazwa !== n), { nazwa: n, kody: kodyDraft }]);
    setNazwa(""); setZapisuje(false);
  };
  const zastosuj = (z: Zestaw) => {
    const ids = z.kody.map((c) => translations.find((t) => t.code === c)?.id).filter((x): x is number => x != null);
    if (ids.length) setDraft(ids);
  };
  const same = (z: Zestaw) => z.kody.length === kodyDraft.length && z.kody.every((c, i) => c === kodyDraft[i]);
  const apply = () => { onChange(draft); onClose(); };

  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal przmen" role="dialog" aria-modal="true" aria-label="Przekłady">
        <div className="modal-head przhead">
          <strong>Przekłady</strong>
          <button className="btn" onClick={onClose} aria-label="Zamknij">✕</button>
        </div>
        <div className="przmen-body">
          <section>
            <input className="wybor-q" autoFocus placeholder="Szukaj przekładu…" value={q} onChange={(e) => setQ(e.target.value)} />
            <div className="przchips">
              {([["all", "Wszystkie"], ["pl", "Polskie"], ["strong", "Ze Strongiem"], ["moje", "Moje"]] as [Filtr, string][]).map(([k, l]) => (
                <button key={k} className={`przchip ${filtr === k ? "on" : ""}`} onClick={() => setFiltr(k)}>{l}</button>
              ))}
            </div>
            <div className="przlist tall">
              {sekcje.map((g) => (
                <div key={g.nazwa}>
                  <div className="przlang">{g.nazwa}</div>
                  {g.list.map((t) => {
                    const on = draft.includes(t.id);
                    if (edytId === t.id) {
                      const zapisz_ = () => { onRename?.(t.code, edytVal); setEdytId(null); };
                      return (
                        <div key={t.id} className="przrow chk">
                          <input className="wybor-q" autoFocus value={edytVal} placeholder="Własna nazwa (puste = nazwa z paczki)"
                            onChange={(e) => setEdytVal(e.target.value)}
                            onKeyDown={(e) => { if (e.key === "Enter") zapisz_(); else if (e.key === "Escape") { e.stopPropagation(); setEdytId(null); } }} />
                          <button className="btn" onClick={zapisz_}>OK</button>
                          <b className="przcode">{t.code}</b>
                        </div>
                      );
                    }
                    return (
                      <label key={t.id} className="przrow chk">
                        <input type="checkbox" checked={on} onChange={() => toggle(t.id)} />
                        <span className="przname">{t.name}</span>
                        {onRename && (
                          <button className="mini" title={wlasne[t.code] ? "Zmień własną nazwę" : "Nadaj własną nazwę"} aria-label={`Zmień nazwę ${t.code}`}
                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); setEdytId(t.id); setEdytVal(t.name); }}>✎</button>
                        )}
                        {!!t.has_tokens && <em className="przbadge strong">Strong · morf.</em>}
                        {isPriv(t) && <em className="przbadge">prywatny</em>}
                        <b className="przcode">{t.code}</b>
                      </label>
                    );
                  })}
                </div>
              ))}
              {sekcje.length === 0 && <p className="muted small">Nic nie pasuje do filtrów.</p>}
            </div>
          </section>
          <section>
            <h4>Wyświetlane ({act.length}), od góry do dołu pod wersetem</h4>
            <div className="przlist">
              {act.map((t, i) => (
                <div key={t.id} className={`przrow act ${drag === i ? "drag" : ""}`} draggable
                  onDragStart={() => setDrag(i)} onDragOver={(e) => e.preventDefault()} onDrop={() => dropOn(i)} onDragEnd={() => setDrag(null)}>
                  <span className="grip" aria-hidden="true">⠿</span>
                  <em>{i + 1}</em><b>{t.code}</b><span>{t.name}</span>
                  <button className="mini" onClick={() => move(i, -1)} disabled={i === 0} aria-label="W górę">↑</button>
                  <button className="mini" onClick={() => move(i, 1)} disabled={i === act.length - 1} aria-label="W dół">↓</button>
                  <button className="mini" onClick={() => toggle(t.id)} disabled={act.length < 2} aria-label="Usuń">✕</button>
                </div>
              ))}
            </div>
            <p className="muted small">Przeciągnij za ⠿ albo użyj strzałek. Ta kolejność obowiązuje w układzie „Pod sobą”. W kolumnach program bierze pierwsze 3 przekłady.</p>
            <h4>Zestawy</h4>
            <div className="przchips">
              {zestawy.map((z) => (
                <span key={z.nazwa} className={`przchip set ${same(z) ? "on" : ""}`}>
                  <button className="setbtn" onClick={() => zastosuj(z)} title={z.kody.join(" · ")}>{z.nazwa}</button>
                  <button className="setx" onClick={() => setZestawy((x) => x.filter((y) => y.nazwa !== z.nazwa))} aria-label={`Usuń zestaw ${z.nazwa}`}>×</button>
                </span>
              ))}
              {zapisuje ? (
                <span className="przset">
                  <input className="wybor-q" autoFocus placeholder="Nazwa zestawu" value={nazwa} onChange={(e) => setNazwa(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") zapisz(); if (e.key === "Escape") setZapisuje(false); }} />
                  <button className="btn" onClick={zapisz} disabled={!nazwa.trim()}>Zapisz</button>
                </span>
              ) : (
                <button className="przchip dashed" onClick={() => setZapisuje(true)}>+ Zapisz jako zestaw</button>
              )}
            </div>
          </section>
        </div>
        <div className="przfoot">
          <span className="przfootl">
            {onPaczka && <button className="btn" onClick={onPaczka}>＋ Dodaj paczkę…</button>}
            {onMaker && <button className="btn" onClick={onMaker}>Stwórz paczkę z pliku…</button>}
            <span className="muted small">Tekst oryginalny jest na górze tylko wtedy, gdy ustawisz go jako pierwszy.</span></span>
          <span>
            <button className="btn" onClick={onClose}>Anuluj</button>{" "}
            <button className="btn primary" onClick={apply}>Zastosuj</button>
          </span>
        </div>
      </div>
    </div>
  );
}
