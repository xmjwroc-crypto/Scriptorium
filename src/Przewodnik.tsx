// Przewodnik po programie: krótki kurs używania z ilustracjami (schematy okien, nie zrzuty ekranu).
import { useEffect, type ReactNode } from "react";

const L = "var(--line-strong)", S = "var(--surface)", S2 = "var(--surface2)", T = "var(--text)", M = "var(--muted)", A = "var(--accent)";

function Schemat({ children, opis, h = 150 }: { children: ReactNode; opis: string; h?: number }) {
  return (
    <figure className="przew-fig">
      <svg viewBox={`0 0 360 ${h}`} role="img" aria-label={opis} fontFamily="inherit" fontSize="10">{children}</svg>
      <figcaption>{opis}</figcaption>
    </figure>
  );
}

const Okno = () => (
  <Schemat opis="Okno programu: pasek boczny, panel wyszukiwania, tekst, panel analizy i komentarze" h={170}>
    <rect x="2" y="2" width="356" height="166" rx="6" fill={S} stroke={L} />
    <rect x="2" y="2" width="34" height="166" rx="6" fill={S2} stroke={L} />
    {[16, 38, 60, 82, 104, 126].map((y) => <rect key={y} x="9" y={y} width="20" height="14" rx="3" fill="none" stroke={A} />)}
    <text x="19" y="160" fill={M} fontSize="8" textAnchor="middle">pasek</text>
    <rect x="42" y="8" width="84" height="108" rx="4" fill={S2} stroke={L} />
    <text x="84" y="22" fill={T} textAnchor="middle" fontWeight="600">Wyszukiwanie</text>
    <rect x="48" y="30" width="72" height="12" rx="3" fill="none" stroke={L} />
    <rect x="48" y="50" width="72" height="12" rx="3" fill="none" stroke={L} />
    <rect x="48" y="66" width="72" height="12" rx="3" fill="none" stroke={L} />
    <rect x="132" y="8" width="130" height="108" rx="4" fill={S2} stroke={L} />
    <text x="197" y="22" fill={T} textAnchor="middle" fontWeight="600">Tekst Biblii</text>
    {[34, 48, 62, 76, 90].map((y) => <rect key={y} x="140" y={y} width="114" height="6" rx="2" fill={M} opacity=".35" />)}
    <rect x="268" y="8" width="86" height="108" rx="4" fill={S2} stroke={L} />
    <text x="311" y="22" fill={T} textAnchor="middle" fontWeight="600">Analiza słowa</text>
    <rect x="274" y="30" width="74" height="8" rx="2" fill={A} opacity=".4" />
    <rect x="274" y="44" width="74" height="6" rx="2" fill={M} opacity=".35" />
    <rect x="42" y="122" width="312" height="40" rx="4" fill={S2} stroke={L} />
    <text x="198" y="146" fill={T} textAnchor="middle" fontWeight="600">Komentarze do wersetu (dół okna)</text>
  </Schemat>
);

const Uklady = () => {
  const box = (x: number, el: ReactNode, nazwa: string) => (
    <g key={nazwa}>
      <rect x={x} y="8" width="62" height="70" rx="4" fill={S2} stroke={L} />
      {el}
      <text x={x + 31} y="94" fill={T} textAnchor="middle" fontWeight="600">{nazwa}</text>
    </g>
  );
  const lin = (x: number, y: number, w: number) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height="4" rx="2" fill={M} opacity=".4" />;
  return (
    <Schemat opis="Pięć układów tekstu: Pod sobą, Kolumny, Ciągły, Rozdział, Werset" h={104}>
      {box(4, <>{lin(10, 16, 50)}{lin(10, 22, 50)}{lin(10, 34, 50)}{lin(10, 40, 50)}{lin(10, 52, 50)}{lin(10, 58, 50)}</>, "Pod sobą")}
      {box(76, <>{[10, 28, 46].map((x) => <rect key={x} x={x + 66} y="14" width="14" height="56" rx="2" fill={M} opacity=".3" />)}</>, "Kolumny")}
      {box(148, <>{[16, 24, 32, 40, 48, 56, 64].map((y) => lin(154, y, 50))}</>, "Ciągły")}
      {box(220, <>{[16, 26, 36, 46, 56].map((y) => lin(226, y, 50))}</>, "Rozdział")}
      {box(292, <>{lin(298, 36, 50)}<rect x="298" y="30" width="3" height="16" fill={A} /></>, "Werset")}
    </Schemat>
  );
};

