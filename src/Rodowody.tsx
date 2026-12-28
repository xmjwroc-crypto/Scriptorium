import { useState, type ReactElement } from "react";

// Rodowody biblijne w formie grafik. Źródła: Rdz 5 i 11 (od Adama do Abrahama), Mt 1,1–17 (od Abrahama do Jezusa), Rdz 29–30; 35 (synowie Jakuba).
type Wezel = { n: string; kobieta?: string; krol?: boolean; uwaga?: string };
type Pasmo = { tytul: string; opis: string; kolor: string; jasny: string; ludzie: Wezel[] };

const ADAM: Pasmo[] = [
  { tytul: "Od Adama do Noego", opis: "Rdz 5,1–32: dziesięć pokoleń przed potopem", kolor: "#8a5a2b", jasny: "#f3e6d2",
    ludzie: [{ n: "Adam" }, { n: "Set" }, { n: "Enosz" }, { n: "Kenan" }, { n: "Mahalaleel" }, { n: "Jered" }, { n: "Henoch", uwaga: "żył z Bogiem" }, { n: "Matusalem" }, { n: "Lamech" }, { n: "Noe", uwaga: "potop" }] },
  { tytul: "Od Noego do Abrahama", opis: "Rdz 11,10–26: dziesięć pokoleń po potopie", kolor: "#2f6f73", jasny: "#dcefef",
    ludzie: [{ n: "Sem" }, { n: "Arfaksad" }, { n: "Szelach" }, { n: "Eber" }, { n: "Peleg" }, { n: "Reu" }, { n: "Serug" }, { n: "Nachor" }, { n: "Terach" }, { n: "Abraham", uwaga: "ojciec wierzących" }] },
];

const MT: Pasmo[] = [
  { tytul: "Od Abrahama do Dawida", opis: "Mt 1,2–6: czternaście pokoleń obietnicy", kolor: "#b07a12", jasny: "#faedc9",
    ludzie: [{ n: "Abraham" }, { n: "Izaak" }, { n: "Jakub" }, { n: "Juda" }, { n: "Fares", kobieta: "z Tamar" }, { n: "Esrom" }, { n: "Aram" }, { n: "Aminadab" }, { n: "Naason" }, { n: "Salmon" }, { n: "Booz", kobieta: "z Rachab" }, { n: "Obed", kobieta: "z Rut" }, { n: "Jesse" }, { n: "Dawid", krol: true }] },
  { tytul: "Od Dawida do niewoli babilońskiej", opis: "Mt 1,6–11: czternaście pokoleń królów", kolor: "#9a2d3a", jasny: "#f6dadd",
    ludzie: [{ n: "Salomon", krol: true, kobieta: "z żony Uriasza" }, { n: "Roboam", krol: true }, { n: "Abiasz", krol: true }, { n: "Asa", krol: true }, { n: "Jozafat", krol: true }, { n: "Joram", krol: true }, { n: "Ozjasz", krol: true }, { n: "Joatam", krol: true }, { n: "Achaz", krol: true }, { n: "Ezechiasz", krol: true }, { n: "Manasses", krol: true }, { n: "Amon", krol: true }, { n: "Jozjasz", krol: true }, { n: "Jechoniasz", krol: true, uwaga: "deportacja" }] },
  { tytul: "Od niewoli babilońskiej do Chrystusa", opis: "Mt 1,12–16: kolejne pokolenia aż do Mesjasza", kolor: "#274b8f", jasny: "#dbe4f6",
    ludzie: [{ n: "Salatiel" }, { n: "Zorobabel" }, { n: "Abiud" }, { n: "Eliakim" }, { n: "Azor" }, { n: "Sadok" }, { n: "Achim" }, { n: "Eliud" }, { n: "Eleazar" }, { n: "Mattan" }, { n: "Jakub" }, { n: "Józef", kobieta: "mąż Maryi" }, { n: "Jezus", uwaga: "zwany Chrystusem" }] },
];

const MATKI = [
  { n: "Lia", kolor: "#8a4f9e", jasny: "#eddff2", dzieci: ["Ruben", "Symeon", "Lewi", "Juda", "Issachar", "Zabulon"], zr: "Rdz 29,31–35; 30,17–20" },
  { n: "Rachela", kolor: "#b5563a", jasny: "#f7dfd6", dzieci: ["Józef", "Beniamin"], zr: "Rdz 30,22–24; 35,16–18" },
  { n: "Bilha", kolor: "#2f6f73", jasny: "#dcefef", dzieci: ["Dan", "Neftali"], zr: "Rdz 30,1–8" },
  { n: "Zilpa", kolor: "#6a7d2c", jasny: "#e8eed2", dzieci: ["Gad", "Aser"], zr: "Rdz 30,9–13" },
];

