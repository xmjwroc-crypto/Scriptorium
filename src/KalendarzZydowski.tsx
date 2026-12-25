// Pomoce: kalendarz biblijny (żydowski) oraz święta żydowskie.

type Miesiac = {
  rel: number;      // numer w roku religijnym (od Nisan)
  cyw: number;      // numer w roku cywilnym (od Tiszri)
  stary: string;    // nazwa przedwygnaniowa (kanaanejska), jeśli jest
  nazwa: string;    // nazwa po wygnaniu babilońskim
  dni: string;
  wspolczesny: string;
  uwagi: string;
};

export const MIESIACE: Miesiac[] = [
  { rel: 1, cyw: 7, stary: "Abib (Wj 13,4; Pwt 16,1)", nazwa: "Nisan (Ne 2,1; Est 3,7)", dni: "30", wspolczesny: "marzec – kwiecień", uwagi: "Początek roku religijnego. 14 Pascha, 15–21 Przaśniki. Dojrzewanie jęczmienia, „późny deszcz”." },
  { rel: 2, cyw: 8, stary: "Ziw (1 Krl 6,1.37)", nazwa: "Ijjar", dni: "29", wspolczesny: "kwiecień – maj", uwagi: "Żniwa jęczmienia. Miesiąc rozpoczęcia budowy świątyni Salomona." },
  { rel: 3, cyw: 9, stary: "—", nazwa: "Siwan (Est 8,9)", dni: "30", wspolczesny: "maj – czerwiec", uwagi: "Żniwa pszenicy. 6 Siwan – Szawuot (Pięćdziesiątnica)." },
  { rel: 4, cyw: 10, stary: "—", nazwa: "Tammuz", dni: "29", wspolczesny: "czerwiec – lipiec", uwagi: "Upały, dojrzewanie winogron. 17 Tammuz – post (Za 8,19). Por. kult Tammuza: Ez 8,14." },
  { rel: 5, cyw: 11, stary: "—", nazwa: "Aw (Av)", dni: "30", wspolczesny: "lipiec – sierpień", uwagi: "Zbiór fig i winogron. 9 Aw – post, pamiątka zburzenia świątyni (586 p.n.e. i 70 r. n.e.); Za 7,3.5." },
  { rel: 6, cyw: 12, stary: "—", nazwa: "Elul (Ne 6,15)", dni: "29", wspolczesny: "sierpień – wrzesień", uwagi: "Zbiór daktyli, fig i oliwek. Mur Jerozolimy ukończony 25 Elul (Ne 6,15)." },
  { rel: 7, cyw: 1, stary: "Etanim (1 Krl 8,2)", nazwa: "Tiszri", dni: "30", wspolczesny: "wrzesień – październik", uwagi: "Początek roku cywilnego. 1 Rosz ha-Szana, 10 Jom Kippur, 15–21 Sukkot, 22 Szemini Aceret. Początek „wczesnego deszczu” i orki." },
  { rel: 8, cyw: 2, stary: "Bul (1 Krl 6,38)", nazwa: "Marcheszwan (Cheszwan)", dni: "29 lub 30", wspolczesny: "październik – listopad", uwagi: "Siew zbóż, pora deszczowa. Miesiąc ukończenia świątyni Salomona." },
  { rel: 9, cyw: 3, stary: "—", nazwa: "Kislew (Ne 1,1; Za 7,1)", dni: "29 lub 30", wspolczesny: "listopad – grudzień", uwagi: "Początek zimy. 25 Kislew – Chanuka (1 Mch 4,52)." },
  { rel: 10, cyw: 4, stary: "—", nazwa: "Tewet (Est 2,16)", dni: "29", wspolczesny: "grudzień – styczeń", uwagi: "Pełnia zimy, możliwy śnieg. 10 Tewet – post (początek oblężenia Jerozolimy; Ez 24,1–2)." },
  { rel: 11, cyw: 5, stary: "—", nazwa: "Szewat (Za 1,7)", dni: "30", wspolczesny: "styczeń – luty", uwagi: "Kwitną drzewa migdałowe. Koniec okresu opadów." },
  { rel: 12, cyw: 6, stary: "—", nazwa: "Adar (Est 3,7)", dni: "29", wspolczesny: "luty – marzec", uwagi: "14 (15) Adar – Purim. W roku przestępnym dodatkowy miesiąc Adar II (Adar I ma 30 dni)." },
];

