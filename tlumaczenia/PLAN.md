# Tłumaczenie komentarzy biblijnych na polski: plan i procedura sesji

Zlecający: ks. Marcin Januszkiewicz (rozmowa po polsku). Gałąź robocza: `tlumaczenia` (nigdy nie pushuj na `main`).
Cel: przetłumaczyć angielskie komentarze Ojców Kościoła i autorów średniowiecznych (baza `comments`) na polski, jednostka po jednostce
(autor x zakres ksiąg, patrz `STATUS.json`). Gotową jednostkę zamienia się potem w osobny zestaw „Autor – zakres (PL)”.
Oryginał w programie zostaje bez zmian. Nigdy nie mieszamy: jednostka jest dostarczana tylko w całości.

## Zasady tłumaczenia
1. Tłumacz wiernie i pełnie. Niczego nie pomijaj, nie streszczaj i nie dopisuj od siebie (żadnych własnych objaśnień, przypisów ani ocen).
2. Zachowaj strukturę: ta sama liczba akapitów (akapity oddzielone pustym wierszem), cytaty w cudzysłowach, numery rozdziałów i wersetów, nawiasy kwadratowe.
3. Styl: rzeczowy, uroczysty, poprawna polszczyzna kościelna i teologiczna. Zwracaj uwagę na terminologię (patrz `GLOSARIUSZ.md`) i trzymaj się jej.
4. Cytaty biblijne w tekście tłumacz sam, zgodnie z tym, jak cytuje autor (to tłumaczenie autora, nie wersja Biblii Tysiąclecia). Nie kopiuj tekstu Biblii Tysiąclecia ani innych chronionych przekładów.
5. Imiona i tytuły dzieł w ustalonych polskich formach z glosariusza. Nowe, powtarzalne terminy dopisuj do glosariusza (z krótkim uzasadnieniem), żeby następne sesje tłumaczyły je tak samo.
6. Fragmenty po łacinie lub grecku w tekście angielskim zostaw w oryginale i w razie potrzeby dodaj polskie znaczenie w nawiasie tylko, jeśli tekst angielski też je podaje. Nic nie wymyślaj.
7. Jeśli tekst źródłowy jest ewidentnie uszkodzony lub niejasny, tłumacz dosłownie to, co jest, i zapisz każdy taki przypadek w osobnym pliku `BLEDY_ZRODLA.md` (nie w tłumaczeniu i nie tylko w dzienniku): jednostka, id komentarza, ref, rodzaj błędu (artefakt OCR / urwane zdanie / sklejone zdania / zły werset / inny) i krótki opis z cytatem kilku słów. Użytkownik przejrzy ten plik później. Podagentom przekaż tę zasadę: mają zwrócić listę takich przypadków, a sesja główna dopisuje je do pliku.

## Pliki
- `STATUS.json`: kolejka jednostek i postęp (aktualizuje `tools/tlum_sprawdz.py`).
- `jednostki/<id>/zrodlo.jsonl`: tekst źródłowy (id, ref, author, work, text).
- `jednostki/<id>/pl.jsonl`: tłumaczenia, jedna linia na komentarz: `{"id": 80254, "pl": "..."}` (dopisuj na końcu, bez duplikatów).
- `GLOSARIUSZ.md`: ustalone terminy. `DZIENNIK.md`: krótki log sesji i uwagi o problemach.

## Procedura jednej sesji (wykonuj samodzielnie, bez pytania użytkownika)
1. Sklonuj/zsynchronizuj repozytorium, przejdź na gałąź `tlumaczenia` i `git pull`.
2. Przeczytaj ten plik, `GLOSARIUSZ.md` i końcówkę `DZIENNIK.md`. Uruchom `python3 tools/tlum_sprawdz.py` (pokazuje postęp).
3. Weź pierwszą jednostkę o stanie „w toku” albo „oczekuje” (w kolejności z `STATUS.json`). Jeśli nie ma pliku `zrodlo.jsonl` (razem = 0),
   przygotuj go: pobierz bazę przez REST (`ID=$(gh api repos/xmjwroc-crypto/Scriptorium/releases/tags/data --jq '.assets[0].id')`,
   potem `gh api -H "Accept: application/octet-stream" repos/xmjwroc-crypto/Scriptorium/releases/assets/$ID > /tmp/base.db`) i uruchom
   `python3 tools/tlum_przygotuj.py --db /tmp/base.db --id <id>`.
4. Tłumacz kolejne komentarze, których jeszcze nie ma w `pl.jsonl` (w kolejności ze źródła), partiami po ok. 15–25 komentarzy.
   Po każdej partii: dopisz do `pl.jsonl`, uruchom `python3 tools/tlum_sprawdz.py` (musi dać kod 0), `git add -A`, commit i `git push origin tlumaczenia`.
5. Pracuj do wykorzystania tyle, ile pozwala kontekst (w praktyce ok. 80–130 tys. znaków; to normalne, nie przerywaj wcześniej bez potrzeby) tekstu źródłowego albo do końca jednostki (co nastąpi wcześniej). Nie zaczynaj komentarza, którego nie zdążysz skończyć.
   Gdy jednostka się skończy, a limit sesji pozwala, przejdź do następnej.
