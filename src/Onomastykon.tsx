import { useEffect, useMemo, useRef, useState } from "react";
import { prosty, szukajImion, wczytajOnomastykon, type Imie, type Onomastykon as Dane } from "./onomastykonDane";

type Props = {
  poczatkowe?: Imie | null;               // imię do pokazania na starcie (np. po dwukrotnym kliknięciu w tekście)
  onClose: () => void;
  onOpenRef: (bw: string, ch: number, v: number) => void;
};

export default function Onomastykon({ poczatkowe, onClose, onOpenRef }: Props) {
  const [dane, setDane] = useState<Dane | null>(null);
  const [blad, setBlad] = useState(false);
  const [q, setQ] = useState("");
  const [rodzaj, setRodzaj] = useState<"" | "o" | "m">("");
  const [wybrane, setWybrane] = useState<Imie | null>(poczatkowe ?? null);
  const listaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    wczytajOnomastykon().then(setDane).catch(() => setBlad(true));
  }, []);
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  const wyniki = useMemo(() => (dane ? szukajImion(q, dane.lista).filter((h) => !rodzaj || h.t === rodzaj) : []), [dane, q, rodzaj]);
  const litery = useMemo(() => {
    const s = new Set<string>();
    for (const h of wyniki) s.add(prosty(h.pl)[0].toUpperCase());
    return [...s].sort((a, b) => a.localeCompare(b, "pl"));
  }, [wyniki]);
  const posortowane = useMemo(() => (q.trim() ? wyniki : [...wyniki].sort((a, b) => a.pl.localeCompare(b.pl, "pl"))), [wyniki, q]);

  useEffect(() => {
    if (!wybrane && posortowane.length && !poczatkowe) setWybrane(posortowane[0]);
  }, [posortowane, wybrane, poczatkowe]);

  function skocz(l: string) {
    const el = listaRef.current?.querySelector(`[data-lit="${l}"]`) as HTMLElement | null;
    el?.scrollIntoView({ block: "start" });
  }
  function otworz(r: string) {
    const m = r.match(/^(\w+)\.(\d+)\.(\d+)$/);
    if (m) onOpenRef(m[1], Number(m[2]), Number(m[3]));
  }

  let poprzedniaLitera = "";
  return (
    <div className="modal-back" onClick={onClose} role="presentation">
      <div className="modal onom" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Onomastykon">
        <div className="modal-head">
          <strong>Onomastykon: imiona i nazwy biblijne</strong>
          <button className="btn" onClick={onClose}>Zamknij</button>
        </div>
        {blad && <p className="muted" style={{ padding: 16 }}>Nie udało się wczytać danych onomastykonu.</p>}
        {!blad && (
          <div className="onom-body">
            <div className="onom-left">
              <input
                className="onom-szukaj"
                type="search"
                placeholder="Szukaj imienia lub nazwy…"
                value={q}
                autoFocus={!poczatkowe}
                onChange={(e) => setQ(e.target.value)}
              />
              <div className="onom-rodzaj">
                {([["", "Wszystkie"], ["o", "Osoby"], ["m", "Miejsca"]] as const).map(([k, n]) => (
                  <button key={k} className={rodzaj === k ? "on" : ""} onClick={() => setRodzaj(k)}>{n}</button>
                ))}
              </div>
              {!q.trim() && (
                <div className="onom-litery">
                  {litery.map((l) => <button key={l} onClick={() => skocz(l)}>{l}</button>)}
                </div>
              )}
              <div className="onom-lista" ref={listaRef}>
                {!dane && <p className="muted small">Wczytywanie…</p>}
                {dane && posortowane.length === 0 && <p className="muted small">Brak wyników.</p>}
                {posortowane.map((h) => {
                  const lit = prosty(h.pl)[0].toUpperCase();
                  const naglowek = !q.trim() && lit !== poprzedniaLitera;
                  poprzedniaLitera = lit;
                  return (
                    <div key={h.id}>
                      {naglowek && <div className="onom-lit" data-lit={lit}>{lit}</div>}
                      <button className={`onom-poz ${wybrane?.id === h.id ? "on" : ""}`} onClick={() => setWybrane(h)}>
                        {h.pl}{h.d && <span className="onom-d"> ({h.d})</span>}
                      </button>
                    </div>
                  );
                })}
              </div>
              {dane && <p className="muted small onom-licz">{wyniki.length} z {dane.lista.length} haseł</p>}
            </div>
            <div className="onom-prawa">
              {!wybrane && <p className="muted">Wybierz imię z listy.</p>}
              {wybrane && (
                <>
                  <h2 className="onom-imie">{wybrane.pl}{wybrane.d && <span className="onom-d"> ({wybrane.d})</span>}</h2>
                  <p className="muted small" style={{ margin: "0 0 4px" }}>{wybrane.t === "m" ? "Nazwa miejscowości" : "Imię osoby"}{wybrane.en && wybrane.en !== wybrane.pl ? ` · ang. ${wybrane.en}` : ""}</p>
                  <div className="onom-formy">
                    {wybrane.heb.length > 0 && <span className="txt-he" dir="rtl">{wybrane.heb.join(" · ")}</span>}
                    {wybrane.gr.length > 0 && <span className="txt-gr">{wybrane.gr.join(" · ")}</span>}
                  </div>
                  <p className="muted small">Strong: {wybrane.strong.join(", ")}</p>
                  {wybrane.zn && (
                    <p><b>{wybrane.t === "m" ? "Znaczenie nazwy:" : "Znaczenie imienia:"}</b> {wybrane.zn}</p>
                  )}
                  {wybrane.p && (
                    <p className="muted small">Polska forma przybliżona (transliteracja z angielskiego); w Biblii Tysiąclecia nazwa może brzmieć inaczej.</p>
                  )}
                  <h3>{wybrane.t === "m" ? "Pierwsze wystąpienie" : wybrane.nos.length === 1 ? "Nosiciel imienia" : "Nosiciele imienia"}</h3>
                  <ul className="onom-nos">
                    {wybrane.nos.map((n, i) => (
                      <li key={i}>
                        {n.o || (wybrane.t === "m" ? "w Biblii" : "postać biblijna")}
                        {n.r && <> · <a className="onom-ref" onClick={() => otworz(n.r)}>{n.t}</a></>}
                      </li>
                    ))}
                  </ul>
                  {wybrane.wiecej > 0 && <p className="muted small">i {wybrane.wiecej} innych</p>}
                </>
              )}
              <p className="muted small onom-zrodlo">
                Źródła: STEPBible TIPNR (Tyndale House Cambridge, CC BY 4.0) – formy, opisy i odnośniki (numeracja wersetów wg ESV);
                R. D. Hitchcock, An Interpreting Dictionary of Scripture Proper Names (1869) – znaczenia imion w polskim tłumaczeniu;
                polskie formy najważniejszych imion wg Biblii Tysiąclecia, pozostałe nazwy częściowo w transliteracji.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
