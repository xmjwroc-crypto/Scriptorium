import { useEffect, useRef, useState } from "react";
import Miary from "./MiaryPanel";
import Kurs from "./Kurs";
import { KalendarzBiblijny, SwietaZydowskie } from "./KalendarzZydowski";

type Item = { id: string; group: "Mapy" | "Modele 3D" | "Tabele" | "Kursy"; title: string; sub: string; src: string };

// Pliki leżą w public/pomoce/ (kopiowane do aplikacji przy budowaniu)
const ITEMS: Item[] = [
  { id: "abraham", group: "Mapy", title: "Wędrówka Abrahama", sub: "Z Ur przez Charan do Kanaanu i Egiptu, ze szczegółową mapą Kanaanu (ok. 2000–1800 r. p.n.e.)", src: "/pomoce/mapy/wedrowka-abrahama.jpg" },
  { id: "wyjscie", group: "Mapy", title: "Wędrówka Izraela z Egiptu", sub: "Trasa Wyjścia i 40 lat wędrówki do Ziemi Obiecanej (ok. XIII w. p.n.e.)", src: "/pomoce/mapy/wedrowka-izraela.jpg" },
  { id: "krolestwo", group: "Mapy", title: "Zjednoczone Królestwo Izraela", sub: "Za panowania Dawida i Salomona (X w. p.n.e.)", src: "/pomoce/mapy/krolestwo-dawida.jpg" },
  { id: "jezus", group: "Mapy", title: "Palestyna w czasach Jezusa", sub: "Ziemia Święta w I wieku n.e. (ok. 30 r. n.e.)", src: "/pomoce/mapy/palestyna-jezusa.jpg" },
  { id: "pawel1", group: "Mapy", title: "Pierwsza podróż Pawła", sub: "Antiochia, Cypr, Azja Mniejsza (ok. 45–49 r. n.e.; Dz 13,1 – 14,28)", src: "/pomoce/mapy/podroz-pawla-1.jpg" },
  { id: "pawel2", group: "Mapy", title: "Druga podróż Pawła", sub: "Azja Mniejsza, Macedonia i Grecja (ok. 49–52 r. n.e.; Dz 15,36 – 18,22)", src: "/pomoce/mapy/podroz-pawla-2.jpg" },
  { id: "pawel3", group: "Mapy", title: "Trzecia podróż Pawła", sub: "Efez, Macedonia, Grecja i powrót do Jerozolimy (ok. 53–58 r. n.e.; Dz 18,23 – 21,17)", src: "/pomoce/mapy/podroz-pawla-3.jpg" },
  { id: "pawel4", group: "Mapy", title: "Podróż Pawła do Rzymu", sub: "Z Cezarei przez Maltę do Rzymu (ok. 59–61 r. n.e.; Dz 27,1 – 28,16)", src: "/pomoce/mapy/podroz-pawla-rzym.jpg" },
  { id: "namiot", group: "Modele 3D", title: "Namiot Spotkania (Przybytek)", sub: "Interaktywny model 3D według Wj 25–40: okrycia, wnętrze w przekroju, Arka, obóz pokoleń, dzień i noc", src: "/pomoce/namiot/index.html" },
  { id: "ziemia", group: "Modele 3D", title: "Ziemia Święta w czasach Jezusa", sub: "Model terenu 3D: lot i spacer, wysokości, poziomice, regiony, szlaki z profilem i miejsca z Ewangelii", src: "/pomoce/ziemia/index.html" },
  { id: "swiatynia", group: "Modele 3D", title: "Świątynia Jerozolimska za Heroda", sub: "Interaktywny model 3D: obracanie, opisy miejsc, przekrój Przybytku", src: "/pomoce/swiatynia/index.html" },
  { id: "kafarnaum", group: "Modele 3D", title: "Dom z Kafarnaum", sub: "Galilejski dom z płaskim dachem; animacja uzdrowienia paralityka (Mk 2,1–12)", src: "/pomoce/kafarnaum/index.html" },
  { id: "arcykaplan", group: "Modele 3D", title: "Strój arcykapłana", sub: "Szaty z Wj 28: ubieranie warstwa po warstwie, pektorał z 12 kamieniami, Jom Kipur", src: "/pomoce/arcykaplan/index.html" },
  { id: "kurs-heb", group: "Kursy", title: "Hebrajski biblijny", sub: "Kurs na podstawie A. B. Davidsona, An Introductory Hebrew Grammar (tłumaczenie, ćwiczenia, quizy)", src: "" },
  { id: "kurs-gr", group: "Kursy", title: "Grecki Nowego Testamentu", sub: "Kurs na podstawie J. G. Machena, New Testament Greek for Beginners (tłumaczenie, ćwiczenia, quizy)", src: "" },
  { id: "kurs-ar", group: "Kursy", title: "Aramejski biblijny", sub: "Kurs na podstawie K. Martiego, Kurzgefasste Grammatik der biblisch-aram\u00e4ischen Sprache (t\u0142umaczenie, \u0107wiczenia, quizy)", src: "" },
  { id: "miary", group: "Tabele", title: "Miary, wagi i monety", sub: "Tabele z odpowiednikami współczesnymi i przelicznik (np. „2 talenty”)", src: "" },
  { id: "kalendarz", group: "Tabele", title: "Kalendarz biblijny", sub: "Miesiące żydowskie (religijny i cywilny rok) z odpowiednikami w kalendarzu współczesnym", src: "" },
  { id: "swieta", group: "Tabele", title: "Święta żydowskie", sub: "Nazwa, tłumaczenie, data, funkcja i sposób obchodu; z zaznaczeniem świąt pielgrzymkowych", src: "" },
];