6. Dopisz 2–4 linie do `DZIENNIK.md` (data, jednostka, ile komentarzy, uwagi), commit i push.
6b. Zwiększ `sesje_wykonane` w `STATUS.json` o 1, uruchom `python3 tools/tlum_sprawdz.py` (wypisuje linię POSTEP z szacunkiem pozostałych sesji), commit i push.
7. Wyślij użytkownikowi krótką wiadomość po polsku (SendUserMessage): „Sesja tłumaczeń: <jednostka>, przetłumaczono X z Y komentarzy Sesja N z ok. X” (N = `sesje_wykonane`, X = wykonane + `sesje_pozostalo_szac`; po polsku, np. „Sesja 2 z ok. 32, zostało ok. 30”), plus jednostka, liczba komentarzy i co dalej.
8. Gdy WSZYSTKIE jednostki w `STATUS.json` mają stan „gotowa”: wyślij wiadomość „Praca nad tłumaczeniem komentarzy jest zakończona”, usuń zadanie cykliczne
   (list_triggers, potem delete_trigger zadania „Tłumaczenie komentarzy”) i nic więcej nie uruchamiaj.


## WAŻNE: tryb pracy z podagentami (obowiązuje od sesji 8)
Dotychczasowe sesje tłumaczyły samodzielnie i kończyły się po 30–45 tys. znaków (kontekst zapełniał się źródłem i tłumaczeniem). Dlatego:
1. W sesji NIE tłumacz samodzielnie. Wybierz kolejne nieprzetłumaczone komentarze (w kolejności ze źródła), podziel je na 5–6 paczek po ok. 30–35 tys. znaków źródła
   (nie dziel komentarza na pół) i zapisz każdą paczkę jako osobny plik wejściowy `/tmp/wej_K.jsonl` (z `zrodlo.jsonl`).
2. Uruchom równolegle podagentów (narzędzie Agent, jedna wiadomość z kilkoma wywołaniami, typ general-purpose). Każdy podagent dostaje: ścieżkę do `/tmp/wej_K.jsonl`,
   ścieżkę wyjściową `/tmp/wyj_K.jsonl`, treść sekcji „Zasady tłumaczenia” i `GLOSARIUSZ.md` (ma je przeczytać z repozytorium) i ma przetłumaczyć WSZYSTKIE komentarze z pliku
   wejściowego do pliku wyjściowego w formacie `{"id":..., "pl":"..."}` (jedna linia na komentarz, nic nie pomijać, nie streszczać), po czym odpowiedzieć jednym zdaniem. Sam nie pushuje.
3. Gdy podagenci skończą: złącz pliki wyjściowe w kolejności paczek, dopisz do `pl.jsonl`, uruchom `tools/tlum_sprawdz.py` (kod 0 wymagany; błędne komentarze popraw lub oddaj ponownie podagentowi), commit i push.
4. Powtarzaj pętlę (kolejne 5–6 podagentów), dopóki starcza kontekstu sesji (sam kontekst głównej sesji rośnie bardzo wolno, bo tłumaczenia go nie zapełniają).
   Cel: co najmniej 150 tys. znaków źródła na sesję.
5. Jeśli narzędzie Agent jest niedostępne, tłumacz samodzielnie jak dotąd i odnotuj to w dzienniku.

## Czego nie robić
- Nie zmieniaj plików poza `tlumaczenia/` i `tools/tlum_*.py`, nie pushuj na `main`, nie modyfikuj bazy i wydań.
- Nie pytaj użytkownika o decyzje (jest nieobecny). W razie wątpliwości wybierz rozsądnie, odnotuj w `DZIENNIK.md` i jedź dalej.
- Nie fabrykuj treści i nie zgaduj fragmentów, których nie rozumiesz: tłumacz dosłownie.

## Po zakończeniu (poza sesjami automatycznymi)
Budowa zestawów „Autor – zakres (PL)” i obsługa ich w programie (osobna funkcja) zostanie wykonana z użytkownikiem w zwykłej rozmowie.

## Numeracja wydań (ustalenie użytkownika, 2026-12-29)
Aktualizacje z nowymi tłumaczeniami wychodzą po zakończonych większych partiach jednostek i podnoszą trzecią cyfrę wersji (3.6.2, 3.6.3, ...). Druga cyfra rośnie przy większych nowych funkcjach programu.

## Jednostki typu "glosy" (widok interlinearny)
Jednostki z `"typ": "glosy"` (glosy-grecki, glosy-hebrajski) NIE są tłumaczeniem komentarzy. Każdy wiersz `zrodlo.jsonl` to jedno hasło Stronga:
`H1254 lemat | EN: krótki gloss | KJV: użycie w KJV | PL(def.): początek definicji po polsku`.
Wynik w `pl.jsonl`: `{"id": ..., "pl": "krótki polski gloss"}`. Zasady:
1. Gloss = 1–3 słowa (do ok. 30 znaków), pisany małą literą, który stoi POD słowem oryginału w interlinearze. Najczęstsze znaczenie biblijne, nie pełna definicja.
2. Czasowniki w bezokoliczniku (stwarzać), rzeczowniki w mianowniku l. poj. (niebo), przymiotniki w m.r. l. poj. Dwa znaczenia rozdzielaj średnikiem (maks. 2): `początek; pierwszy`.
3. Imiona własne: polska forma biblijna (Bt/BG), np. Abraham, Dawid; miejscowości tak samo. Nie wymyślaj form, których nie znasz: wtedy transliteracja.
4. Partykuły i słowa funkcyjne w zwięzłej formie: ὁ → `(rodzajnik)`, καί → `i`, ἐν → `w`, אֵת → `(znacznik dop.)`.
5. Opieraj się na EN/KJV/PL(def.) z wiersza; nie dodawaj znaczeń, których tam nie ma. Walidator: niepusty, jedna linia, do 60 znaków.
6. Gdy obie jednostki są gotowe: `python tools/glosy_buduj.py --db ... ` składa `public/interlinear/glosy_grc.json` i `glosy_he.json` (do wydania razem z widokiem interlinearnym).
Sesja typu glosy: partie po ok. 150–250 haseł na podagenta, wiersze krótkie, więc na sesję przypada ok. 250 tys. znaków źródła.
