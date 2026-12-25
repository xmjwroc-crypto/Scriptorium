// Pomoce: interaktywna oś czasu (skala nieliniowa: epoki mają stałą szerokość niezależnie od liczby lat).
// Daty: p.n.e. jako liczby ujemne. Tam gdzie źródła się różnią, podajemy zakres lub obie chronologie.
// Źródła: ESV Study Bible (tabele chronologii), Biblical Archaeology Society, Vannoy.
import { useState } from "react";

type Chron = "wczesna" | "pozna";

type Wyd = {
  rok: number;              // rok (p.n.e. ujemny); przy zakresie: początek
  rokDo?: number;           // koniec zakresu
  przyb?: boolean;          // data przybliżona (ok.)
  tekst: string;
  alt?: { rok: number; przyb?: boolean };  // data w chronologii późnej (gdy różna)
  uwaga?: string;
};

type Epoka = {
  id: string;
  nazwa: string;
  zakres: string;
  kolor: string;
  ikona: string;
  opis: string;
  wyd: Wyd[];
};

const EPOKI: Epoka[] = [
  {
    id: "patr", nazwa: "Patriarchowie", zakres: "ok. 2091–1876 p.n.e.", kolor: "#b8860b", ikona: "⛺",
    opis: "Czasy Abrahama i jego potomków w Kanaanie.",
    wyd: [
      { rok: -2091, przyb: true, tekst: "Powołanie Abrahama" },
      { rok: -1876, przyb: true, tekst: "Jakub z rodziną w Egipcie" },
    ],
  },
  {
    id: "egipt", nazwa: "Egipt i Wyjście", zakres: "od ok. 1876 p.n.e. do Wyjścia", kolor: "#a0522d", ikona: "𓂀",
    opis: "Pobyt w Egipcie (patriarchowie → Mojżesz) i Wyjście.",
    wyd: [
      { rok: -1446, tekst: "Wyjście z Egiptu", alt: { rok: -1260, przyb: true }, uwaga: "chronologia wczesna: 1446; późna: ok. 1260" },
    ],
  },
  {
    id: "pustynia", nazwa: "Wędrówka i wejście do Kanaanu", zakres: "po Wyjściu", kolor: "#c9a227", ikona: "🏜",
    opis: "Synaj, czterdzieści lat wędrówki, wejście do Ziemi Obiecanej.",
    wyd: [],
  },
  {
    id: "sedziowie", nazwa: "Sędziowie", zakres: "1375–1050 p.n.e.", kolor: "#6b8e23", ikona: "⚖",
    opis: "Okres sędziów; koniec niektórzy datują na 1030.",
    wyd: [
      { rok: -1375, rokDo: -1050, tekst: "Epoka sędziów", uwaga: "według niektórych koniec ok. 1030" },
    ],
  },
  {
    id: "zjedn", nazwa: "Królestwo zjednoczone", zakres: "1050–931 p.n.e.", kolor: "#2e6da4", ikona: "♔",
    opis: "Saul, Dawid i Salomon.",
    wyd: [
      { rok: -1050, rokDo: -1010, tekst: "Saul", uwaga: "podawane też 1030–1010" },
      { rok: -1010, rokDo: -971, tekst: "Dawid" },
      { rok: -971, rokDo: -931, tekst: "Salomon" },
    ],
  },
  {
    id: "podz", nazwa: "Królestwo podzielone", zakres: "931–586 p.n.e.", kolor: "#7a4e9c", ikona: "⚔",
    opis: "Izrael na północy i Juda na południu.",
    wyd: [
      { rok: -931, tekst: "Podział królestwa" },
      { rok: -722, tekst: "Upadek Samarii (Izrael)" },
    ],
  },
  {
    id: "niewola", nazwa: "Niewola babilońska", zakres: "597–538 p.n.e.", kolor: "#5a5a6e", ikona: "⛓",
    opis: "Deportacje do Babilonu i wygnanie.",
    wyd: [
      { rok: -597, tekst: "Pierwsza deportacja" },
      { rok: -586, tekst: "Zburzenie Jerozolimy i świątyni" },
      { rok: -586, rokDo: -538, tekst: "Wygnanie" },
    ],
  },
  {
    id: "powrot", nazwa: "Powrót i odbudowa", zakres: "539–445 p.n.e.", kolor: "#2f8f83", ikona: "🏛",
    opis: "Powrót z wygnania i odbudowa świątyni oraz murów.",
    wyd: [
      { rok: -539, tekst: "Edykt Cyrusa", uwaga: "539/538" },
      { rok: -516, tekst: "Odbudowana świątynia" },
      { rok: -458, tekst: "Ezdrasz" },
      { rok: -445, tekst: "Nehemiasz" },
    ],
  },
  {
    id: "miedzy", nazwa: "Okres międzytestamentalny", zakres: "332–63 p.n.e.", kolor: "#8c6d46", ikona: "📜",
    opis: "Aleksander, Machabeusze i Rzym.",
    wyd: [
      { rok: -332, tekst: "Aleksander Wielki" },
      { rok: -167, rokDo: -164, tekst: "Machabeusze" },
      { rok: -63, tekst: "Pompejusz zdobywa Jerozolimę" },
    ],
  },
  {
    id: "jezus", nazwa: "Czasy Jezusa i Kościoła", zakres: "37 p.n.e. – 70 n.e.", kolor: "#b03a48", ikona: "✝",
    opis: "Herod Wielki, Jezus i pierwotny Kościół.",
    wyd: [
      { rok: -37, rokDo: -4, tekst: "Herod Wielki" },
      { rok: -6, rokDo: -4, przyb: true, tekst: "Narodzenie Jezusa" },
      { rok: 30, tekst: "Ukrzyżowanie", uwaga: "rok 30 lub 33 n.e." },
      { rok: 70, tekst: "Zburzenie świątyni" },
    ],
  },
];

