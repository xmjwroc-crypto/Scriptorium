// Dziennik zmian pokazywany po aktualizacji i w oknie „O programie”.
// Nowy wpis dodaj NA POCZĄTKU listy (najnowsza wersja pierwsza) przy każdym wydaniu.
export type Wydanie = { wersja: string; data: string; punkty: string[] };

export const CO_NOWEGO: Wydanie[] = [
  {
    wersja: "3.7.3",
    data: "2027-01-01",
    punkty: [
      "Słowo życia: w górnym pasku, między wyszukiwarką a przyciskiem „Analiza”, codziennie pojawia się inny krótki werset z myślą, zachętą lub napomnieniem. Werset jest ten sam przez cały dzień, a kliknięcie przenosi do niego w czytniku. Tekst pochodzi z Twojego polskiego przekładu.",
      "Słowo życia można wyłączyć w Ustawieniach (sekcja „Słowo życia”).",
    ],
  },
  {
    wersja: "3.7.2",
    data: "2026-12-31",
    punkty: [
      "Słowniki: gdy słowo nie ma numeru Stronga (zdarza się w tekście greckim), program szuka hasła po jego postaci słownikowej (lemacie). Dzięki temu słowniki działają także dla tych słów, a słowniki bez numerów Stronga, np. grecko-polski Popowskiego (paczka prywatna), pokazują się w analizie.",
      "W oknie „Słowniki i komentarze” strzałki ↑ ↓ zmieniają kolejność słowników; ta sama kolejność obowiązuje w „Analizie słowa”.",
      "Fiszki (grecki i hebrajski): czcionka sama dopasowuje się do rozmiaru karty, więc nawet długie tłumaczenia mieszczą się w całości.",
      "Polskie tłumaczenie komentarzy Jana Chryzostoma do wszystkich czterech Ewangelii (Mateusza, Marka, Łukasza i Jana) jest już kompletne.",
    ],
  },
  {
    wersja: "3.7.1",
    data: "2026-12-30",
    punkty: [
      "Przełączniki Strong, Morfologia i Interlinear są teraz suwakami, w jednym rzędzie pod paskiem czytnika. Ten rząd ma stałe miejsce w każdym układzie, więc przyciski nie skaczą przy zmianie widoku (Pod sobą, Kolumny, Ciągły).",
      "Panel „Analiza słowa”: każdy słownik (Strong, Dodson, Thayer i inne) ma osobny, wyraźnie oddzielony kontener z nagłówkiem.",
      "Koniec z przesuwaniem się wnętrza okna przy przewijaniu gładzikiem dwoma palcami: przewijają się tylko panele z tekstem.",
      "Polskie tłumaczenia komentarzy Ojców Kościoła: Orygenes do Księgi Wyjścia, Kapłańskiej, Liczb i Powtórzonego Prawa oraz Jan Chryzostom do Ewangelii Mateusza (rozdziały 1–22; resztę Ewangelii dodamy w kolejnych wydaniach).",
    ],
  },
  {
    wersja: "3.7.0",
    data: "2026-12-30",
    punkty: [
      "Widok interlinearny: pod każdym słowem tekstu hebrajskiego (Stary Testament) i greckiego (Nowy Testament) pojawia się polskie tłumaczenie słowa oraz skrócony kod gramatyczny. Pełny opis kodu pokazuje się po najechaniu myszą. Włączany przyciskiem „Interlinear” obok Stronga i Morfologii.",
      "Tekst grecki jest czytany od lewej do prawej, hebrajski od prawej do lewej. Bez transliteracji i numerów Stronga, żeby nie zasłaniały tłumaczenia (numery Stronga są w tekście oryginalnym).",
      "Glosy (5088 greckich i 8632 hebrajskich haseł) to krótkie znaczenia słownikowe, nie tłumaczenie kontekstowe. Przy hebrajskim przedrostki (i, w, do, jak, z, rodzajnik) i końcówki zaimkowe są dodawane automatycznie.",
      "Słownik Thayera (1889, po angielsku, 5521 haseł) obok Stronga, Dodsona i Abbotta-Smitha. Hasła są powiązane numerami Stronga, a odnośniki do wersetów klikalne. Włączany w panelu słowników.",
      "Polskie tłumaczenia komentarzy Ojców Kościoła do Księgi Rodzaju (Ambroży i Orygenes) oraz do Księgi Wyjścia, Kapłańskiej, Liczb i Powtórzonego Prawa (Jan Chryzostom, Augustyn, Hieronim, Tomasz z Akwinu i Ambroży). Przełącznik „PL” w widoku komentarza pokazuje oryginał angielski obok tłumaczenia.",
      "Fiszki greckie: poprawione działanie przycisku „Sprawdź” i układ strony w oknie Pomocy. W Kursach fiszki są teraz pod kursami (po aramejskim).",
    ],
  },
  {
    wersja: "3.6.1",
    data: "2026-12-29",
    punkty: [
      "Fiszki ze słownictwa hebrajskiego (T. Lambdin) i greckiego NT (A. Piwowar) z aplikacji Biblos: Pomoce → Kursy. Nauka według lekcji, powtórki, quiz, archiwum i statystyki. Słownictwo w wersji poprawionej.",
      "Okna Odnośniki krzyżowe, Statystyki, Teczki i Plany czytania: poprawione marginesy i wygląd pól, tekst nie dotyka już krawędzi.",
    ],
  },
  {
    wersja: "3.6.0",
    data: "2026-12-28",
    punkty: [
      "Odnośniki krzyżowe (przycisk „Odnośniki” na bocznym pasku): dla bieżącego wersetu lista miejsc, do których odsyła, i miejsc, które odsyłają do niego, z tekstem wersetu. Dane z OpenBible.info (CC BY 4.0).",
      "Statystyka słownictwa (przycisk „Statystyki”): ile razy słowo, numer Stronga lub lemat występuje w poszczególnych księgach (wykres), i w którym przekładzie najczęściej.",
      "Plany czytania: własne plany z dowolnym zakresem ksiąg i liczbą dni oraz przypomnienie o dzisiejszym czytaniu przy starcie programu.",
      "Teczki kazań i homilii (przycisk „Teczki”): konspekt i miejsca biblijne do jednego tematu, z kopiowaniem razem z tekstem wersetów.",
      "Rodowody w formie grafik (Pomoce → Tabele): od Adama do Abrahama, od Abrahama do Jezusa według Mt 1 i dwunastu synów Jakuba.",
      "Dwa nowe modele 3D: Świątynia Salomona i Świątynia Zorobabela. Razem z Namiotem Spotkania i Świątynią Heroda tworzą komplet.",
    ],
  },
  {
    wersja: "3.5.0",
    data: "2026-12-28",
    punkty: [
      "Komentarze Ojców Kościoła po polsku: do Księgi Rodzaju dochodzą tłumaczenia trzech autorów: Augustyna z Hippony (680 komentarzy), Hieronima (498) i Tomasza z Akwinu (83). Razem z Janem Chryzostomem to ponad 1600 przetłumaczonych komentarzy. Tłumaczenie maszynowe, oryginał angielski zawsze obok.",
      "Tłumaczenia instalują się same przy pierwszym uruchomieniu (kilkanaście sekund); przełącznik „PL” w nagłówku panelu komentarzy ukrywa je, jeśli ich nie chcesz.",
      "Kolejne księgi i autorzy (Ambroży, Orygenes, Księgi Wyjścia – Powtórzonego Prawa) będą dochodzić w następnych aktualizacjach, gdy tłumaczenia zostaną ukończone.",
    ],
  },
  {
    wersja: "3.4.0",
    data: "2026-12-27",
    punkty: [
      "Komentarze po polsku: pierwszy przetłumaczony autor, Jan Chryzostom do Księgi Rodzaju (377 komentarzy, tłumaczenie maszynowe). Dodaje się sam przy pierwszym uruchomieniu.",
      "Nowy widok komentarzy: oryginał angielski po lewej, tłumaczenie polskie po prawej (w wąskim panelu kolumny układają się jedna pod drugą). Przełącznik „PL” w nagłówku panelu pozwala ukryć tłumaczenie.",
      "Księgi deuterokanoniczne w oknie wyboru księgi należą do Starego Testamentu, jak w Biblii katolickiej. Warianty (Tb, Joz, Sdz z kodeksów, Prolog Syracha, List Jeremiasza, Zuzanna, Bel i Smok) stoją obok swoich ksiąg.",
      "Synopsa przeniesiona z górnego paska na boczny pasek.",
    ],
  },
  {
    wersja: "3.3.0",
    data: "2026-12-26",
    punkty: [
      "Przewodnik po programie (O programie → Przewodnik po programie): krótki kurs z ilustracjami. Układy tekstu, Strong i morfologia, wyszukiwanie, dwukrotne kliknięcie słowa, notatki, kopiowanie do Worda, mapy i dodatki, własne paczki.",
      "Nowy przekład: Uwspółcześniona Biblia Gdańska (UBG, © 2018 Fundacja Wrota Nadziei, licencja CC BY-ND 4.0). Dodaje się sama przy pierwszym uruchomieniu; możesz ją usunąć w oknie Paczki.",
      "Biblia Gdańska: uzupełniono brakujące wersety Ap 22,6–21.",
      "Własne nazwy przekładów: w oknie Przekłady kliknij ołówek ✎ przy przekładzie i wpisz krótszą nazwę. Pusta nazwa przywraca oryginalną.",
      "Okno Przekłady: przekłady oryginalne podzielone na Hebrajskie i aramejskie oraz Greckie.",
      "Stwórz własną paczkę z pliku RTF (eksport z BibleWorks): nowy kafelek w Dodatkach i przycisk w oknie Przekłady.",
      "Usuwanie wielu paczek naraz: w oknie Paczki przycisk „Zaznacz kilka”.",
    ],
  },
  {
    wersja: "3.2.0",
    data: "2026-12-26",
    punkty: [
      "Oś czasu w Dodatkach: dziesięć epok biblijnych w kolorach, od patriarchów po czasy Jezusa i Kościoła, ze skalą nieliniową. Przełącznik chronologii Wyjścia (wczesna 1446, późna ok. 1260). Kliknięcie daty pokazuje, co działo się wokół niej.",
      "Kalendarz kołowy w Dodatkach: dwanaście miesięcy na kole, z porami roku i świętami.",
      "Plany czytania (przycisk „Plany”): cała Biblia w roku, Nowy Testament w 90 dni, cztery Ewangelie, Psalmy, Pięcioksiąg. Postęp zapisuje się na twoim komputerze.",
      "Paralele ewangeliczne w panelu wyszukiwania: przy wersecie z Mt, Mk, Łk lub J pokazują odpowiadające mu miejsca w pozostałych ewangeliach (według Synopsy).",
      "Wyszukiwanie po numerze Stronga, lemacie i kodzie morfologii (w OSHB i SBLGNT): przycisk „Strong / lemat / morfologia” w panelu wyszukiwania.",
    ],
  },
  {
    wersja: "3.1.0",
    data: "2026-12-26",
    punkty: [
      "Notatki, zakładki i podkreślenia: kliknij numer wersetu (lub jego odnośnik), żeby zaznaczyć go jednym z czterech kolorów, dodać zakładkę albo własną notatkę. Notatka otwiera się w panelu po prawej.",
      "Nowe okno „Notatki” w pasku bocznym: wszystkie notatki, zakładki i podkreślenia z wyszukiwaniem, filtrami i przejściem do wersetu.",
      "Notatki są zapisane na twoim komputerze w osobnym pliku notatki.db (aktualizacje programu go nie ruszają, nie trafia do instalatora ani paczek). Eksport i import do pliku JSON pozwalają przenieść je na inny komputer.",
    ],
  },
  {
    wersja: "3.0.6",
    data: "2026-12-26",
    punkty: [
      "Historia miejsc: przyciski Wstecz i Dalej (także Alt+← i Alt+→) oraz lista „Ostatnio czytane” obok wyboru księgi.",
      "Ustawienia: podpowiedź, jak ustawić Worda, żeby po wklejeniu zachował czcionkę i rozmiar z programu.",
    ],
  },
  {
    wersja: "3.0.5",
    data: "2026-12-25",
    punkty: [
      "Układ Kolumny: przekład w każdej kolumnie wybierasz w górnym pasku (listy Kolumna 1, 2, 3) oraz liczbę kolumn (2 lub 3).",
      "Wąskie okna: pasek narzędzi zawija się zamiast ucinać przyciski, przy małym oknie etykiety układów zamieniają się w ikony, a pasek boczny chowa podpisy przy niskim oknie.",
    ],
  },
  {
    wersja: "3.0.4",
    data: "2026-12-23",
    punkty: [
      "Kopiowanie: rozmiar czcionki z Ustawień działa także dla hebrajskiego w Wordzie (Word czyta dla pism od prawej osobny rozmiar „dla złożonych pism”).",
      "Kopiowanie: zaznaczenie wewnątrz jednego wersetu greckiego lub hebrajskiego dostaje czcionkę i rozmiar swojego pisma (wcześniej brało ustawienia polskiego tekstu).",
    ],
  },
  {
    wersja: "3.0.3",
    data: "2026-12-23",
    punkty: [
      "Słowniki i komentarze oraz Paczki otwierają się teraz jako okna w nowym stylu (bez starej wstążki).",
      "Dodatki: instalacja paczek jest na górze przeglądu.",
      "Kopiowanie działa z całego programu (także z wyników wyszukiwania i komentarzy), z czcionkami z Ustawień; w Ustawieniach jest przycisk „Skopiuj próbkę do schowka” do sprawdzenia wklejania w Wordzie.",
    ],
  },
  {
    wersja: "3.0.2",
    data: "2026-12-23",
    punkty: [
      "Kopiowanie tekstu z okna czytania używa teraz czcionek i rozmiarów z Ustawień („Czcionki do eksportu”): osobno dla greki, hebrajskiego i polskiego.",
      "Wybór miejsca: osobne przyciski księgi, rozdziału i wersetu (każdy otwiera od razu właściwy krok). Strzałki ‹ › przeskakują o werset, a « » o rozdział.",
      "Okno Przekłady: poprawione nakładające się napisy i dodany przycisk „Dodaj paczkę…”. Dodatki mają karty instalacji paczek, a ikona „Onomastykon” ma pełną nazwę.",
    ],
  },
  {
    wersja: "3.0.1",
    data: "2026-12-23",
    punkty: [
      "Górny pasek zamiast wstążki z zakładkami: wyszukiwarka (Ctrl K) oraz przyciski Analiza, Komentarze i Synopsa. Reszta funkcji jest na pasku bocznym (dodano Przekłady, Słowniki i Imiona).",
      "Nowe okno Przekłady: lista z polami wyboru i filtrami (polskie, ze Strongiem, moje), kolejność wyświetlania przeciąganiem oraz zestawy jako przyciski; zmiany po kliknięciu „Zastosuj”.",
    ],
  },
  {
    wersja: "3.0.0",
    data: "2026-12-23",
    punkty: [
      "Nowy wygląd: papierowa paleta z granatowym akcentem w jasnym motywie i grafit ze złotem w ciemnym, czcionki Source Serif 4 i Inter oraz pasek boczny (Biblia, Szukaj, Słowniki, Biblioteka, Mapy, Dodatki, Ustawienia).",
      "Układy czytania: Pod sobą (domyślny), Kolumny (2–3 przekłady obok siebie), Ciągły, Rozdział i Werset w jednym przełączniku.",
      "Nowe okno wyboru księgi, rozdziału i wersetu oraz menedżer przekładów: kolejność przeciąganiem, zestawy przekładów zapisywane pod własną nazwą.",
      "Przełączniki Strong i Morfologia: numery Stronga i kody morfologiczne pod słowami greckimi i hebrajskimi.",
      "Biblioteka apokryfów: kategorie, wyszukiwanie, filtr języka oraz własne kategorie i ręczna kolejność dzieł.",
      "Centrum Dodatków: modele 3D, tabele i zestawienia, kursy oraz paczki, z przypinaniem ulubionych gwiazdką. Mapy mają własną ikonę na pasku bocznym.",
      "Ustawienia: tło okna tekstu (papier jasny, pergamin, papirus, sepia, szare) oraz „Kopiuj z referencjami”: skopiowany werset lub fragment dostaje na końcu odnośnik, np. (Mt 1,3-5).",
    ],
  },
  {
    wersja: "2.5.0",
    data: "2026-12-23",
    punkty: [
      "Nowy Onomastykon (zakładka na górnym pasku): ok. 2700 imion i nazw miejscowości biblijnych z polskimi znaczeniami (Hitchcock, 1869), formami hebrajskimi i greckimi, numerami Stronga i odnośnikami do wersetów. Wyszukiwarka, układ alfabetyczny, filtr osoby / miejsca.",
      "Dwukrotne kliknięcie najważniejszych imion w polskim tekście (np. Jezus, Paweł, Mojżesz, także w odmianie) otwiera ich hasło w onomastykonie. Miejscowości nadal otwierają mapę.",
    ],
  },
  {
    wersja: "2.4.3",
    data: "2026-12-22",
    punkty: [
      "Naprawiono błąd „n.a.at is not a function” przy starcie na starszych systemach macOS (11 i starsze Safari).",
    ],
  },
  {
    wersja: "2.4.2",
    data: "2026-12-21",
    punkty: [
      "Nowy model 3D: Ziemia Święta w czasach Jezusa (lot, spacer, wysokości, poziomice, regiony, szlaki z profilem i miejsca z Ewangelii).",
      "Nowy model 3D: Namiot Spotkania (Przybytek) według Wj 25–40: okrycia, przekrój, Arka, obóz pokoleń, dzień i noc.",
      "Okno „Co nowego”: po aktualizacji program pokazuje zmiany w nowej wersji (można je też otworzyć przyciskiem „Co nowego” obok „O programie”).",
    ],
  },
  {
    wersja: "2.4.1",
    data: "2026-12-21",
    punkty: [
      "Synopsa czterech ewangelii: Mt | Mk | Łk | J obok siebie, 359 perykop (przycisk na wstążce Narzędzia główne). Panele boczne zwijają się automatycznie.",
    ],
  },
  {
    wersja: "2.4.0",
    data: "2026-12-21",
    punkty: [
      "Pomoce: Kalendarz biblijny (żydowski) z odpowiednikami w kalendarzu współczesnym oraz tabela świąt żydowskich ze świętami pielgrzymkowymi.",
      "Pomoce: nowe mapy w tym samym stylu: wędrówka Abrahama oraz trzy podróże misyjne św. Pawła i podróż do Rzymu.",
      "Mapa miejsc (dwukrotne kliknięcie nazwy w tekście): dokładniejszy brzeg, więcej rzek, jezior i etykiet mórz, siatka i podziałka, lepszy dobór miejsc w tle.",
      "Mapa miejsc: jednolite polskie nazwy w mianowniku, bez angielskich.",
    ],
  },
];

const num = (v: string) => v.split(".").map((x) => parseInt(x, 10) || 0);
/** >0, gdy a jest nowsza niż b */
export function porownaj(a: string, b: string): number {
  const x = num(a), y = num(b);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] ?? 0) - (y[i] ?? 0);
    if (d) return d;
  }
  return 0;
}

/** Wydania nowsze niż ostatnio widziane, ale nie nowsze niż bieżąca wersja programu. */
export function wydaniaDoPokazania(obecna: string, ostatnio: string | null): Wydanie[] {
  return CO_NOWEGO.filter((w) => porownaj(w.wersja, obecna) <= 0 && (ostatnio === null || porownaj(w.wersja, ostatnio) > 0));
}
