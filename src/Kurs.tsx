import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/* ===== Typy danych kursu (pliki JSON w public/kurs/<id>/) ===== */
export type Blok =
  | { t: "nagl"; x: string }
  | { t: "p"; x: string; s?: number }
  | { t: "lista"; x: string[]; s?: number }
  | { t: "uwaga"; x: string; s?: number }   // „Rem.” z podręcznika
  | { t: "przyp"; x: string; s?: number }   // przypis z podręcznika
  | { t: "red"; x: string }                 // dodane przez redakcję - NIE z podręcznika
  | { t: "skan"; x: string; s: number }     // fragment zostawiony w skanie
  | { t: "tab"; kol: string[]; w: string[][]; opis?: string; s?: number };

export type Pyt =
  | { typ: "wybor"; pyt: string; opcje: string[]; ok: number; wyj?: string }
  | { typ: "wpisz"; pyt: string; odp: string[]; wyj?: string }
  | { typ: "para"; pyt: string; pary: [string, string][] };

export type Lekcja = {
  id: string; par: string; tytul: string; zrodlo: string;
  strony: number[]; status?: string;
  bloki: Blok[]; cwiczenia: Pyt[]; karty?: [string, string][];
  cwPodrecznik?: string;
};

type Indeks = {
  id: string; tytul: string; podtytul: string; zrodlo: string; licencja: string;
  etykiety: Record<string, number>;
  moduly: { id: string; tytul: string; lekcje: { id: string; par: string; tytul: string }[] }[];
};

type Postep = Record<string, { czyt?: boolean; ok?: number; z?: number }>;

/* ===== Drobne narzędzia ===== */
const base = (kurs: string) => `/kurs/${kurs}`;
const pad3 = (n: number) => String(n).padStart(3, "0");

function useLS(key: string): [Postep, (p: Postep) => void] {
  const [v, setV] = useState<Postep>(() => {
    try { return JSON.parse(localStorage.getItem(key) || "{}"); } catch { return {}; }
  });
  const save = useCallback((p: Postep) => {
    setV(p);
    try { localStorage.setItem(key, JSON.stringify(p)); } catch { /* ignoruj */ }
  }, [key]);
  return [v, save];
}

function shuffle<T>(a: T[]): T[] {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/ς/g, "σ").replace(/[^a-z0-9ʼ'ʾʿ֐-׿Ͱ-Ͽ]+/g, "");

/* Prosty, bezpieczny znacznik: <h>hebrajski</h> <g>grecki</g> <i>kursywa</i> <b>pogrubienie</b> */
function Rich({ x }: { x: string }) {
  const parts = x.split(/(<h>[\s\S]*?<\/h>|<g>[\s\S]*?<\/g>|<i>[\s\S]*?<\/i>|<b>[\s\S]*?<\/b>)/);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("<h>")) return <span key={i} className="kurs-he" lang="he" dir="rtl">{p.slice(3, -4)}</span>;
        if (p.startsWith("<g>")) return <span key={i} className="kurs-gr" lang="grc">{p.slice(3, -4)}</span>;
        if (p.startsWith("<i>")) return <i key={i}>{p.slice(3, -4)}</i>;
        if (p.startsWith("<b>")) return <b key={i}>{p.slice(3, -4)}</b>;
        return <span key={i}>{p}</span>;
      })}
    </>
  );
}

/* ===== Ćwiczenia ===== */
type Wynik = boolean | null;

function Wybor({ q, onDone }: { q: Extract<Pyt, { typ: "wybor" }>; onDone: (ok: boolean) => void }) {
  const [sel, setSel] = useState<number | null>(null);
  const ord = useMemo(() => shuffle(q.opcje.map((o, i) => ({ o, i }))), [q]);
  function pick(i: number) {
    if (sel !== null) return;
    setSel(i); onDone(i === q.ok);
  }
  return (
    <div className="kq">
      <div className="kq-pyt"><Rich x={q.pyt} /></div>
      <div className="kq-opcje">
        {ord.map(({ o, i }) => (
          <button key={i} className={`kq-opt ${sel === null ? "" : i === q.ok ? "ok" : i === sel ? "bad" : ""}`} onClick={() => pick(i)} disabled={sel !== null}>
            <Rich x={o} />
          </button>
        ))}
      </div>
      {sel !== null && (
        <div className={`kq-wyj ${sel === q.ok ? "ok" : "bad"}`}>
          {sel === q.ok ? "Dobrze." : "Nie tym razem."} {q.wyj && <Rich x={q.wyj} />}
        </div>
      )}
    </div>
  );
}

