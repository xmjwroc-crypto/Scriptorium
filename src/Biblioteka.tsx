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
  const [sort, setSort] = useState<"az" | "kod">("az");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const cats = useMemo(() => {
    const m = new Map<string, number>();
    for (const t of list) m.set(kategoria(t.name), (m.get(kategoria(t.name)) ?? 0) + 1);
    return [...KAT.map((k) => k.id), "inne"].filter((id) => m.has(id)).map((id) => [id, m.get(id)!] as const);
  }, [list]);
  const langs = useMemo(() => [...new Set(list.map((t) => t.lang))].sort(), [list]);

  const shown = useMemo(() => {
    const f = q.trim().toLowerCase();
    const r = list.filter((t) =>
      (kat === "*" || kategoria(t.name) === kat) && (lang === "*" || t.lang === lang) &&
      (!f || t.name.toLowerCase().includes(f) || t.code.toLowerCase().includes(f)));
    return r.sort((a, b) => (sort === "az" ? a.name.localeCompare(b.name, "pl") : a.code.localeCompare(b.code)));
  }, [list, kat, lang, q, sort]);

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
            {cats.map(([id, n]) => (
              <button key={id} className={`bib-cat ${kat === id ? "on" : ""}`} onClick={() => setKat(id)}>{NAZWY[id]} <i>{n}</i></button>
            ))}
          </nav>
          <div className="bib-main">
            <div className="bib-tools">
              <input className="wybor-q" autoFocus placeholder="Szukaj dzieła…" value={q} onChange={(e) => setQ(e.target.value)} />
              <select className="btn" value={lang} onChange={(e) => setLang(e.target.value)} aria-label="Język">
                <option value="*">Wszystkie języki</option>
                {langs.map((l) => <option key={l} value={l}>{langNames[l] ?? l}</option>)}
              </select>
              <select className="btn" value={sort} onChange={(e) => setSort(e.target.value as "az" | "kod")} aria-label="Sortowanie">
                <option value="az">A–Z</option>
                <option value="kod">Kod</option>
              </select>
            </div>
            <div className="bib-list">
              {shown.map((t) => (
                <button key={t.id} className={`przrow ${currentId === t.id ? "cur" : ""}`}
                  onClick={() => { onOpen(t.id); onClose(); }}>
                  <b>{t.code}</b><span>{t.name}</span><i>{langNames[t.lang] ?? t.lang}</i>
                </button>
              ))}
              {shown.length === 0 && <p className="muted small">Nic nie pasuje do filtrów.</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