const W = 132, H = 58, GAP = 30, PER = 7, PAD = 40;

function Pasma({ pasma, naRzad = PER }: { pasma: Pasmo[]; naRzad?: number }) {
  const szer = PAD * 2 + naRzad * W + (naRzad - 1) * GAP;
  let y = 20;
  const bloki: ReactElement[] = [];
  pasma.forEach((p, bi) => {
    const wiersze = Math.ceil(p.ludzie.length / naRzad);
    const wys = 64 + wiersze * (H + 66);
    const poz = (i: number) => {
      const r = Math.floor(i / naRzad), k = i % naRzad;
      const kol = r % 2 === 0 ? k : naRzad - 1 - k;
      return { x: PAD + kol * (W + GAP), y: y + 64 + r * (H + 66), r, kol };
    };
    const laczniki = p.ludzie.slice(1).map((_, i) => {
      const a = poz(i), b = poz(i + 1);
      if (a.r === b.r) {
        const dir = a.r % 2 === 0 ? 1 : -1;
        const x1 = a.x + (dir > 0 ? W : 0), x2 = b.x + (dir > 0 ? 0 : W);
        return <path key={i} d={`M${x1},${a.y + H / 2} L${x2},${b.y + H / 2}`} stroke={p.kolor} strokeWidth="3" markerEnd={`url(#strz${bi})`} />;
      }
      const cx = a.x + W / 2;
      return <path key={i} d={`M${cx},${a.y + H} C${cx},${a.y + H + 40} ${cx},${b.y - 40} ${cx},${b.y}`} stroke={p.kolor} strokeWidth="3" markerEnd={`url(#strz${bi})`} />;
    });
    bloki.push(
      <g key={bi}>
        <defs>
          <marker id={`strz${bi}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill={p.kolor} />
          </marker>
        </defs>
        <rect x="8" y={y} width={szer - 16} height={wys - 14} rx="18" fill={p.jasny} stroke={p.kolor} strokeOpacity=".35" />
        <text x={PAD} y={y + 30} fontSize="22" fontFamily="Georgia,serif" fill={p.kolor} fontWeight="700">{p.tytul}</text>
        <text x={PAD} y={y + 50} fontSize="13" fill="#555">{p.opis}</text>
        {laczniki}
        {p.ludzie.map((l, i) => {
          const q = poz(i);
          return (
            <g key={i}>
              <rect x={q.x} y={q.y} width={W} height={H} rx="12" fill={l.n === "Jezus" ? "#fbe9a8" : "#fffdf7"} stroke={p.kolor} strokeWidth={l.n === "Jezus" ? 3.5 : 2} />
              <text x={q.x + W / 2} y={q.y + (l.uwaga ? 25 : 35)} fontSize="17" fontFamily="Georgia,serif" textAnchor="middle" fill="#222" fontWeight="600">{l.n}</text>
              {l.uwaga && <text x={q.x + W / 2} y={q.y + 44} fontSize="11" textAnchor="middle" fill="#666">{l.uwaga}</text>}
              {l.krol && <path d={`M${q.x + W - 22},${q.y + 17} l3,-9 l6,5 l6,-5 l3,9 z`} fill="#d9a31a" stroke="#8a6410" />}
              {l.kobieta && (
                <g>
                  <rect x={q.x + W / 2 - 46} y={q.y + H + 6} width="92" height="20" rx="10" fill="#f3dcec" stroke="#9a4a7e" />
                  <text x={q.x + W / 2} y={q.y + H + 20} fontSize="11.5" textAnchor="middle" fill="#6b1f52" fontStyle="italic">{l.kobieta}</text>
                </g>
              )}
              <text x={q.x + 8} y={q.y + 14} fontSize="10" fill={p.kolor} fontWeight="700">{i + 1}</text>
            </g>
          );
        })}
      </g>
    );
    y += wys;
  });
  return <svg viewBox={`0 0 ${szer} ${y + 20}`} width="100%" role="img" aria-label="Rodowód biblijny">{bloki}</svg>;
}

function Jakub() {
  return (
    <svg viewBox="0 0 1100 560" width="100%" role="img" aria-label="Dwunastu synów Jakuba">
      <rect x="8" y="8" width="1084" height="544" rx="18" fill="#f7f1e3" stroke="#b07a12" strokeOpacity=".4" />
      <text x="550" y="48" textAnchor="middle" fontSize="26" fontFamily="Georgia,serif" fill="#7a4e12" fontWeight="700">Jakub (Izrael) i jego dwunastu synów</text>
      <text x="550" y="70" textAnchor="middle" fontSize="13" fill="#555">Rdz 29–30; 35,16–26: cztery matki, dwanaście pokoleń Izraela</text>
      <rect x="470" y="86" width="160" height="50" rx="12" fill="#fffdf7" stroke="#7a4e12" strokeWidth="2" />
      <text x="550" y="118" textAnchor="middle" fontSize="19" fontFamily="Georgia,serif" fontWeight="700">Jakub</text>
      {MATKI.map((m, i) => {
        const cx = 150 + i * 267;
        return (
          <g key={m.n}>
            <path d={`M550,136 C550,170 ${cx},160 ${cx},196`} stroke={m.kolor} strokeWidth="3" fill="none" />
            <rect x={cx - 85} y="196" width="170" height="52" rx="26" fill={m.kolor} />
            <text x={cx} y="228" textAnchor="middle" fontSize="19" fill="#fff" fontFamily="Georgia,serif" fontWeight="700">{m.n}</text>
            <path d={`M${cx},248 L${cx},254`} stroke={m.kolor} strokeWidth="2" /><text x={cx} y="268" textAnchor="middle" fontSize="11" fill="#666">{m.zr}</text>
            <path d={`M${cx},276 L${cx},${284 + (m.dzieci.length - 1) * 40}`} stroke={m.kolor} strokeOpacity=".5" strokeWidth="2" />
            {m.dzieci.map((d, j) => (
              <g key={d}>
                <rect x={cx - 70} y={284 + j * 40} width="140" height="32" rx="10" fill={m.jasny} stroke={m.kolor} strokeWidth="1.8" />
                <text x={cx} y={306 + j * 40} textAnchor="middle" fontSize="15.5" fontFamily="Georgia,serif" fill="#222" fontWeight="600">{d}</text>
              </g>
            ))}
          </g>
        );
      })}
      <text x="550" y="538" textAnchor="middle" fontSize="12" fill="#666">Z pokolenia Judy pochodzi Dawid, a z niego Mesjasz (Mt 1,2–16). Józef dał początek dwóm pokoleniom: Manassesa i Efraima (Rdz 48).</text>
    </svg>
  );
}

const ZAKL = [
  { id: "adam", nazwa: "Od Adama do Abrahama" },
  { id: "mt", nazwa: "Od Abrahama do Jezusa (Mt 1)" },
  { id: "jakub", nazwa: "Synowie Jakuba" },
];

export function Rodowody() {
  const [z, setZ] = useState("mt");
  return (
    <div className="rodowody">
      <div className="rod-tabs" role="tablist">
        {ZAKL.map((t) => (
          <button key={t.id} role="tab" aria-selected={z === t.id} className={`btn ${z === t.id ? "on" : ""}`} onClick={() => setZ(t.id)}>{t.nazwa}</button>
        ))}
      </div>
      {z === "adam" && <Pasma pasma={ADAM} naRzad={5} />}
      {z === "mt" && (
        <>
          <Pasma pasma={MT} />
          <p className="muted small">Korona oznacza króla Judy. Wymienione z imienia kobiety (Tamar, Rachab, Rut, żona Uriasza, Maryja) to wyjątek w rodowodzie opisanym przez linię męską. Mt 1,17 liczy trzy razy po czternaście pokoleń, przy czym Dawid i Jechoniasz są policzeni dwukrotnie, a w trzecim pasmie jest zapisanych trzynaście imion. Rodowód Jezusa z Łk 3,23–38 idzie inną linią, przez Natana, i prowadzi aż do Adama.</p>
        </>
      )}
      {z === "jakub" && <Jakub />}
      <p className="muted small">Źródło: Pismo Święte (Rdz 5; 11; 29–30; 35; Mt 1). Imiona w formach polskich.</p>
    </div>
  );
}
