import { useEffect, useMemo, useState } from "react";

type Tr = { id: number; code: string; name: string; lang: string };

// Kategorie rozpoznawane z tytułu dzieła (kolejność ma znaczenie: pierwsza pasująca wygrywa).
// Dzieła bez dopasowania trafiają do "Inne".
const KAT: { id: string; nazwa: string; re: RegExp }[] = [
  { id: "deutero", nazwa: "Księgi deuterokanoniczne", re: /tobi|judyt|machabej|mądrości salomona|syrach|barucha? |list jeremiasz|dodatki do (estery|daniela)|zuzann|bel i smok|pieśń trzech/i },
  { id: "nh", nazwa: "Nag Hammadi i pisma gnostyckie", re: /nag hammadi|ewangelia prawdy|ewangelia filipa|marii magdaleny|pistis|apokryf jana|egipcjan|hymn o perle|gnoz|dialog zbawiciela/i },
  { id: "ojc", nazwa: "Ojcowie apostolscy", re: /didache|nauka dwunastu|klemens|ignacy|polikarp|hermas|barnab|diognet|papiasz/i },
  { id: "pst", nazwa: "Pseudepigrafy Starego Testamentu", re: /henoch|jubileusz|testament (dwunastu|abrahama|mojżesza|hioba)|psalmy salomona|ody salomona|ezdrasz|ezdrasza|barucha|adama i ewy|arystea|asenet|izajasz|sybill|mojżesza/i },
  { id: "qum", nazwa: "Qumran i literatura żydowska", re: /qumran|zwoje|damasz|flawiusz|filon|talmud|miszna|targum/i },
  { id: "pnt", nazwa: "Apokryfy Nowego Testamentu", re: /ewangelia|dzieje|apokalipsa|list laodycejczyk|protoewangelia|piłat|nikodem|tomasza|korynt|seneka/i },
];
export function kategoria(name: string): string {
  for (const k of KAT) if (k.re.test(name)) return k.id;
  return "inne";
}
const NAZWY: Record<string, string> = Object.fromEntries([...KAT.map((k) => [k.id, k.nazwa]), ["inne", "Inne"]]);

// Ręczne porządkowanie: własne kategorie, przypisania dzieł i kolejność w kategorii (zapis lokalny)
type Wlasne = { cats: { id: string; nazwa: string }[]; assign: Record<string, string>; order: Record<string, string[]> };
const KEY = "biblia.biblioteka";
function wczytaj(): Wlasne {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return { cats: Array.isArray(v.cats) ? v.cats : [], assign: v.assign && typeof v.assign === "object" ? v.assign : {}, order: v.order && typeof v.order === "object" ? v.order : {} };
  } catch { return { cats: [], assign: {}, order: {} }; }
}

type Props = {
  list: Tr[];
  currentId: number | null;
  langNames: Record<string, string>;
  onOpen: (id: number) => void;
  onExit: () => void;
  onClose: () => void;
};