function Wpisz({ q, onDone }: { q: Extract<Pyt, { typ: "wpisz" }>; onDone: (ok: boolean) => void }) {
  const [val, setVal] = useState("");
  const [res, setRes] = useState<Wynik>(null);
  function check() {
    if (res !== null || !val.trim()) return;
    const ok = q.odp.some((a) => norm(a) === norm(val));
    setRes(ok); onDone(ok);
  }
  return (
    <div className="kq">
      <div className="kq-pyt"><Rich x={q.pyt} /></div>
      <div className="kq-wpisz">
        <input value={val} onChange={(e) => setVal(e.target.value)} disabled={res !== null}
          onKeyDown={(e) => { if (e.key === "Enter") check(); }} placeholder="Wpisz odpowiedź…" spellCheck={false} />
        <button className="btn" onClick={check} disabled={res !== null || !val.trim()}>Sprawdź</button>
      </div>
      {res !== null && (
        <div className={`kq-wyj ${res ? "ok" : "bad"}`}>
          {res ? "Dobrze." : <>Poprawna odpowiedź: <b>{q.odp[0]}</b>.</>} {q.wyj && <Rich x={q.wyj} />}
        </div>
      )}
    </div>
  );
}

function Para({ q, onDone }: { q: Extract<Pyt, { typ: "para" }>; onDone: (ok: boolean) => void }) {
  const left = useMemo(() => q.pary.map((p, i) => ({ t: p[0], i })), [q]);
  const right = useMemo(() => shuffle(q.pary.map((p, i) => ({ t: p[1], i }))), [q]);
  const [selL, setSelL] = useState<number | null>(null);
  const [done, setDone] = useState<Set<number>>(new Set());
  const [bad, setBad] = useState(0);
  const [flash, setFlash] = useState<number | null>(null);
  function pickR(i: number) {
    if (selL === null || done.has(i)) return;
    if (i === selL) {
      const nd = new Set(done); nd.add(i); setDone(nd); setSelL(null);
      if (nd.size === q.pary.length) onDone(bad === 0);
    } else { setBad((b) => b + 1); setFlash(i); setTimeout(() => setFlash(null), 400); }
  }
  return (
    <div className="kq">
      <div className="kq-pyt"><Rich x={q.pyt} /></div>
      <div className="kq-para">
        <div>
          {left.map((l) => (
            <button key={l.i} className={`kq-opt ${done.has(l.i) ? "ok" : selL === l.i ? "sel" : ""}`} disabled={done.has(l.i)} onClick={() => setSelL(l.i)}><Rich x={l.t} /></button>
          ))}
        </div>
        <div>
          {right.map((r) => (
            <button key={r.i} className={`kq-opt ${done.has(r.i) ? "ok" : flash === r.i ? "bad" : ""}`} disabled={done.has(r.i)} onClick={() => pickR(r.i)}><Rich x={r.t} /></button>
          ))}
        </div>
      </div>
      {done.size === q.pary.length && <div className={`kq-wyj ${bad === 0 ? "ok" : "bad"}`}>{bad === 0 ? "Wszystko dobrze od razu." : `Dopasowano wszystko, pomyłek: ${bad}.`}</div>}
    </div>
  );
}

function Fiszki({ karty }: { karty: [string, string][] }) {
  const [deck, setDeck] = useState(() => shuffle(karty));
  const [i, setI] = useState(0);
  const [back, setBack] = useState(false);
  if (!deck.length) return null;
  const c = deck[i % deck.length];
  return (
    <div className="kfisz">
      <button className="kfisz-card" onClick={() => setBack(!back)} title="Kliknij, aby odwrócić">
        <Rich x={back ? c[1] : c[0]} />
      </button>
      <div className="kfisz-bar">
        <span className="muted small">{(i % deck.length) + 1} / {deck.length}</span>
        <button className="btn" onClick={() => { setBack(false); setI(i + 1); }}>Następna</button>
        <button className="btn" onClick={() => { setDeck(shuffle(karty)); setI(0); setBack(false); }}>Pomieszaj</button>
      </div>
    </div>
  );
}