const Slowo = () => (
  <Schemat opis="Słowo w tekście: najechanie pokazuje podpowiedź, kliknięcie otwiera panel Analiza" h={120}>
    <rect x="4" y="4" width="200" height="112" rx="5" fill={S2} stroke={L} />
    <text x="14" y="30" fill={T} fontSize="13">Ἐν ἀρχῇ ἦν <tspan fill={A} fontWeight="700" textDecoration="underline">ὁ λόγος</tspan></text>
    <text x="14" y="44" fill={M} fontSize="8">G1722  G746   G1510   G3588 G3056</text>
    <rect x="96" y="52" width="88" height="34" rx="4" fill={S} stroke={L} />
    <text x="102" y="66" fill={T} fontSize="9">λόγος · G3056</text>
    <text x="102" y="78" fill={M} fontSize="8">podpowiedź po najechaniu</text>
    <path d="M206 40h40" stroke={A} strokeWidth="2" markerEnd="url(#gr)" />
    <defs><marker id="gr" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8z" fill={A} /></marker></defs>
    <rect x="250" y="4" width="106" height="112" rx="5" fill={S2} stroke={L} />
    <text x="303" y="20" fill={T} textAnchor="middle" fontWeight="600">Analiza</text>
    <text x="258" y="38" fill={T}>lemat: λόγος</text>
    <text x="258" y="52" fill={T}>Strong: G3056</text>
    <text x="258" y="66" fill={T}>rozbiór gramatyczny</text>
    <text x="258" y="80" fill={T}>hasła słowników</text>
  </Schemat>
);

const DwaKlik = () => (
  <Schemat opis="Dwukrotne kliknięcie słowa uruchamia wyszukiwanie; wielka litera otwiera też mapę lub onomastykon" h={110}>
    <rect x="4" y="4" width="170" height="102" rx="5" fill={S2} stroke={L} />
    <text x="12" y="34" fill={T} fontSize="12">… doszedł do <tspan fill={A} fontWeight="700">Betlejem</tspan></text>
    <text x="12" y="52" fill={M} fontSize="9">dwukrotne kliknięcie</text>
    <path d="M178 40h24" stroke={A} strokeWidth="2" />
    <rect x="206" y="4" width="70" height="46" rx="5" fill={S2} stroke={L} />
    <text x="241" y="20" fill={T} textAnchor="middle" fontWeight="600">Wyszukiwanie</text>
    <text x="241" y="36" fill={M} textAnchor="middle" fontSize="9">wszystkie trafienia</text>
    <rect x="282" y="4" width="74" height="46" rx="5" fill={S2} stroke={L} />
    <text x="319" y="20" fill={T} textAnchor="middle" fontWeight="600">Mapa</text>
    <text x="319" y="36" fill={M} textAnchor="middle" fontSize="9">lub imię w onomastykonie</text>
    <text x="206" y="74" fill={M} fontSize="9">Słowo z małej litery: tylko wyszukiwanie.</text>
    <text x="206" y="88" fill={M} fontSize="9">Z wielkiej litery: także miejsce na mapie albo hasło o imieniu.</text>
  </Schemat>
);

const Notatki = () => (
  <Schemat opis="Numer wersetu otwiera menu: kolor podkreślenia, zakładka, notatka" h={110}>
    <rect x="4" y="4" width="200" height="102" rx="5" fill={S2} stroke={L} />
    <text x="12" y="30" fill={T}><tspan fill={A} fontWeight="700" fontSize="9">16</tspan> Tak bowiem Bóg umiłował świat…</text>
    <path d="M208 22h22" stroke={A} strokeWidth="2" />
    <rect x="234" y="6" width="122" height="96" rx="5" fill={S} stroke={L} />
    <text x="242" y="22" fill={T} fontWeight="600">Kolor, zakładka, notatka</text>
    {["#e8c84a", "#7cc47c", "#6aa7e0", "#d98ab8"].map((c, i) => <circle key={c} cx={248 + i * 22} cy="38" r="7" fill={c} />)}
    <text x="242" y="62" fill={T}>Bez koloru</text>
    <text x="242" y="76" fill={T}>Zakładka</text>
    <text x="242" y="90" fill={T}>Notatka</text>
  </Schemat>
);

type Rozdz = { id: string; tytul: string; tresc: ReactNode; rys?: ReactNode };

