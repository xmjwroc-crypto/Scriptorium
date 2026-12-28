import { useEffect, useMemo, useState } from "react";

// Fiszki ze słownictwa biblijnego hebrajskiego i greckiego. Dane pochodzą z aplikacji Biblos (autor: ks. Marcin Januszkiewicz):
// hebrajski wg podręcznika T. O. Lambdina, grecki NT wg podręcznika A. Piwowara. Postęp nauki zapisuje się w przeglądarce programu.
type Slowko = { obce: string; translit: string; pl: string; lekcja: string };
type Jezyk = "hebrajski" | "grecki";
type Stan = { box: number; due: string }; // system Leitnera: pudełka 0–4, kolejna powtórka w dniu due

const KLUCZ = "biblia.fiszki";
const ODSTEPY = [0, 1, 3, 7, 21]; // dni do powtórki dla pudełek 0–4
const dzis = () => new Date().toISOString().slice(0, 10);
const plus = (d: number) => new Date(Date.now() + d * 86400000).toISOString().slice(0, 10);

function wczytaj(): Record<string, Stan> {
  try { return JSON.parse(localStorage.getItem(KLUCZ) ?? "{}") as Record<string, Stan>; } catch { return {}; }
}

async function pobierz(j: Jezyk): Promise<Slowko[]> {
  const d = (await fetch(`/fiszki/${j}.json`).then((r) => r.json())) as Record<string, Record<string, string>[]>;
  const out: Slowko[] = [];
  for (const [lekcja, lista] of Object.entries(d))
    for (const w of lista) out.push({ obce: w.hebrew ?? w.greek, translit: w.translit, pl: w.polish, lekcja });
  return out;
}

const numer = (l: string) => parseInt(l.replace(/\D+/g, ""), 10) || 0;