function Cwiczenia({ l, onScore }: { l: Lekcja; onScore: (ok: number, z: number) => void }) {
  const [run, setRun] = useState(0);
  const [wyn, setWyn] = useState<Record<number, boolean>>({});
  const z = l.cwiczenia.length;
  const ok = Object.values(wyn).filter(Boolean).length;
  const finished = Object.keys(wyn).length === z && z > 0;
  useEffect(() => { if (finished) onScore(ok, z); /* eslint-disable-next-line */ }, [finished]);
  function done(i: number, v: boolean) { setWyn((w) => (i in w ? w : { ...w, [i]: v })); }
  if (!z && !l.karty?.length) return null;
  return (
    <section className="kurs-cw">
      <h3>Ćwiczenia</h3>
      <div className="kurs-red-note">Ćwiczenia poniżej zostały <b>dodane przez redakcję programu</b> — nie pochodzą z podręcznika. Opierają się wyłącznie na materiale tej lekcji.</div>
      {l.cwPodrecznik && <div className="kurs-cwp"><b>Ćwiczenie z podręcznika:</b> <Rich x={l.cwPodrecznik} /></div>}
      {l.karty && l.karty.length > 0 && (<><h4>Fiszki</h4><Fiszki karty={l.karty} /></>)}
      {z > 0 && <h4>Quiz</h4>}
      {l.cwiczenia.map((q, i) => (
        <div key={`${run}-${i}`} className="kq-wrap">
          <div className="kq-num">{i + 1}.</div>
          {q.typ === "wybor" && <Wybor q={q} onDone={(v) => done(i, v)} />}
          {q.typ === "wpisz" && <Wpisz q={q} onDone={(v) => done(i, v)} />}
          {q.typ === "para" && <Para q={q} onDone={(v) => done(i, v)} />}
        </div>
      ))}
      {finished && (
        <div className="kq-summary">
          Wynik: <b>{ok} / {z}</b>
          <button className="btn" onClick={() => { setWyn({}); setRun(run + 1); }}>Powtórz quiz</button>
        </div>
      )}
    </section>
  );
}

/* ===== Treść lekcji ===== */
function BlokView({ b }: { b: Blok }) {
  switch (b.t) {
    case "nagl": return <h3 className="kurs-h"><Rich x={b.x} /></h3>;
    case "p": return <p data-s={b.s}><Rich x={b.x} /></p>;
    case "lista": return <ul data-s={b.s}>{b.x.map((x, i) => <li key={i}><Rich x={x} /></li>)}</ul>;
    case "uwaga": return <div className="kurs-uwaga" data-s={b.s}><span className="kurs-tag">Uwaga</span><Rich x={b.x} /></div>;
    case "przyp": return <div className="kurs-przyp" data-s={b.s}><span className="kurs-tag">Przypis</span><Rich x={b.x} /></div>;
    case "red": return <div className="kurs-red" data-s={undefined}><span className="kurs-tag">Dodane przez redakcję — nie z podręcznika</span><Rich x={b.x} /></div>;
    case "skan": return <div className="kurs-skan" data-s={b.s}><span className="kurs-tag">Zob. skan</span><Rich x={b.x} /></div>;
    case "tab": return (
      <div className="kurs-tab-wrap" data-s={b.s}>
        {b.opis && <div className="kurs-tab-opis"><Rich x={b.opis} /></div>}
        <table className="kurs-tab">
          <thead><tr>{b.kol.map((k, i) => <th key={i}><Rich x={k} /></th>)}</tr></thead>
          <tbody>{b.w.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}><Rich x={c} /></td>)}</tr>)}</tbody>
        </table>
      </div>
    );
  }
}