const ZOOMS: { label: string; v: number | "fit" }[] = [
  { label: "Dopasuj", v: "fit" }, { label: "100%", v: 1 }, { label: "150%", v: 1.5 }, { label: "200%", v: 2 }, { label: "300%", v: 3 },
];

export default function Pomoce({ onClose }: { onClose: () => void }) {
  const [id, setId] = useState(ITEMS[0].id);
  const [zoom, setZoom] = useState<number | "fit">("fit");
  const [nat, setNat] = useState<{ w: number; h: number } | null>(null);
  const item = ITEMS.find((i) => i.id === id)!;
  const isModel = item.group === "Modele 3D";
  const isTable = item.group === "Tabele";
  const isKurs = item.group === "Kursy";
  const scroller = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; sl: number; st: number } | null>(null);

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  function pick(i: Item) { setId(i.id); setZoom("fit"); setNat(null); }

  // model 3D ma własny wygląd jasny/ciemny - przekazujemy mu motyw programu
  function onFrameLoad(e: React.SyntheticEvent<HTMLIFrameElement>) {
    try {
      const d = e.currentTarget.contentDocument;
      const th = document.documentElement.dataset.theme;
      if (d && th) d.documentElement.dataset.theme = th;
    } catch { /* ignoruj */ }
  }

  const imgStyle: React.CSSProperties =
    zoom === "fit" || !nat
      ? { maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }
      : { width: nat.w * zoom, height: nat.h * zoom, maxWidth: "none" };

  return (
    <div className="modal-back" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal pomoce" role="dialog" aria-label="Pomoce">
        <div className="modal-head">
          <strong>Pomoce</strong>
          <button className="btn" onClick={onClose}>Zamknij</button>
        </div>
        <div className="modal-body">
          <nav className="modal-nav pomoce-nav">
            {(["Mapy", "Modele 3D", "Tabele", "Kursy"] as const).map((g) => (
              <div key={g}>
                <div className="pomoce-group">{g}</div>
                {ITEMS.filter((i) => i.group === g).map((i) => (
                  <button key={i.id} className={`navitem ${i.id === id ? "on" : ""}`} onClick={() => pick(i)}>{i.title}</button>
                ))}
              </div>
            ))}
          </nav>
          <div className="pomoce-main">
            <div className="pomoce-bar">
              <div>
                <strong>{item.title}</strong>
                <div className="muted small">{item.sub}</div>
              </div>
              {!isModel && !isTable && !isKurs && (
                <div className="pomoce-zoom">
                  {ZOOMS.map((z) => (
                    <button key={z.label} className={`btn ${zoom === z.v ? "on" : ""}`} onClick={() => setZoom(z.v)}>{z.label}</button>
                  ))}
                </div>
              )}
            </div>
            {isKurs ? (
              <Kurs key={item.id} id={item.id === "kurs-gr" ? "grecki" : item.id === "kurs-ar" ? "aramejski" : "hebrajski"} />
            ) : isTable ? (
              <div className="pomoce-scroll">{item.id === "kalendarz" ? <KalendarzBiblijny /> : item.id === "swieta" ? <SwietaZydowskie /> : <Miary />}</div>
            ) : isModel ? (
              <iframe key={item.id} className="pomoce-frame" src={item.src} title={item.title} onLoad={onFrameLoad} />
            ) : (
              <div
                ref={scroller}
                className={`pomoce-img ${zoom === "fit" ? "fit" : "zoomed"}`}
                onMouseDown={(e) => {
                  if (zoom === "fit" || !scroller.current) return;
                  drag.current = { x: e.clientX, y: e.clientY, sl: scroller.current.scrollLeft, st: scroller.current.scrollTop };
                }}
                onMouseMove={(e) => {
                  const d = drag.current; const s = scroller.current;
                  if (!d || !s) return;
                  s.scrollLeft = d.sl - (e.clientX - d.x);
                  s.scrollTop = d.st - (e.clientY - d.y);
                }}
                onMouseUp={() => { drag.current = null; }}
                onMouseLeave={() => { drag.current = null; }}
                onDoubleClick={() => setZoom(zoom === "fit" ? 2 : "fit")}
                title="Dwuklik: przybliż / dopasuj. Przy powiększeniu przeciągaj mapę myszą."
              >
                <img
                  src={item.src}
                  alt={item.title}
                  draggable={false}
                  style={imgStyle}
                  onLoad={(e) => setNat({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