const ROZDZIALY: Rozdz[] = [
  {
    id: "okno", tytul: "1. Okno programu", rys: <Okno />,
    tresc: (
      <>
        <p>Po lewej jest <b>pasek boczny</b> z przyciskami: Biblia, panel wyszukiwania, Słowniki, Onomastykon, Plany, Notatki, Biblioteka (apokryfy), Mapy, Dodatki i Ustawienia. Pozostałe panele możesz przesuwać za uchwyty między nimi i zwijać.</p>
        <p>Środek zajmuje <b>tekst Biblii</b>. Po prawej jest panel <b>Analiza słowa</b>, a pod tekstem <b>Komentarze</b> do wybranego wersetu (najpierw włącz zestaw komentarzy w zakładce „Słowniki i komentarze”). Panele włączasz i wyłączasz w górnej wstążce, w zakładce <i>Panele</i>.</p>
      </>
    ),
  },
  {
    id: "nawigacja", tytul: "2. Poruszanie się po tekście",
    tresc: (
      <ul>
        <li>U góry wybierasz <b>księgę, rozdział i werset</b>. Strzałki obok przechodzą do poprzedniego lub następnego rozdziału.</li>
        <li><b>Alt+←</b> i <b>Alt+→</b> działają jak w przeglądarce: wstecz i dalej po odwiedzonych miejscach. Lista <b>Ostatnio czytane</b> zapamiętuje ostatnie rozdziały.</li>
        <li><b>Ctrl+K</b> (na Macu Cmd+K) ustawia kursor w górnym polu szukania.</li>
        <li>Okno <b>Wybór miejsca</b> pokazuje księgi, rozdziały i wersety w siatkach liczb.</li>
      </ul>
    ),
  },
  {
    id: "uklady", tytul: "3. Układy tekstu i przekłady", rys: <Uklady />,
    tresc: (
      <>
        <ul>
          <li><b>Pod sobą</b>: werset pod wersetem we wszystkich wybranych przekładach.</li>
          <li><b>Kolumny</b>: 2–3 przekłady obok siebie, do porównania.</li>
          <li><b>Ciągły</b>: przewijanie przez kolejne rozdziały. <b>Rozdział</b>: cały rozdział jednym przekładem. <b>Werset</b>: pojedynczy werset.</li>
        </ul>
        <p>Przekłady wybierasz w oknie <b>Przekłady</b> (przycisk <i>Kolejność i zestawy…</i>): zaznaczasz pola, przeciągasz za ⠿ albo używasz strzałek, a ulubione zestawy zapisujesz pod nazwą. Ołówek ✎ przy przekładzie pozwala nadać <b>własną krótszą nazwę</b>.</p>
      </>
    ),
  },
  {
    id: "slowo", tytul: "4. Słowo po słowie: Strong i morfologia", rys: <Slowo />,
    tresc: (
      <>
        <p>W tekstach hebrajskich i greckich z rozbiorem (np. OSHB, SBLGNT) <b>najechanie</b> na słowo pokazuje podpowiedź, a <b>kliknięcie</b> otwiera panel <b>Analiza</b>: lemat, numer Stronga, rozbiór gramatyczny po polsku, kod morfologii i hasła z włączonych słowników.</p>
        <p>Przyciski <b>Strong</b> i <b>Morfologia</b> nad tekstem pokazują numery i kody pod każdym słowem.</p>
      </>
    ),
  },
  {
    id: "szukanie", tytul: "5. Wyszukiwanie", rys: <DwaKlik />,
    tresc: (
      <>
        <ul>
          <li><b>Słowo</b>: wpisz słowo i naciśnij Enter. Program podpowiada słowa z przekładu. Opcja <i>Początek słowa</i> znajdzie wszystkie formy zaczynające się tak samo (np. „Bo” znajdzie Bóg, Boga, Bogiem).</li>
          <li><b>Dwukrotne kliknięcie</b> słowa w tekście wstawia je do wyszukiwarki i szuka w przekładzie, z którego pochodzi. Gdy słowo zaczyna się wielką literą, program otwiera także <b>mapę miejsca</b> albo hasło <b>onomastykonu</b> o danym imieniu.</li>
          <li><b>Strong / lemat / morfologia</b>: w OSHB i SBLGNT wpisz numer Stronga (np. G3056, H430) albo lemat, a opcjonalnie początek kodu morfologii. Znajdziesz wszystkie formy słowa, a pod wersetem zobaczysz trafione słowo.</li>
          <li><b>Paralele ewangeliczne</b>: gdy czytasz Mt, Mk, Łk lub J, nad wynikami pojawia się ramka z odpowiednikami perykopy w pozostałych ewangeliach.</li>
        </ul>
      </>
    ),
  },
  {
    id: "notatki", tytul: "6. Notatki, zakładki i podkreślenia", rys: <Notatki />,
    tresc: (
      <>
        <p>Kliknij <b>numer wersetu</b>: w menu wybierasz jeden z czterech kolorów podkreślenia, zakładkę albo własną notatkę (otwiera się w panelu po prawej i zapisuje się sama). Przycisk <b>Notatki</b> na pasku bocznym otwiera listę wszystkiego, co zaznaczyłeś, z wyszukiwaniem i filtrami.</p>
        <p>Notatki są w osobnym pliku na Twoim komputerze. Przyciski <b>Eksport</b> i <b>Import</b> w oknie Notatki zapisują je do pliku i wczytują z niego, np. na drugi komputer.</p>
      </>
    ),
  },
  {
    id: "kopiowanie", tytul: "7. Kopiowanie tekstu",
    tresc: (
      <>
        <p>Zaznacz fragment i skopiuj (Ctrl+C). Wklejony do Worda lub Dokumentów Google tekst zachowuje <b>czcionki hebrajskie i greckie</b>. W <i>Ustawieniach</i> wybierzesz czcionki do eksportu oraz opcję <b>Kopiuj z referencjami</b>, która dopisuje na końcu odnośnik, np. (Mt 1,3-5).</p>
        <p>Jeśli Word na Windows ignoruje czcionki: <i>Plik → Opcje → Zaawansowane → Wycinanie, kopiowanie i wklejanie → Zachowaj formatowanie źródłowe</i>.</p>
      </>
    ),
  },
  {
    id: "slowniki", tytul: "8. Słowniki, komentarze i Onomastykon",
    tresc: (
      <ul>
        <li>W zakładce <b>Słowniki i komentarze</b> włączasz słowniki (ich hasła pokazują się w panelu Analiza) i zestawy komentarzy (pokazują się pod tekstem).</li>
        <li><b>Onomastykon</b> to indeks imion i nazw biblijnych. Otworzysz go przyciskiem na pasku bocznym albo dwukrotnym kliknięciem imienia w tekście.</li>
      </ul>
    ),
  },
  {
    id: "mapy", tytul: "9. Mapy i dodatki",
    tresc: (
      <ul>
        <li><b>Mapy</b>: mapy wędrówek (Abraham, Wyjście, podróże Pawła), królestwa i Ziemi Świętej, z powiększaniem i przeciąganiem.</li>
        <li><b>Dodatki</b>: modele 3D (Namiot Spotkania, Ziemia Święta, Świątynia, dom z Kafarnaum, strój arcykapłana), tabele (miary, wagi i monety, kalendarz biblijny, święta, <b>oś czasu</b>, <b>kalendarz kołowy</b>), kursy hebrajskiego, greckiego i aramejskiego oraz zarządzanie paczkami. Ulubione pozycje możesz przypiąć gwiazdką.</li>
        <li><b>Synopsa</b> (przycisk na wstążce) pokazuje cztery ewangelie obok siebie, perykopa po perykopie.</li>
        <li><b>Plany czytania</b>: wybierz plan, rozpocznij go i odhaczaj kolejne dni.</li>
        <li><b>Biblioteka</b> zawiera księgi apokryfów i deuterokanoniczne.</li>
      </ul>
    ),
  },
  {
    id: "paczki", tytul: "10. Własne przekłady i paczki",
    tresc: (
      <ul>
        <li><b>Zainstaluj paczkę</b>: w Dodatkach wskaż plik .scrmod z przekładem, słownikiem lub komentarzem. Można też zainstalować wiele paczek z folderu.</li>
        <li><b>Stwórz własną paczkę z pliku</b>: z eksportu BibleWorks (plik RTF). Podajesz nazwę, skrót i język, a program zapisuje paczkę w swoim formacie.</li>
        <li>Przekłady z nowoczesnych, chronionych tłumaczeń oznaczaj jako prywatne (tylko do własnego użytku).</li>
      </ul>
    ),
  },
  {
    id: "ustawienia", tytul: "11. Ustawienia",
    tresc: <p>W <b>Ustawieniach</b> zmienisz motyw jasny lub ciemny, tło okna tekstu, czcionki i rozmiary w oknie tekstu, w panelach wyszukiwania i analizy oraz czcionki do eksportu. W oknie „O programie” sprawdzisz też licencje tekstów i zaktualizujesz program.</p>,
  },
];

export default function Przewodnik({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal przew" role="dialog" aria-modal="true" aria-label="Przewodnik po programie">
        <div className="modal-head">
          <strong>Przewodnik po programie</strong>
          <button className="btn" onClick={onClose}>Zamknij</button>
        </div>
        <div className="przew-body">
          <nav className="przew-toc" aria-label="Spis treści">
            {ROZDZIALY.map((r) => <a key={r.id} href={`#przew-${r.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(`przew-${r.id}`)?.scrollIntoView({ block: "start" }); }}>{r.tytul}</a>)}
          </nav>
          <div className="przew-tekst">
            <p className="muted small">Krótki kurs pokazujący, jak swobodnie korzystać z programu. Ilustracje to uproszczone schematy okien.</p>
            {ROZDZIALY.map((r) => (
              <section key={r.id} id={`przew-${r.id}`}>
                <h3>{r.tytul}</h3>
                {r.rys}
                {r.tresc}
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