// Biblioteka: drzewo kategorii po lewej, lista dzieł po prawej, wyszukiwanie i sortowanie
export default function Biblioteka({ list, currentId, langNames, onOpen, onExit, onClose }: Props) {
  const [kat, setKat] = useState<string>("*");
  const [q, setQ] = useState("");
  const [lang, setLang] = useState("*");
  const [sort, setSort] = useState<"az" | "kod" | "reczny">("az");
  const [w, setW] = useState<Wlasne>(wczytaj);
  const [nowa, setNowa] = useState("");
  const [edytuj, setEdytuj] = useState<string | null>(null);
  const [drag, setDrag] = useState<string | null>(null);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(w)); } catch { /* bez pamięci */ } }, [w]);
  const catOf = (t: Tr) => {
    const a = w.assign[t.code];
    return a && (w.cats.some((c) => c.id === a) || a === "inne" || KAT.some((k) => k.id === a)) ? a : kategoria(t.name);
  };
  const catName = (id: string) => w.cats.find((c) => c.id === id)?.nazwa ?? NAZWY[id] ?? id;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const allCats = useMemo(() => [...w.cats.map((c) => c.id), ...KAT.map((k) => k.id), "inne"], [w.cats]);
  const cats = useMemo(() => {
    const m = new Map<string, number>();
    for (const t of list) m.set(catOf(t), (m.get(catOf(t)) ?? 0) + 1);
    // własne kategorie widać zawsze (także puste), wbudowane tylko gdy mają dzieła
    return allCats.filter((id) => m.has(id) || w.cats.some((c) => c.id === id)).map((id) => [id, m.get(id) ?? 0] as const);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [list, w, allCats]);
  const langs = useMemo(() => [...new Set(list.map((t) => t.lang))].sort(), [list]);
  const filtered = !!q.trim() || lang !== "*";

  const shown = useMemo(() => {
    const f = q.trim().toLowerCase();
    const r = list.filter((t) =>
      (kat === "*" || catOf(t) === kat) && (lang === "*" || t.lang === lang) &&
      (!f || t.name.toLowerCase().includes(f) || t.code.toLowerCase().includes(f)));
    const az = (x: Tr, y: Tr) => x.name.localeCompare(y.name, "pl");
    if (sort === "reczny" && kat !== "*") {
      const ord = w.order[kat] ?? [];
      const pos = (t: Tr) => { const i = ord.indexOf(t.code); return i < 0 ? 1e6 : i; };
      return r.sort((x, y) => pos(x) - pos(y) || az(x, y));
    }
    return r.sort((x, y) => (sort === "kod" ? x.code.localeCompare(y.code) : az(x, y)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [list, kat, lang, q, sort, w]);

  const manual = sort === "reczny" && kat !== "*" && !filtered;
  const przenies = (code: string, to: string) => setW((x) => ({ ...x, assign: { ...x.assign, [code]: to } }));
  const zapiszKolejnosc = (codes: string[]) => setW((x) => ({ ...x, order: { ...x.order, [kat]: codes } }));
  const swap = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= shown.length) return;
    const c = shown.map((t) => t.code);
    [c[i], c[j]] = [c[j], c[i]];
    zapiszKolejnosc(c);
  };
  const dropOn = (code: string) => {
    if (!drag || drag === code) return;
    const c = shown.map((t) => t.code).filter((x) => x !== drag);
    c.splice(Math.max(0, c.indexOf(code)), 0, drag);
    zapiszKolejnosc(c);
    setDrag(null);
  };
  const dodajKat = () => {
    const n = nowa.trim();
    if (!n) return;
    const id = "wl-" + Date.now().toString(36);
    setW((x) => ({ ...x, cats: [...x.cats, { id, nazwa: n }] }));
    setNowa(""); setKat(id); setSort("reczny");
  };
  const usunKat = (id: string) => {
    setW((x) => ({
      ...x, cats: x.cats.filter((c) => c.id !== id),
      assign: Object.fromEntries(Object.entries(x.assign).filter(([, v]) => v !== id)),
    }));
    if (kat === id) setKat("*");
  };
  const przesunKat = (id: string, d: number) => setW((x) => {
    const i = x.cats.findIndex((c) => c.id === id), j = i + d;
    if (i < 0 || j < 0 || j >= x.cats.length) return x;
    const c = [...x.cats];
    [c[i], c[j]] = [c[j], c[i]];
    return { ...x, cats: c };
  });

  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal bib" role="dialog" aria-modal="true" aria-label="Biblioteka">
        <div className="modal-head">
          <strong>Biblioteka: apokryfy i pisma pozabiblijne ({list.length})</strong>
          <span>
            {currentId != null && <button className="btn" onClick={() => { onExit(); onClose(); }}>Wróć do tekstu biblijnego</button>}{" "}
            <button className="btn" onClick={onClose} aria-label="Zamknij">✕</button>
          </span>
        </div>
        <div className="bib-body">
          <nav className="bib-tree" aria-label="Kategorie">
            <button className={`bib-cat ${kat === "*" ? "on" : ""}`} onClick={() => setKat("*")}>Wszystkie <i>{list.length}</i></button>
            {cats.map(([id, n]) => {
              const wl = w.cats.find((c) => c.id === id);
              return (
                <div key={id} className="bib-catrow">
                  {edytuj === id && wl ? (
                    <input className="wybor-q" autoFocus defaultValue={wl.nazwa}
                      onBlur={(e) => { const v = e.target.value.trim(); if (v) setW((x) => ({ ...x, cats: x.cats.map((c) => c.id === id ? { ...c, nazwa: v } : c) })); setEdytuj(null); }}
                      onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()} />
                  ) : (
                    <button className={`bib-cat ${kat === id ? "on" : ""}`} onClick={() => { setKat(id); if (wl) setSort("reczny"); }}>{catName(id)} <i>{n}</i></button>
                  )}
                  {wl && edytuj !== id && (
                    <span className="bib-catact">
                      <button className="mini" onClick={() => przesunKat(id, -1)} aria-label="Kategoria wyżej">↑</button>
                      <button className="mini" onClick={() => przesunKat(id, 1)} aria-label="Kategoria niżej">↓</button>
                      <button className="mini" onClick={() => setEdytuj(id)} aria-label="Zmień nazwę">✎</button>
                      <button className="mini" onClick={() => usunKat(id)} aria-label="Usuń kategorię">✕</button>
                    </span>
                  )}
                </div>
              );
            })}
            <div className="bib-new">
              <input className="wybor-q" placeholder="Nowa kategoria…" value={nowa} onChange={(e) => setNowa(e.target.value)} onKeyDown={(e) => e.key === "Enter" && dodajKat()} />
              <button className="btn" onClick={dodajKat} disabled={!nowa.trim()}>＋</button>
            </div>
          </nav>
          <div className="bib-main">
            <div className="bib-tools">
              <input className="wybor-q" autoFocus placeholder="Szukaj dzieła…" value={q} onChange={(e) => setQ(e.target.value)} />
              <select className="btn" value={lang} onChange={(e) => setLang(e.target.value)} aria-label="Język">
                <option value="*">Wszystkie języki</option>
                {langs.map((l) => <option key={l} value={l}>{langNames[l] ?? l}</option>)}
              </select>
              <select className="btn" value={sort} onChange={(e) => setSort(e.target.value as "az" | "kod" | "reczny")} aria-label="Sortowanie">
                <option value="az">A–Z</option>
                <option value="reczny">Ręcznie</option>
                <option value="kod">Kod</option>
              </select>
            </div>
            <div className="bib-list">
              {manual && <p className="muted small">Kolejność ręczna: przeciągaj wiersze albo używaj strzałek.</p>}
              {sort === "reczny" && !manual && <p className="muted small">Wybierz kategorię (bez wyszukiwania i filtra języka), aby ustawiać kolejność.</p>}
              {shown.map((t, i) => (
                <div key={t.id} className={`przrow bibrow ${currentId === t.id ? "cur" : ""} ${drag === t.code ? "drag" : ""}`}
                  draggable={manual} onDragStart={() => setDrag(t.code)} onDragOver={(e) => manual && e.preventDefault()}
                  onDrop={() => dropOn(t.code)} onDragEnd={() => setDrag(null)}>
                  {manual && <span className="grip" aria-hidden="true">⠿</span>}
                  <button className="bibopen" onClick={() => { onOpen(t.id); onClose(); }} title={t.name}>
                    <b>{t.code}</b><span>{t.name}</span>
                  </button>
                  {manual && (
                    <>
                      <button className="mini" onClick={() => swap(i, -1)} disabled={i === 0} aria-label="W górę">↑</button>
                      <button className="mini" onClick={() => swap(i, 1)} disabled={i === shown.length - 1} aria-label="W dół">↓</button>
                    </>
                  )}
                  <select className="bibmove" value={catOf(t)} onChange={(e) => przenies(t.code, e.target.value)} aria-label="Kategoria dzieła" title="Przenieś do kategorii">
                    {allCats.map((id) => <option key={id} value={id}>{catName(id)}</option>)}
                  </select>
                </div>
              ))}
              {shown.length === 0 && <p className="muted small">Nic nie pasuje do filtrów.</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