export function Fiszki() {
  const [jezyk, setJezyk] = useState<Jezyk>("hebrajski");
  const [slowa, setSlowa] = useState<Slowko[]>([]);
  const [stan, setStan] = useState<Record<string, Stan>>(wczytaj);
  const [od, setOd] = useState(1);
  const [doL, setDoL] = useState(5);
  const [kierunek, setKierunek] = useState<"obce" | "pl">("obce");
  const [kolejka, setKolejka] = useState<Slowko[] | null>(null);
  const [odkryta, setOdkryta] = useState(false);
  const [rundaOk, setRundaOk] = useState(0);
  const [rundaZle, setRundaZle] = useState(0);

  useEffect(() => { try { localStorage.setItem(KLUCZ, JSON.stringify(stan)); } catch { /* */ } }, [stan]);
  useEffect(() => {
    let a = true;
    setKolejka(null);
    pobierz(jezyk).then((s) => {
      if (!a) return;
      setSlowa(s);
      const nry = s.map((x) => numer(x.lekcja));
      setOd(Math.min(...nry)); setDoL(Math.min(...nry) + 4);
    }).catch(() => a && setSlowa([]));
    return () => { a = false; };
  }, [jezyk]);

  const id = (w: Slowko) => `${jezyk}|${w.lekcja}|${w.obce}`;
  const wZakresie = useMemo(() => slowa.filter((w) => numer(w.lekcja) >= od && numer(w.lekcja) <= doL), [slowa, od, doL]);
  const zadane = wZakresie.filter((w) => { const s = stan[id(w)]; return !s || s.due <= dzis(); });
  const opanowane = wZakresie.filter((w) => (stan[id(w)]?.box ?? 0) >= 4).length;
  const maxL = slowa.length ? Math.max(...slowa.map((x) => numer(x.lekcja))) : 1;
  const minL = slowa.length ? Math.min(...slowa.map((x) => numer(x.lekcja))) : 1;

  function start() {
    const k = [...zadane].sort(() => Math.random() - 0.5).slice(0, 30);
    setKolejka(k); setOdkryta(false); setRundaOk(0); setRundaZle(0);
  }
  function ocen(umiem: boolean) {
    if (!kolejka || !kolejka.length) return;
    const w = kolejka[0];
    const s = stan[id(w)] ?? { box: 0, due: dzis() };
    const box = umiem ? Math.min(s.box + 1, 4) : 0;
    setStan((x) => ({ ...x, [id(w)]: { box, due: plus(umiem ? ODSTEPY[box] || 0 : 0) } }));
    umiem ? setRundaOk((n) => n + 1) : setRundaZle((n) => n + 1);
    setKolejka(umiem ? kolejka.slice(1) : [...kolejka.slice(1), w]); // pomyłka wraca na koniec rundy
    setOdkryta(false);
  }

  const w = kolejka?.[0];
  const przod = w ? (kierunek === "obce" ? w.obce : w.pl) : "";
  const font = jezyk === "hebrajski" ? "'SBL Hebrew','Ezra SIL','Cardo',serif" : "'Cardo','Gentium Plus',serif";
  const dir = jezyk === "hebrajski" ? "rtl" : "ltr";

  return (
    <div className="fiszki">
      <div className="fiszki-pasek">
        <select value={jezyk} onChange={(e) => setJezyk(e.target.value as Jezyk)} aria-label="Język">
          <option value="hebrajski">Hebrajski (wg T. Lambdina)</option>
          <option value="grecki">Grecki NT (wg A. Piwowara)</option>
        </select>
        <label>Lekcje od <input type="number" min={minL} max={maxL} value={od} onChange={(e) => setOd(Math.max(minL, +e.target.value || minL))} /></label>
        <label>do <input type="number" min={minL} max={maxL} value={doL} onChange={(e) => setDoL(Math.min(maxL, +e.target.value || maxL))} /></label>
        <select value={kierunek} onChange={(e) => setKierunek(e.target.value as "obce" | "pl")} aria-label="Kierunek">
          <option value="obce">słowo obce → polski</option>
          <option value="pl">polski → słowo obce</option>
        </select>
      </div>
      <p className="muted small">
        W wybranych lekcjach: {wZakresie.length} słówek, do powtórki dziś: {zadane.length}, opanowane: {opanowane}.
        Słówko, które znasz, wraca po 1, 3, 7 i 21 dniach; pomyłka wraca w tej samej rundzie.
      </p>
      {!kolejka && <button className="btn on" disabled={zadane.length === 0} onClick={start}>{zadane.length ? `Zacznij rundę (${Math.min(30, zadane.length)} słówek)` : "Na dziś nie ma nic do powtórki w tym zakresie"}</button>}
      {kolejka && !w && (
        <div className="fiszki-wynik">
          <p>Runda skończona. Znasz: {rundaOk}, pomyłek było: {rundaZle}.</p>
          <button className="btn on" onClick={() => setKolejka(null)}>Wróć</button>
        </div>
      )}
      {kolejka && w && (
        <div className="fiszki-karta" onClick={() => setOdkryta(true)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") setOdkryta(true); }}>
          <div className="fiszki-lekcja">{w.lekcja} · zostało: {kolejka.length}</div>
          <div className="fiszki-przod" style={{ fontFamily: kierunek === "obce" ? font : undefined }} dir={kierunek === "obce" ? dir : "ltr"}>{przod}</div>
          {odkryta ? (
            <div className="fiszki-tyl">
              {kierunek === "obce" ? <div>{w.pl}</div> : <div style={{ fontFamily: font, fontSize: "1.6em" }} dir={dir}>{w.obce}</div>}
              <div className="muted">{w.translit}</div>
              <div className="fiszki-przyciski">
                <button className="btn" onClick={(e) => { e.stopPropagation(); ocen(false); }}>Nie umiem</button>
                <button className="btn on" onClick={(e) => { e.stopPropagation(); ocen(true); }}>Umiem</button>
              </div>
            </div>
          ) : <div className="muted small">Kliknij kartę (lub Spację), aby zobaczyć odpowiedź</div>}
        </div>
      )}
      <p className="muted small">Źródło słownictwa: aplikacja Biblos (ks. Marcin Januszkiewicz), na podstawie podręczników T. O. Lambdina (hebrajski) i A. Piwowara (grecki NT).</p>
    </div>
  );
}
