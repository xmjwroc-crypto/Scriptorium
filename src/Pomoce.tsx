import { useEffect, useRef, useState } from "react";
import Miary from "./MiaryPanel";
import Kurs from "./Kurs";
import { KalendarzBiblijny, SwietaZydowskie } from "./KalendarzZydowski";
import { OsCzasu } from "./OsCzasu";
import { KalendarzKolowy } from "./KalendarzKolowy";
import { Rodowody } from "./Rodowody";

type Group = "Mapy" | "Modele 3D" | "Tabele" | "Kursy";
type Item = { id: string; group: Group; title: string; sub: string; src: string };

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
  { id: "swiatynia-salomona", group: "Modele 3D", title: "Świątynia Salomona", sub: "Pierwsza Świątynia (X w. p.n.e.) wg 1 Krl 6–7 i 2 Krn 3–4: Jakin i Boaz, morze z brązu, Miejsce Najświętsze z cherubami i Arką, przekrój", src: "/pomoce/swiatynia-salomona/index.html" },
  { id: "swiatynia-zorobabela", group: "Modele 3D", title: "Świątynia Zorobabela", sub: "Druga Świątynia po powrocie z niewoli (ok. 516 r. p.n.e.) wg Ezr 3–6, Ag 2: skromniejsza budowla bez Arki; elementy przypuszczalne oznaczone", src: "/pomoce/swiatynia-zorobabela/index.html" },
  { id: "swiatynia", group: "Modele 3D", title: "Świątynia Jerozolimska za Heroda", sub: "Interaktywny model 3D: obracanie, opisy miejsc, przekrój Przybytku", src: "/pomoce/swiatynia/index.html" },
  { id: "kafarnaum", group: "Modele 3D", title: "Dom z Kafarnaum", sub: "Galilejski dom z płaskim dachem; animacja uzdrowienia paralityka (Mk 2,1–12)", src: "/pomoce/kafarnaum/index.html" },
  { id: "arcykaplan", group: "Modele 3D", title: "Strój arcykapłana", sub: "Szaty z Wj 28: ubieranie warstwa po warstwie, pektorał z 12 kamieniami, Jom Kipur", src: "/pomoce/arcykaplan/index.html" },
  { id: "kurs-heb", group: "Kursy", title: "Hebrajski biblijny", sub: "Kurs na podstawie A. B. Davidsona, An Introductory Hebrew Grammar (tłumaczenie, ćwiczenia, quizy)", src: "" },
  { id: "kurs-gr", group: "Kursy", title: "Grecki Nowego Testamentu", sub: "Kurs na podstawie J. G. Machena, New Testament Greek for Beginners (tłumaczenie, ćwiczenia, quizy)", src: "" },
  { id: "kurs-ar", group: "Kursy", title: "Aramejski biblijny", sub: "Kurs na podstawie K. Martiego, Kurzgefasste Grammatik der biblisch-aram\u00e4ischen Sprache (t\u0142umaczenie, \u0107wiczenia, quizy)", src: "" },
  { id: "fiszki-heb", group: "Kursy", title: "Fiszki: hebrajski (Lambdin)", sub: "Słownictwo według lekcji z powtórkami (aplikacja Biblos): nauka lekcji, powtórka, quiz, archiwum, statystyki", src: "/pomoce/fiszki/hebrew.html" },
  { id: "fiszki-gr", group: "Kursy", title: "Fiszki: grecki NT (Piwowar)", sub: "Słownictwo według lekcji z powtórkami (aplikacja Biblos): nauka lekcji, powtórka, quiz, archiwum, statystyki", src: "/pomoce/fiszki/greek.html" },
  { id: "rodowody", group: "Tabele", title: "Rodowody (grafiki)", sub: "Od Adama do Abrahama, od Abrahama do Jezusa według Mt 1 (trzy razy czternaście pokoleń) i dwunastu synów Jakuba", src: "" },
  { id: "miary", group: "Tabele", title: "Miary, wagi i monety", sub: "Tabele z odpowiednikami współczesnymi i przelicznik (np. „2 talenty”)", src: "" },
  { id: "kalendarz", group: "Tabele", title: "Kalendarz biblijny", sub: "Miesiące żydowskie (religijny i cywilny rok) z odpowiednikami w kalendarzu współczesnym", src: "" },
  { id: "os", group: "Tabele", title: "Oś czasu", sub: "Interaktywna oś epok biblijnych z wydarzeniami; przełącznik chronologii Wyjścia (wczesna / późna)", src: "" },
  { id: "kolo", group: "Tabele", title: "Kalendarz kołowy", sub: "Dwanaście miesięcy na kole: pory roku i święta; kliknij miesiąc po szczegóły", src: "" },
  { id: "swieta", group: "Tabele", title: "Święta żydowskie", sub: "Nazwa, tłumaczenie, data, funkcja i sposób obchodu; z zaznaczeniem świąt pielgrzymkowych", src: "" },
];