type Swieto = {
  nazwa: string;
  hebr: string;
  tlumaczenie: string;
  data: string;
  funkcja: string;
  podstawa: string;
  pielgrzymkowe?: boolean;
};

const SWIETA: Swieto[] = [
  { nazwa: "Pascha", hebr: "Pesach", tlumaczenie: "„przejście, ominięcie” (Pan ominął domy Izraelitów)", data: "14 Nisan (wieczorem rozpoczyna się 15)", funkcja: "Pamiątka wyjścia z Egiptu i ocalenia pierworodnych. Za Świątyni: ofiara baranka paschalnego w Jerozolimie i spożycie go wieczorem w gronie rodziny. Dziś: seder – wieczerza z przaśnym chlebem, gorzkimi ziołami, winem i opowieścią o wyjściu (haggada).", podstawa: "Wj 12; Kpł 23,5; Lb 28,16; Pwt 16,1–8", pielgrzymkowe: true },
  { nazwa: "Święto Przaśników", hebr: "Chag ha-Macot", tlumaczenie: "„święto chlebów niekwaszonych”", data: "15–21 Nisan", funkcja: "Siedem dni jedzenia samego przaśnego chleba i usunięcia kwasu z domu. Pierwszy i siódmy dzień to święte zgromadzenie bez pracy. W praktyce zlewa się z Paschą w jedno ośmiodniowe święto.", podstawa: "Wj 12,15–20; 23,15; Kpł 23,6–8", pielgrzymkowe: true },
  { nazwa: "Pierwociny (snopek)", hebr: "Reszit ha-Kacir", tlumaczenie: "„pierwsze z żniwa”", data: "16 Nisan („nazajutrz po szabacie”)", funkcja: "Złożenie kapłanowi pierwszego snopa jęczmienia i ofiara całopalna. Od tego dnia liczy się 50 dni (omer) do Szawuot.", podstawa: "Kpł 23,9–14" },
  { nazwa: "Święto Tygodni (Pięćdziesiątnica)", hebr: "Szawuot", tlumaczenie: "„tygodnie” (siedem tygodni po Paschy)", data: "6 Siwan (50. dzień od snopka)", funkcja: "Zakończenie żniw pszenicy: ofiara dwóch kwaszonych chlebów z nowego zboża i ofiary z pierwocin. W tradycji rabinicznej pamiątka dania Tory na Synaju. W NT: zesłanie Ducha Świętego (Dz 2).", podstawa: "Wj 23,16; 34,22; Kpł 23,15–21; Pwt 16,9–12", pielgrzymkowe: true },
  { nazwa: "Święto Trąbek", hebr: "Rosz ha-Szana (Jom Teruah)", tlumaczenie: "„głowa roku”; „dzień okrzyku/trąbienia”", data: "1 Tiszri", funkcja: "Dzień odpoczynku i pamiątki, oznajmiany dźwiękiem rogu (szofar) i ofiarami. W judaizmie rabinicznym początek roku cywilnego i dzień sądu nad ludźmi, otwierający dziesięć dni pokuty.", podstawa: "Kpł 23,23–25; Lb 29,1–6" },
  { nazwa: "Dzień Przebłagania", hebr: "Jom Kippur", tlumaczenie: "„dzień pojednania/oczyszczenia”", data: "10 Tiszri", funkcja: "Jedyny dzień wejścia arcykapłana do Miejsca Najświętszego z krwią ofiar za siebie i lud. Rytuał kozła ofiarnego wypędzanego na pustynię. Cały lud pości („utrapi dusze swoje”) i nie pracuje. Dziś: post, modlitwa, pokuta.", podstawa: "Kpł 16; 23,26–32; Lb 29,7–11" },
  { nazwa: "Święto Namiotów (Szałasów)", hebr: "Sukkot", tlumaczenie: "„szałasy, namioty”", data: "15–21 Tiszri", funkcja: "Pamiątka mieszkania Izraela w szałasach na pustyni i radosne święto zbiorów (winogron i oliwek). Przez siedem dni mieszka się w szałasie z gałęzi; niesie się wiązkę z liści palmy, mirtu i wierzby oraz owoc cedratu (lulaw i etrog). Wielka liczba ofiar.", podstawa: "Kpł 23,33–43; Pwt 16,13–15; Ne 8,13–18", pielgrzymkowe: true },
  { nazwa: "Ósmy dzień zgromadzenia", hebr: "Szemini Aceret", tlumaczenie: "„ósmy dzień zakończenia”", data: "22 Tiszri", funkcja: "Zamknięcie cyklu świąt jesiennych, dzień odpoczynku i dodatkowych ofiar. Zwana „wielkim dniem święta” (J 7,37). Od średniowiecza następnego dnia obchodzi się Simchat Tora (radość z Tory).", podstawa: "Kpł 23,36; Lb 29,35–38" },
  { nazwa: "Święto Poświęcenia (Świateł)", hebr: "Chanuka", tlumaczenie: "„poświęcenie” (świątyni)", data: "25 Kislew, osiem dni", funkcja: "Pamiątka oczyszczenia i ponownego poświęcenia świątyni przez Judasza Machabeusza w 164 r. p.n.e. Zapalanie coraz większej liczby świateł (chanukija). Obchodzono je także poza Jerozolimą; wspomniane w J 10,22.", podstawa: "1 Mch 4,36–59; 2 Mch 10,1–8; J 10,22" },
  { nazwa: "Purim", hebr: "Purim", tlumaczenie: "„losy” (Haman rzucił pur, czyli los)", data: "14 Adar (15 Adar w miastach otoczonych murem, np. Szuszan)", funkcja: "Pamiątka ocalenia Żydów w państwie perskim przed zagładą planowaną przez Hamana. Czytanie Księgi Estery, uczta, wzajemne dary i datki dla ubogich.", podstawa: "Est 9,20–32" },
  { nazwa: "Posty publiczne", hebr: "Com", tlumaczenie: "„post”", data: "3 Tiszri, 10 Tewet, 17 Tammuz, 9 Aw (także 13 Adar)", funkcja: "Dni pokuty i żałoby po zburzeniu Jerozolimy i świątyni oraz zabójstwie Gedaliasza. Prorok zapowiada, że zostaną one zamienione na dni radości.", podstawa: "Za 7,3–5; 8,19; 2 Krl 25,25" },
  { nazwa: "Szabat", hebr: "Szabbat", tlumaczenie: "„odpoczynek, zaprzestanie”", data: "co siódmy dzień (od zachodu słońca w piątek)", funkcja: "Pamiątka stworzenia i wyzwolenia z Egiptu. Całkowity odpoczynek od pracy, dodatkowe ofiary w świątyni, w synagogach czytanie Prawa i Proroków.", podstawa: "Wj 20,8–11; 31,12–17; Pwt 5,12–15" },
  { nazwa: "Nów (nowiu księżyca)", hebr: "Rosz Chodesz", tlumaczenie: "„głowa miesiąca”", data: "1. dzień każdego miesiąca", funkcja: "Dzień dodatkowych ofiar i trąbienia w trąby. Początek miesiąca ogłaszano po stwierdzeniu nowiu przez dwóch świadków.", podstawa: "Lb 10,10; 28,11–15" },
  { nazwa: "Rok szabatowy i jubileusz", hebr: "Szemita / Jowel", tlumaczenie: "„odpuszczenie” / „róg”", data: "co 7. rok; jubileusz co 50. rok (od Jom Kippur)", funkcja: "Ziemia odpoczywa, odpuszcza się długi (rok szabatowy). W jubileuszu wracają ziemie do pierwotnych rodzin i wyzwala się niewolników hebrajskich.", podstawa: "Wj 23,10–11; Kpł 25; Pwt 15,1–11" },
];