const SKLAD = "Źródła dat: ESV Study Bible (tabele chronologii), Biblical Archaeology Society, Vannoy. Daty przybliżone oznaczono „ok.”.";

function rokTekst(r: number, przyb?: boolean): string {
  const pre = przyb ? "ok. " : "";
  return r < 0 ? `${pre}${-r} p.n.e.` : `${pre}${r} n.e.`;
}

function zakresTekst(w: Wyd, chron: Chron): string {
  const rok = chron === "pozna" && w.alt ? w.alt.rok : w.rok;
  const przyb = chron === "pozna" && w.alt ? w.alt.przyb : w.przyb;
  if (w.rokDo === undefined) return rokTekst(rok, przyb);
  const a = w.rok < 0 ? `${przyb ? "ok. " : ""}${-w.rok}` : `${w.rok}`;
  const b = rokTekst(w.rokDo);
  return w.rok < 0 && w.rokDo < 0 ? `${a}–${b}` : `${rokTekst(w.rok, przyb)} – ${b}`;
}

type Wybor = { ep: string; i: number } | null;

export function OsCzasu() {
  const [chron, setChron] = useState<Chron>("wczesna");
  const [epId, setEpId] = useState<string>(EPOKI[0].id);
  const [wyb, setWyb] = useState<Wybor>(null);

  const ep = EPOKI.find((e) => e.id === epId) ?? EPOKI[0];

  // Wydarzenia „w tym czasie”: te, które mieszczą się w oknie wokół klikniętej daty.
  const wokol: { ep: Epoka; w: Wyd }[] = [];
  if (wyb) {
    const e0 = EPOKI.find((e) => e.id === wyb.ep);
    const w0 = e0?.wyd[wyb.i];
    if (e0 && w0) {
      const r0 = chron === "pozna" && w0.alt ? w0.alt.rok : w0.rok;
      for (const e of EPOKI) {
        for (const w of e.wyd) {
          const r = chron === "pozna" && w.alt ? w.alt.rok : w.rok;
          const dod = w.rokDo ?? r;
          if (Math.abs(r - r0) <= 30 || (r <= r0 && dod >= r0)) wokol.push({ ep: e, w });
        }
      }
    }
  }

  return (
    <div className="miary os">
      <h3>Oś czasu</h3>
      <p>
        Skala jest nieliniowa: każda epoka ma podobną szerokość, mimo że trwały różnie długo. Kliknij epokę, aby zobaczyć jej wydarzenia,
        a kliknij datę, aby zobaczyć, co działo się wokół niej.
      </p>
      <div className="os-chron" role="group" aria-label="Chronologia Wyjścia">
        <span>Chronologia Wyjścia:</span>
        <button className={`btn ${chron === "wczesna" ? "on" : ""}`} onClick={() => setChron("wczesna")}>Wczesna (1446)</button>
        <button className={`btn ${chron === "pozna" ? "on" : ""}`} onClick={() => setChron("pozna")}>Późna (ok. 1260)</button>
      </div>

      <div className="os-pas">
        {EPOKI.map((e) => (
          <button
            key={e.id}
            className={`os-ep ${e.id === epId ? "on" : ""}`}
            style={{ ["--ep" as string]: e.kolor }}
            onClick={() => { setEpId(e.id); setWyb(null); }}
            title={`${e.nazwa}, ${e.zakres}`}
          >
            <span className="os-ik" aria-hidden="true">{e.ikona}</span>
            <span className="os-nz">{e.nazwa}</span>
            <span className="os-zk">{e.zakres}</span>
          </button>
        ))}
      </div>

      <div className="os-szczegol" style={{ ["--ep" as string]: ep.kolor }}>
        <div className="os-tyt">{ep.ikona} {ep.nazwa} <span>{ep.zakres}</span></div>
        <p>{ep.opis}</p>
        {ep.wyd.length === 0 ? (
          <p className="os-brak">Dla tej epoki nie podano osobnych dat wydarzeń.</p>
        ) : (
          <div className="os-daty">
            {ep.wyd.map((w, i) => (
              <button
                key={i}
                className={`os-data ${wyb && wyb.ep === ep.id && wyb.i === i ? "on" : ""}`}
                onClick={() => setWyb({ ep: ep.id, i })}
              >
                <b>{zakresTekst(w, chron)}</b>
                <span>{w.tekst}</span>
                {w.uwaga && <i>{w.uwaga}</i>}
              </button>
            ))}
          </div>
        )}
      </div>

      {wyb && wokol.length > 0 && (
        <div className="os-wokol">
          <div className="os-tyt">Wydarzenia w tym czasie</div>
          <ul>
            {wokol.map(({ ep: e, w }, i) => (
              <li key={i} style={{ ["--ep" as string]: e.kolor }}>
                <b>{zakresTekst(w, chron)}</b> {w.tekst} <span className="os-epn">{e.nazwa}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="os-zr">{SKLAD}</p>
    </div>
  );
}