const ZOOMS: { label: string; v: number | "fit" }[] = [
  { label: "Dopasuj", v: "fit" }, { label: "100%", v: 1 }, { label: "150%", v: 1.5 }, { label: "200%", v: 2 }, { label: "300%", v: 3 },
];

const PIN_KEY = "biblia.przypiete";
function loadPins(): string[] {
  try { const v = JSON.parse(localStorage.getItem(PIN_KEY) ?? "[]"); return Array.isArray(v) ? v.filter((x) => typeof x === "string") : []; } catch { return []; }
}
const GROUP_TITLE: Record<Group, string> = { "Mapy": "Mapy", "Modele 3D": "Modele 3D", "Tabele": "Tabele i zestawienia", "Kursy": "Kursy" };

type PomoceProps = { onClose: () => void; grupy?: Group[]; tytul?: string; paczki?: { install: () => void; multi: () => void; manage: () => void; maker: () => void } };

// Centrum dodatków: karty z grupami (mapy, modele 3D, tabele, kursy), przypinanie gwiazdką, podgląd w tym samym oknie
export default function Pomoce({ onClose, grupy = ["Mapy", "Modele 3D", "Tabele", "Kursy"], tytul = "Pomoce", paczki }: PomoceProps) {
  const [id, setId] = useState<string | null>(null);
  const [pins, setPins] = useState<string[]>(loadPins);
  useEffect(() => { try { localStorage.setItem(PIN_KEY, JSON.stringify(pins)); } catch { /* bez pamięci */ } }, [pins]);
  const togglePin = (x: string) => setPins((p) => (p.includes(x) ? p.filter((y) => y !== x) : [...p, x]));
  const visible = ITEMS.filter((i) => grupy.includes(i.group));
  const [zoom, setZoom] = useState<number | "fit">("fit");
  const [nat, setNat] = useState<{ w: number; h: number } | null>(null);
  const item = ITEMS.find((i) => i.id === id) ?? null;
  const isFiszki = item?.group === "Kursy" && !!item.src; // fiszki (Biblos) to osobna strona w ramce
  const isModel = item?.group === "Modele 3D" || isFiszki;
  const isTable = item?.group === "Tabele";
  const isKurs = item?.group === "Kursy" && !isFiszki;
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
          <strong>{tytul}</strong>
          <button className="btn" onClick={onClose}>Zamknij</button>
        </div>
        <div className="modal-body">
          <nav className="modal-nav pomoce-nav">
            <button className={`navitem ${id == null ? "on" : ""}`} onClick={() => setId(null)}>★ Przegląd</button>
            {grupy.map((g) => (
              <div key={g}>
                <div className="pomoce-group">{GROUP_TITLE[g]}</div>
                {ITEMS.filter((i) => i.group === g).map((i) => (
                  <button key={i.id} className={`navitem ${i.id === id ? "on" : ""}`} onClick={() => pick(i)}>{i.title}</button>
                ))}
              </div>
            ))}
          </nav>
          <div className="pomoce-main">
            {item == null && (
              <div className="pomoce-hub">
                {paczki && (
                  <div>
                    <h3>Paczki i moduły</h3>
                    <div className="hubgrid">
                      <div className="hubcard" role="button" tabIndex={0} onClick={() => { onClose(); paczki.install(); }}>
                        <strong>Zainstaluj paczkę…</strong>
                        <span className="muted small">Przekład, słownik lub komentarz z pliku .scrmod.</span>
                      </div>
                      <div className="hubcard" role="button" tabIndex={0} onClick={() => { onClose(); paczki.multi(); }}>
                        <strong>Zainstaluj wiele paczek…</strong>
                        <span className="muted small">Wszystkie paczki z wybranego folderu naraz.</span>
                      </div>
                      <div className="hubcard" role="button" tabIndex={0} onClick={() => { onClose(); paczki.maker(); }}>
                        <strong>Stwórz własną paczkę z pliku…</strong>
                        <span className="muted small">Z eksportu BibleWorks (RTF): nadasz nazwę, skrót i język, a program zrobi paczkę w naszym formacie.</span>
                      </div>
                      <div className="hubcard" role="button" tabIndex={0} onClick={() => { onClose(); paczki.manage(); }}>
                        <strong>Zainstalowane i własne paczki</strong>
                        <span className="muted small">Lista zainstalowanych przekładów (usuwanie) i tworzenie własnych paczek.</span>
                      </div>
                    </div>
                  </div>
                )}
                {pins.some((x) => visible.some((i) => i.id === x)) && (
                  <>
                    <h3>Przypięte</h3>
                    <div className="hubgrid">
                      {pins.map((x) => visible.find((i) => i.id === x)).filter((i): i is Item => !!i).map((i) => (
                        <Card key={i.id} i={i} pinned onOpen={() => pick(i)} onPin={() => togglePin(i.id)} />
                      ))}
                    </div>
                  </>
                )}
                {grupy.map((g) => (
                  <div key={g}>
                    <h3>{GROUP_TITLE[g]}</h3>
                    <div className="hubgrid">
                      {ITEMS.filter((i) => i.group === g).map((i) => (
                        <Card key={i.id} i={i} pinned={pins.includes(i.id)} onOpen={() => pick(i)} onPin={() => togglePin(i.id)} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {item && <div className="pomoce-bar">
              <div>
                <strong>{item.title}</strong>
                <div className="muted small">{item.sub}</div>
              </div>
              <button className={`btn ${pins.includes(item.id) ? "on" : ""}`} onClick={() => togglePin(item.id)} title="Przypnij do przeglądu">{pins.includes(item.id) ? "★ Przypięte" : "☆ Przypnij"}</button>
              {!isModel && !isTable && !isKurs && (
                <div className="pomoce-zoom">
                  {ZOOMS.map((z) => (
                    <button key={z.label} className={`btn ${zoom === z.v ? "on" : ""}`} onClick={() => setZoom(z.v)}>{z.label}</button>
                  ))}
                </div>
              )}
            </div>}
            {item && isKurs ? (
              <Kurs key={item.id} id={item.id === "kurs-gr" ? "grecki" : item.id === "kurs-ar" ? "aramejski" : "hebrajski"} />
            ) : item && isTable ? (
              <div className="pomoce-scroll">{item.id === "kalendarz" ? <KalendarzBiblijny /> : item.id === "swieta" ? <SwietaZydowskie /> : item.id === "os" ? <OsCzasu /> : item.id === "kolo" ? <KalendarzKolowy /> : item.id === "rodowody" ? <Rodowody /> : <Miary />}</div>
            ) : item && isModel ? (
              <iframe key={item.id} className="pomoce-frame" src={item.src} title={item.title} onLoad={onFrameLoad} />
            ) : item ? (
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
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function Card({ i, pinned, onOpen, onPin }: { i: Item; pinned: boolean; onOpen: () => void; onPin: () => void }) {
  return (
    <div className="hubcard" role="button" tabIndex={0} onClick={onOpen} onKeyDown={(e) => e.key === "Enter" && onOpen()}>
      <button className={`hubpin ${pinned ? "on" : ""}`} aria-label={pinned ? "Odepnij" : "Przypnij"} title={pinned ? "Odepnij" : "Przypnij"}
        onClick={(e) => { e.stopPropagation(); onPin(); }}>{pinned ? "★" : "☆"}</button>
      <strong>{i.title}</strong>
      <span className="muted small">{i.sub}</span>
    </div>
  );
}