/* ===== Główny komponent ===== */
export default function Kurs({ id }: { id: string }) {
  const [idx, setIdx] = useState<Indeks | null>(null);
  const [err, setErr] = useState("");
  const [lid, setLid] = useState<string | null>(null);   // null = strona tytułowa
  const [lek, setLek] = useState<Lekcja | null>(null);
  const [skan, setSkan] = useState(false);
  const [page, setPage] = useState<number | null>(null);
  const [postep, setPostep] = useLS(`scriptorium.kurs.${id}`);
  const col = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`${base(id)}/kurs.json`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then(setIdx).catch((e) => setErr(`Nie można wczytać kursu (${e}).`));
  }, [id]);

  useEffect(() => {
    if (!lid) { setLek(null); return; }
    setLek(null); setPage(null);
    fetch(`${base(id)}/lekcje/${lid}.json`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then((l: Lekcja) => { setLek(l); setPage(l.strony[0] ?? null); col.current?.scrollTo(0, 0); })
      .catch((e) => setErr(`Nie można wczytać lekcji (${e}).`));
  }, [id, lid]);

  const flat = useMemo(() => (idx ? idx.moduly.flatMap((m) => m.lekcje) : []), [idx]);
  const pos = flat.findIndex((l) => l.id === lid);

  // strona skanu podąża za przewijanym tekstem
  useEffect(() => {
    const root = col.current;
    if (!root || !lek || !skan) return;
    const els = Array.from(root.querySelectorAll<HTMLElement>("[data-s]")).filter((e) => e.dataset.s);
    if (!els.length) return;
    const io = new IntersectionObserver((ents) => {
      const vis = ents.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (vis) setPage(Number((vis.target as HTMLElement).dataset.s));
    }, { root, threshold: 0.2 });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [lek, skan]);

  function oznaczCzyt(l: string) {
    if (!postep[l]?.czyt) setPostep({ ...postep, [l]: { ...postep[l], czyt: true } });
  }
  function wynik(l: string, ok: number, z: number) {
    const cur = postep[l] || {};
    if (cur.ok === undefined || ok > cur.ok) setPostep({ ...postep, [l]: { ...cur, czyt: true, ok, z } });
  }

  if (err) return <div className="pomoce-scroll"><p className="kurs-err">{err}</p></div>;
  if (!idx) return <div className="pomoce-scroll muted">Wczytywanie kursu…</div>;

  const label = (p: number) => idx.etykiety[String(p)];
  const doneCount = flat.filter((l) => postep[l.id]?.czyt).length;

  return (
    <div className="kurs">
      <nav className="kurs-toc">
        <button className={`navitem ${lid === null ? "on" : ""}`} onClick={() => setLid(null)}>O kursie</button>
        {idx.moduly.map((m) => (
          <div key={m.id}>
            <div className="pomoce-group">{m.tytul}</div>
            {m.lekcje.map((l) => (
              <button key={l.id} className={`navitem ${lid === l.id ? "on" : ""}`} onClick={() => setLid(l.id)}>
                <span className="kurs-chk">{postep[l.id]?.czyt ? "✓" : "○"}</span> {l.par} {l.tytul}
              </button>
            ))}
          </div>
        ))}
        <div className="muted small kurs-prog">Przerobione: {doneCount} / {flat.length}</div>
      </nav>

      <div className="kurs-main">
        {lid === null ? (
          <div className="kurs-scroll">
            <h2>{idx.tytul}</h2>
            <p className="muted">{idx.podtytul}</p>
            <div className="kurs-rules">
              <p><b>Jak powstał ten kurs.</b> To polskie tłumaczenie podręcznika: {idx.zrodlo}. {idx.licencja}</p>
              <ul>
                <li>Tekst lekcji to tłumaczenie z podręcznika; przy każdej lekcji podano paragraf i strony źródła.</li>
                <li>Przycisk <b>„Skan strony”</b> pokazuje oryginalną stronę obok tłumaczenia. Tabele, paradygmaty i długie przypisy z listami odnośników zostawiono w skanie.</li>
                <li>Fragmenty <b>dodane przez redakcję</b> (uwagi, ćwiczenia, fiszki, quizy) mają osobne oznaczenie i nie pochodzą z podręcznika.</li>
                <li>Gdy tekst budzi wątpliwość, rozstrzyga skan.</li>
              </ul>
            </div>
            {flat.length > 0 && <button className="btn on" onClick={() => setLid(flat[0].id)}>Zacznij od pierwszej lekcji</button>}
          </div>
        ) : !lek ? (
          <div className="kurs-scroll muted">Wczytywanie lekcji…</div>
        ) : (
          <>
            <div className="kurs-bar">
              <div>
                <strong>{lek.par}. {lek.tytul}</strong>
                <div className="muted small">{lek.zrodlo}</div>
              </div>
              <div className="kurs-bar-btns">
                <button className="btn" disabled={pos <= 0} onClick={() => setLid(flat[pos - 1].id)}>← Poprzednia</button>
                <button className={`btn ${skan ? "on" : ""}`} onClick={() => setSkan(!skan)}>Skan strony</button>
                <button className="btn" disabled={pos < 0 || pos >= flat.length - 1} onClick={() => { oznaczCzyt(lek.id); setLid(flat[pos + 1].id); }}>Następna →</button>
              </div>
            </div>
            <div className="kurs-body">
              <div className="kurs-scroll" ref={col}>
                <article className="kurs-art">
                  {lek.bloki.map((b, i) => <BlokView key={i} b={b} />)}
                  <Cwiczenia key={lek.id} l={lek} onScore={(ok, z) => wynik(lek.id, ok, z)} />
                  <div className="kurs-end">
                    <button className={`btn ${postep[lek.id]?.czyt ? "on" : ""}`} onClick={() => oznaczCzyt(lek.id)}>
                      {postep[lek.id]?.czyt ? "✓ Lekcja przerobiona" : "Oznacz jako przerobioną"}
                    </button>
                    {postep[lek.id]?.ok !== undefined && <span className="muted small"> Najlepszy wynik quizu: {postep[lek.id].ok} / {postep[lek.id].z}</span>}
                  </div>
                </article>
              </div>
              {skan && page !== null && (
                <div className="kurs-scan">
                  <div className="kurs-scan-bar">
                    <button className="btn" disabled={page <= lek.strony[0]} onClick={() => setPage(page - 1)}>‹</button>
                    <span>s. {label(page) ?? "?"} <span className="muted small">(plik {page})</span></span>
                    <button className="btn" disabled={page >= lek.strony[lek.strony.length - 1]} onClick={() => setPage(page + 1)}>›</button>
                  </div>
                  <div className="kurs-scan-img">
                    <img src={`${base(id)}/strony/p${pad3(page)}.webp`} alt={`Skan strony ${label(page) ?? page}`} draggable={false} />
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