export function KalendarzBiblijny() {
  return (
    <div className="miary">
      <h3>Kalendarz biblijny (żydowski) a kalendarz współczesny</h3>
      <p>
        Kalendarz biblijny jest księżyczno-słoneczny. Miesiąc zaczynał się od nowiu księżyca i trwał 29 lub 30 dni, a rok miał 12 miesięcy
        (ok. 354 dni). Żeby święta pozostały w swoich porach roku, co kilka lat (7 razy w cyklu 19 lat) dodawano trzynasty miesiąc, Adar II.
        Doba liczy się od wieczora do wieczora. Odpowiedniki współczesne są przybliżone: początek miesiąca przesuwa się o kilkanaście dni
        z roku na rok.
      </p>
      <p>
        Rok religijny (święta, Wj 12,2) zaczyna się od <b>Nisan</b> wiosną, a rok cywilny (rolniczy, liczenie lat panowania) od <b>Tiszri</b> jesienią.
        Nazwy babilońskie przyjęto po wygnaniu; wcześniej używano kanaanejskich (Abib, Ziw, Etanim, Bul) lub tylko numerów.
      </p>
      <table className="miary-table kal-table">
        <thead>
          <tr>
            <th>Rok relig.</th>
            <th>Rok cyw.</th>
            <th>Nazwa przedwygnaniowa</th>
            <th>Nazwa po wygnaniu</th>
            <th>Dni</th>
            <th>Odpowiednik współczesny</th>
            <th>Pora roku, święta i uwagi</th>
          </tr>
        </thead>
        <tbody>
          {MIESIACE.map((m) => (
            <tr key={m.rel}>
              <td className="c">{m.rel}</td>
              <td className="c">{m.cyw}</td>
              <td>{m.stary}</td>
              <td className="b">{m.nazwa}</td>
              <td className="c">{m.dni}</td>
              <td>{m.wspolczesny}</td>
              <td>{m.uwagi}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SwietaZydowskie() {
  return (
    <div className="miary">
      <h3>Święta żydowskie</h3>
      <p>
        Trzy święta pielgrzymkowe (Pascha z Przaśnikami, Tygodni, Namiotów) wymagały, by wszyscy mężczyźni stawili się przed Panem w
        miejscu wybranym przez Niego, czyli w Jerozolimie (Wj 23,14–17; Pwt 16,16). Są one oznaczone w tabeli.
      </p>
      <table className="miary-table kal-table">
        <thead>
          <tr>
            <th>Święto</th>
            <th>Nazwa hebrajska</th>
            <th>Tłumaczenie</th>
            <th>Data</th>
            <th>Funkcja i sposób obchodu</th>
            <th>Podstawa biblijna</th>
          </tr>
        </thead>
        <tbody>
          {SWIETA.map((s) => {
            return (
              <tr key={s.nazwa} className={s.pielgrzymkowe ? "pilg" : undefined}>
                <td className="b">
                  {s.nazwa}
                  {s.pielgrzymkowe && (
                    <div className="kal-badge">★ święto pielgrzymkowe</div>
                  )}
                </td>
                <td className="i">{s.hebr}</td>
                <td>{s.tlumaczenie}</td>
                <td>{s.data}</td>
                <td>{s.funkcja}</td>
                <td>{s.podstawa}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
