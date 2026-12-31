
    const user = localStorage.getItem('biblos_current_user') || 'default';
    const DB_KEY = 'biblos_hebrew_lessons';
    const PROGRESS_KEY = 'biblos_hebrew_progress_' + user;
    const REVIEW_KEY = 'biblos_hebrew_review_' + user;
    const ARCHIVE_KEY = 'biblos_hebrew_archive_' + user;
    const STATS_KEY = 'biblos_hebrew_stats_' + user;

    let books = JSON.parse(localStorage.getItem(DB_KEY)) || {};
	let progress = JSON.parse(localStorage.getItem(PROGRESS_KEY)) || {};
    let reviewPool = JSON.parse(localStorage.getItem(REVIEW_KEY)) || [];
    let archivePool = JSON.parse(localStorage.getItem(ARCHIVE_KEY)) || [];
let stats = JSON.parse(localStorage.getItem(STATS_KEY)) || {
    reviewSessions: 0,
    quizCorrect: 0,
    quizTotal: 0,
    activeDates: []
};

function markTodayActive() {
    const today = new Date().toISOString().slice(0,10);
    if (!stats.activeDates.includes(today)) {
        stats.activeDates.push(today);
        localStorage.setItem(STATS_KEY, JSON.stringify(stats));
    }
}

function renderStats() {
    markTodayActive();
    const book = books[currentBook] || {};
    let totalWords = 0;
    let completed = 0;
    let totalLessons = Object.keys(book).length;

    Object.values(book).forEach(lesson => totalWords += lesson.length);
    if (progress[currentBook]) {
        completed = Object.keys(progress[currentBook]).filter(key => progress[currentBook][key]).length;
    }

    const percent = totalWords ? Math.round((reviewPool.length / totalWords) * 100) : 0;

    document.getElementById('statTotalWords').textContent = totalWords;
    document.getElementById('statCompletedLessons').textContent = completed + ' / ' + totalLessons;
    document.getElementById('statMastered').textContent = reviewPool.length;
    document.getElementById('statArchived').textContent = archivePool.length;
    document.getElementById('statProgressPercent').textContent = percent + '%';
    document.getElementById('progressFill').style.width = percent + '%';
    document.getElementById('statReviewSessions').textContent = stats.reviewSessions || 0;

    const quizText = stats.quizTotal ? `${stats.quizCorrect} / ${stats.quizTotal} (${Math.round(stats.quizCorrect / stats.quizTotal * 100)}%)` : 'Brak';
    document.getElementById('statQuizCorrect').textContent = quizText;
    document.getElementById('statActiveDays').textContent = stats.activeDates.length;
}

    if (true) {
        books["T. Lambdin – Wprowadzenie do hebrajskiego biblijnego"] = {"Lekcja 1": [{"hebrew": "נַעַר", "translit": "na‘ar", "polish": "młodzieniec, chłopiec, chłopak; używane też w znaczeniu: sługa, służący"}, {"hebrew": "זָקֵן", "translit": "zāqēn", "polish": "starzec, stary, starszy (np. starszy miasta)"}, {"hebrew": "בַּיִת", "translit": "bayit", "polish": "dom"}, {"hebrew": "נָהָר", "translit": "nāhār", "polish": "rzeka"}, {"hebrew": "שָׂדֶה", "translit": "śādeh", "polish": "pole"}, {"hebrew": "דֶּרֶךְ", "translit": "derek", "polish": "droga, ścieżka (r.m. lub r.ż.)"}, {"hebrew": "עַל־", "translit": "‘al-", "polish": "przyimek: na, nad, przeciw(ko), odnośnie do, z powodu"}, {"hebrew": "בְּ", "translit": "bə-", "polish": "przyimek (zob. § 15a): w, przy pomocy (w znaczeniu „za pomocą”)"}, {"hebrew": "אֵצֶל", "translit": "’ēṣel", "polish": "przyimek: obok, przy, blisko"}, {"hebrew": "שָׁם", "translit": "šām", "polish": "przysłówek: tam, w tamtym miejscu"}, {"hebrew": "אַיֵּה", "translit": "’ayyēh", "polish": "przysłówek: gdzie? w jakim miejscu?"}, {"hebrew": "וְ", "translit": "wə-", "polish": "spójnik: i [dołączany bezpośrednio do następnego słowa: wəhanna‘ar – i chłopiec]"}], "Lekcja 2": [{"hebrew": "אִישׁ", "translit": "’îš", "polish": "(lm. nieregul. אֲנָשִׁים ’ănāšîm) mężczyzna, mąż"}, {"hebrew": "אִשָּׁה", "translit": "’iššāh", "polish": "(lm. nieregul. נָשִׁים nāšîm) kobieta, żona"}, {"hebrew": "בָּתִּים", "translit": "bāttîm", "polish": "lm. nieregul. od בַּיִת bayit – dom"}, {"hebrew": "יֶלֶד", "translit": "yeled", "polish": "(lm. -îm) chłopiec, dziecko"}, {"hebrew": "הֵיכָל", "translit": "hêkāl", "polish": "pałac, świątynia"}, {"hebrew": "מֶלֶךְ", "translit": "melek", "polish": "(lm. -îm) król, władca"}, {"hebrew": "סֵפֶר", "translit": "sēper", "polish": "(lm. -îm) księga, książka"}, {"hebrew": "עֶבֶד", "translit": "‘ebed", "polish": "(lm. -îm) sługa, niewolnik"}, {"hebrew": "עִיר", "translit": "‘îr", "polish": "(lm. nieregul. עָרִים ‘ārîm) miasto (r.ż.)"}, {"hebrew": "הוּא", "translit": "hû’", "polish": "zaimek: on, ono (odnoszący się do rzeczowników rodzaju męskiego)"}, {"hebrew": "הִיא", "translit": "hî’", "polish": "zaimek: ona, ono (odnoszący się do rzeczowników rodzaju żeńskiego)"}, {"hebrew": "מִי", "translit": "mî", "polish": "zaimek: kto? (bez rozróżnienia rodzaju)"}, {"hebrew": "פֹּה", "translit": "pōh", "polish": "przysłówek: tu, tutaj, w tym miejscu"}, {"hebrew": "אֵיפֹה", "translit": "’êpōh", "polish": "przysłówek: gdzie? (synonim אַיֵּה ’ayyēh)"}], "Lekcja 3": [{"hebrew": "דָּבָר", "translit": "dābār", "polish": "(lm. -îm) słowo, sprawa, rzecz, wydarzenie"}, {"hebrew": "רָעָב", "translit": "rā‘āb", "polish": "głód (klęska głodu)"}, {"hebrew": "אֶרֶץ", "translit": "’ereṣ", "polish": "(lm. -ôt) kraj, ziemia (r.ż.)"}, {"hebrew": "הַר", "translit": "har", "polish": "góra"}, {"hebrew": "עַם", "translit": "‘am", "polish": "lud, naród"}, {"hebrew": "גַּן", "translit": "gan", "polish": "ogród"}, {"hebrew": "טוֹב", "translit": "ṭôb", "polish": "przymiotnik: dobry"}, {"hebrew": "גָּדוֹל", "translit": "gādôl", "polish": "przymiotnik: wielki, duży, ważny"}, {"hebrew": "קָטֹן", "translit": "qāṭōn", "polish": "przymiotnik: mały, młody, mało ważny"}, {"hebrew": "יָפֶה", "translit": "yāpeh", "polish": "przymiotnik: piękny, urodziwy, pociągający"}, {"hebrew": "רַע", "translit": "ra‘", "polish": "przymiotnik: zły, niegodziwy, nikczemny"}, {"hebrew": "מְאֹד", "translit": "mə’ōd", "polish": "przysłówek: bardzo, wielce (następuje po przymiotniku, który określa, np. טוֹב מְאֹד ṭôb mə’ōd – bardzo dobry)"}], "Lekcja 4": [{"hebrew": "שֹׁפֵט", "translit": "šōpēṭ", "polish": "(lm. -îm) sędzia"}, {"hebrew": "מַלְאָךְ", "translit": "mal’āk", "polish": "(lm. -îm) posłaniec, anioł"}, {"hebrew": "כִּסֵּא", "translit": "kissē’", "polish": "(lm. nieregul. כִּסְאוֹת kis’ôt) tron"}, {"hebrew": "כֹּתֵב", "translit": "kōtēb", "polish": "czasownik (imiesłów czynny): pisać"}, {"hebrew": "אֹכֵל", "translit": "’ōkēl", "polish": "czasownik (imiesłów czynny): jeść"}, {"hebrew": "נֹתֵן", "translit": "nōtēn", "polish": "czasownik (imiesłów czynny): dawać, kłaść, umieszczać"}, {"hebrew": "הֹלֵךְ", "translit": "hōlēk", "polish": "czasownik (imiesłów czynny): iść, chodzić"}, {"hebrew": "יֹשֵׁב", "translit": "yōšēb", "polish": "czasownik (imiesłów czynny): siedzieć, przebywać, mieszkać"}, {"hebrew": "אֵת", "translit": "’ēt", "polish": "przyimek: znacznik dopełnienia bliższego (zob. § 27)"}, {"hebrew": "אֶת־", "translit": "’et-", "polish": "przyimek: znacznik dopełnienia bliższego (zob. § 27)"}, {"hebrew": "לְ", "translit": "lə-", "polish": "przyimek: do, dla (w znaczeniu celownika); jako"}, {"hebrew": "אֶל־", "translit": "’el-", "polish": "przyimek: do, ku (zwykle wyraża ruch lub przemieszczenie, ale często jest synonimem לְ lə-)"}, {"hebrew": "בְּעֵינֵי", "translit": "bə‘ênê", "polish": "przyimek: w oczach (kogoś), w opinii (kogoś), według, co do"}], "Lekcja 5": [{"hebrew": "זָהָב", "translit": "zāhāb", "polish": "złoto"}, {"hebrew": "חָכְמָה", "translit": "ḥokmāh", "polish": "mądrość"}, {"hebrew": "כֶּסֶף", "translit": "kesep", "polish": "srebro, pieniądze"}, {"hebrew": "עֲבוֹדָה", "translit": "‘ăbôdāh", "polish": "praca, zadanie, niewola (por. ‘ebed)"}, {"hebrew": "עֵצָה", "translit": "‘ēṣāh", "polish": "rada, przestroga"}, {"hebrew": "יָקָר", "translit": "yāqār", "polish": "przymiotnik: cenny, drogocenny"}, {"hebrew": "יָשָׁר", "translit": "yāšār", "polish": "przymiotnik: prawy, uczciwy"}, {"hebrew": "צַדִּיק", "translit": "ṣaddîq", "polish": "przymiotnik: sprawiedliwy"}, {"hebrew": "קָשֶׁה", "translit": "qāšeh", "polish": "przymiotnik: trudny, twardy, surowy"}, {"hebrew": "רָשָׁע", "translit": "rāšā‘", "polish": "przymiotnik: niegodziwy, bezbożny, występny"}, {"hebrew": "דָּוִד", "translit": "Dāwīd", "polish": "imię własne: Dawid"}, {"hebrew": "שְׁמוּאֵל", "translit": "Šəmû’ēl", "polish": "imię własne: Samuel"}, {"hebrew": "יְרוּשָׁלַםִ", "translit": "Yərûšālaim", "polish": "nazwa własna: Jerozolima [w hebrajskiej pisowni brakuje drugiego י y; może to wskazywać na dawny dialektalny wariant wymowy: Yərûšālēm]"}, {"hebrew": "מִן־", "translit": "min-", "polish": "przyimek: z, od; używany też partytywnie: מֵהָאֲנָשִׁים mēhā’ănāšîm – niektórzy z ludzi"}, {"hebrew": "אֲשֶׁר", "translit": "’ăšer", "polish": "zaimek względny: który, która, które; że"}], "Lekcja 6": [{"hebrew": "קוֹל", "translit": "qôl", "polish": "(lm. -ôt) głos, dźwięk; bəqôl gādôl – donośnym głosem, głośno"}, {"hebrew": "עֵץ", "translit": "‘ēṣ", "polish": "(lm. ‘ēṣîm) drzewo, drewno"}, {"hebrew": "כֶּרֶם", "translit": "kerem", "polish": "(lm. -îm) winnica"}, {"hebrew": "צֹעֵק", "translit": "ṣō‘ēq", "polish": "czasownik (imiesłów czynny): wołać, krzyczeć (w udręce)"}, {"hebrew": "שֹׁלֵחַ", "translit": "šōlēaḥ", "polish": "czasownik (imiesłów czynny): posyłać, wysyłać"}, {"hebrew": "נֹטֵעַ", "translit": "nōṭēa‘", "polish": "czasownik (imiesłów czynny): sadzić"}, {"hebrew": "יֹצֵא", "translit": "yōṣē’", "polish": "czasownik (imiesłów czynny): wychodzić, wyruszać"}, {"hebrew": "תַּחַת", "translit": "taḥat", "polish": "przyimek: pod; zamiast, w miejsce"}, {"hebrew": "כִּי", "translit": "kî", "polish": "spójnik: ponieważ, bo, z powodu; że"}, {"hebrew": "רַב", "translit": "rab", "polish": "przymiotnik: liczny, wiele, mnogi (formy w § 22)"}], "Lekcja 7": [{"hebrew": "צֹאן", "translit": "ṣō(’)n", "polish": "(bez lm.) rzeczownik zbiorowy: drobne bydło (owce i kozy)"}, {"hebrew": "בָּקָר", "translit": "bāqār", "polish": "(bez lm.) rzeczownik zbiorowy: bydło duże (byki, cielce, krowy itp.)"}, {"hebrew": "גָּמָל", "translit": "gāmāl", "polish": "(lm. nieregul. גְּמַלִּים gəmallîm) wielbłąd"}, {"hebrew": "לֶחֶם", "translit": "leḥem", "polish": "(bez lm.) chleb, pokarm"}, {"hebrew": "יֹרֵד", "translit": "yōrēd", "polish": "czasownik (imiesłów czynny): schodzić, zstępować"}, {"hebrew": "עָשִׁיר", "translit": "‘āšîr", "polish": "przymiotnik: bogaty"}, {"hebrew": "דַּל", "translit": "dal", "polish": "przymiotnik: biedny, ubogi"}, {"hebrew": "יֵשׁ", "translit": "yēš", "polish": "partykuła: jest, są (istnieje, istnieją)"}, {"hebrew": "אֵין", "translit": "’ên", "polish": "partykuła: nie ma, nie istnieje"}], "Lekcja 8": [{"hebrew": "בִּינָה", "translit": "bînāh", "polish": "rozum, zrozumienie, wnikliwość"}, {"hebrew": "צֶדֶק", "translit": "ṣedeq", "polish": "sprawiedliwość (por. ṣaddîq)"}, {"hebrew": "אֵשׁ", "translit": "’ēš", "polish": "(bez lm.) ogień (r.ż.)"}, {"hebrew": "נָבִיא", "translit": "nābî’", "polish": "(lm. -îm) prorok"}, {"hebrew": "בֹּנֶה", "translit": "bōneh", "polish": "czasownik (imiesłów czynny): budować"}, {"hebrew": "עֹלֶה", "translit": "‘ōleh", "polish": "czasownik (imiesłów czynny): wstępować, wchodzić w górę"}, {"hebrew": "נֹפֵל", "translit": "nōpēl", "polish": "czasownik (imiesłów czynny): padać, upadać"}], "Lekcja 9": [{"hebrew": "יוֹם", "translit": "yôm", "polish": "(lm. nieregul. יָמִים yāmîm) dzień; zwróć uwagę: הַיּוֹם hayyôm – dziś"}, {"hebrew": "לַיְלָה", "translit": "laylāh", "polish": "(r.m.; lm. rzadka) noc [zwróć uwagę na miejsce akcentu]"}, {"hebrew": "מָקוֹם", "translit": "māqôm", "polish": "(lm. -ôt) miejsce"}, {"hebrew": "שָׁמַיִם", "translit": "šāmayim", "polish": "(lm.) niebo, niebiosa"}, {"hebrew": "יָלַד", "translit": "yālad", "polish": "czasownik: rodzić, płodzić"}, {"hebrew": "קָבַץ", "translit": "qābaṣ", "polish": "czasownik: zbierać, gromadzić"}, {"hebrew": "זָכַר", "translit": "zākar", "polish": "czasownik: pamiętać, wspominać"}, {"hebrew": "אֶחָד", "translit": "’eḥād", "polish": "liczebnik: jeden (r.ż. nieregul. אַחַת ’aḥat); אֶחָד מִן ’eḥād min – jeden z"}, {"hebrew": "בֵּין", "translit": "bên", "polish": "przyimek: między, pomiędzy; „między A i B” można wyrazić jako bên A ûbên B lub bên A wəB"}, {"hebrew": "בְּתוֹךְ", "translit": "bətôk", "polish": "przyimek: pośród, w środku"}, {"hebrew": "מִתּוֹךְ", "translit": "mittôk", "polish": "przyimek: spośród, ze środka"}, {"hebrew": "גַּם", "translit": "gam", "polish": "przysłówek: też, także, nawet [stawiany bezpośrednio przed słowem, które określa, np. gam-hammelek – także król, nawet król]"}, {"hebrew": "לֹא", "translit": "lō’", "polish": "przysłówek: nie [ogólne przeczenie; stawiane przed słowem, które neguje]"}], "Lekcja 10": [{"hebrew": "גִּבּוֹר", "translit": "gibbôr", "polish": "(lm. -îm) wojownik, bohater, mąż mężny"}, {"hebrew": "גִּבְעָה", "translit": "gib‘āh", "polish": "wzgórze"}, {"hebrew": "מַיִם", "translit": "mayim", "polish": "woda [jak שָׁמַיִם – liczba mnoga bez liczby pojedynczej]"}, {"hebrew": "מַחֲנֶה", "translit": "maḥăneh", "polish": "(lm. -ôt) obóz"}, {"hebrew": "מִלְחָמָה", "translit": "milḥāmāh", "polish": "bitwa, wojna"}, {"hebrew": "פְּרִי", "translit": "pərî", "polish": "owoc"}, {"hebrew": "בָּחַר", "translit": "bāḥar", "polish": "czasownik: wybierać [może łączyć dopełnienie przez אֶת־ ’et-, ale częściej przez בְּ bə-: בָּחַר בִּי bāḥar bî – wybrał mnie]"}, {"hebrew": "הָרַג", "translit": "hārag", "polish": "czasownik: zabijać, mordować"}, {"hebrew": "יָדַע", "translit": "yāda‘", "polish": "czasownik: wiedzieć, znać"}, {"hebrew": "לָקַח", "translit": "lāqaḥ", "polish": "czasownik: brać"}, {"hebrew": "עָמַד", "translit": "‘āmad", "polish": "czasownik: stać"}, {"hebrew": "לִפְנֵי", "translit": "lipnê", "polish": "przyimek: przed, wobec, naprzeciw, w obecności"}], "Lekcja 11": [{"hebrew": "שֶׁמֶשׁ", "translit": "šemeš", "polish": "słońce"}, {"hebrew": "יָרֵחַ", "translit": "yārēaḥ", "polish": "księżyc"}, {"hebrew": "כּוֹכָב", "translit": "kôkāb", "polish": "(lm. -îm) gwiazda"}, {"hebrew": "עָנָן", "translit": "‘ānān", "polish": "obłok, chmura"}, {"hebrew": "בְּרָכָה", "translit": "bərākāh", "polish": "(lm. -ôt) błogosławieństwo"}, {"hebrew": "שָׁנָה", "translit": "šānāh", "polish": "(lm. -îm) rok"}, {"hebrew": "תּוֹרָה", "translit": "tôrāh", "polish": "(lm. -ôt) prawo, pouczenie, nauka; Prawo (Tora)"}, {"hebrew": "מָצָא", "translit": "māṣā’", "polish": "czasownik: znajdować"}, {"hebrew": "בָּרָא", "translit": "bārā’", "polish": "czasownik: stwarzać"}, {"hebrew": "קָרָא", "translit": "qārā’", "polish": "czasownik: wołać, nazywać; zwoływać; ogłaszać, czytać na głos [z ’el: wołać, przywoływać (kogoś); z lə-: zwoływać (kogoś)]"}, {"hebrew": "אָמַר", "translit": "’āmar", "polish": "czasownik: mówić, rzec"}, {"hebrew": "לֵאמֹר", "translit": "lē(’)mōr", "polish": "spójnik: wprowadza mowę niezależną po czasownikach mówienia; nie tłumaczy się go (ewentualnie: mówiąc, następująco)"}], "Lekcja 12": [{"hebrew": "אֱלֹהִים", "translit": "’ĕlōhîm", "polish": "Bóg; bogowie, bóstwa [słowo w lm., zwykle używane jak lp.; jako lm. może znaczyć „bogowie, bóstwa”, a „Bóg” – gdy użyte jako lp. lub lm., z rodzajnikiem lub bez]"}, {"hebrew": "יהוה", "translit": "Yhwh", "polish": "imię Boga (JHWH) [z szacunku czytane jako אֲדֹנָי ’ădōnāy – dosł. „moi panowie, mój Pan”; masoreci nadali mu samogłoski od ’ădōnāy, stąd יְהוָה; odczytanie Yəhōwāh = „Jehowa” jest nowożytne. Z przyimkami: בַּיהוה ba(’)dōnāy, לַיהוה la(’)dōnāy, כַּיהוה ka(’)dōnāy; gdy występuje razem z אֲדֹנָי, czyta się je jako ’ĕlōhîm i punktuje יֱהֹוִה]"}, {"hebrew": "בְּרִית", "translit": "bərît", "polish": "przymierze, umowa (r.ż.)"}, {"hebrew": "חֵן", "translit": "ḥēn", "polish": "łaska, życzliwość; מָצָא חֵן בְּעֵינֵי – znaleźć łaskę w oczach (kogoś), np. מָצָא דָוִד חֵן בְּעֵינֵי הַמֶּלֶךְ – Dawid znalazł łaskę w oczach króla / król upodobał sobie Dawida / król był życzliwy Dawidowi"}, {"hebrew": "יְשׁוּעָה", "translit": "yəšû‘āh", "polish": "(lm. -ôt) zbawienie, wybawienie, zwycięstwo"}, {"hebrew": "שִׂמְחָה", "translit": "śimḥāh", "polish": "(lm. -ôt) radość"}, {"hebrew": "עָשָׂה", "translit": "‘āśāh", "polish": "czasownik: czynić, robić, wytwarzać, działać, wykonywać"}, {"hebrew": "רָאָה", "translit": "rā’āh", "polish": "czasownik: widzieć"}, {"hebrew": "כָּרַת", "translit": "kārat", "polish": "czasownik: ciąć, odcinać; כָּרַת בְּרִית – zawrzeć przymierze"}, {"hebrew": "נָסַע", "translit": "nāsa‘", "polish": "czasownik: wyruszać, podróżować"}, {"hebrew": "עִם", "translit": "‘im", "polish": "przyimek: z, razem z"}, {"hebrew": "כְּ", "translit": "kə-", "polish": "przyimek: jak, tak jak, według"}, {"hebrew": "אֵת / אֶת־", "translit": "’ēt / ’et-", "polish": "przyimek: z, razem z (homonim znacznika dopełnienia)"}], "Lekcja 13": [{"hebrew": "חַטָּאת", "translit": "ḥaṭṭā(’)t", "polish": "(lm. חַטָּאוֹת) grzech (r.ż.)"}, {"hebrew": "חֲלוֹם", "translit": "ḥălôm", "polish": "(lm. -ôt) sen (marzenie senne)"}, {"hebrew": "בַּת", "translit": "bat", "polish": "(lm. בָּנוֹת) córka"}, {"hebrew": "אֵימָה", "translit": "’êmāh", "polish": "strach, lęk, groza, przerażenie"}, {"hebrew": "שִׁפְחָה", "translit": "šipḥāh", "polish": "(lm. -ôt) służąca, niewolnica"}, {"hebrew": "אָמָה", "translit": "’āmāh", "polish": "(lm. nieregul. אֲמָהוֹת ’ămāhôt) służąca, niewolnica"}, {"hebrew": "הָיָה", "translit": "hāyāh", "polish": "czasownik: być, stawać się (z לְ)"}, {"hebrew": "חָטָא", "translit": "ḥāṭā’", "polish": "czasownik: grzeszyć (przeciw: לְ)"}, {"hebrew": "חָלַם", "translit": "ḥālam", "polish": "czasownik: śnić"}, {"hebrew": "לָכַד", "translit": "lākad", "polish": "czasownik: chwytać, brać do niewoli"}], "Lekcja 14": [{"hebrew": "כְּלִי", "translit": "kəlî", "polish": "(lm. nieregul. כֵּלִים) naczynie, sprzęt, narzędzie"}, {"hebrew": "עֶרֶב", "translit": "‘ereb", "polish": "wieczór"}, {"hebrew": "שֻׁלְחָן", "translit": "šulḥān", "polish": "(lm. -ôt) stół"}, {"hebrew": "בֹּקֶר", "translit": "bōqer", "polish": "poranek, rano"}, {"hebrew": "קָם", "translit": "qām", "polish": "czasownik: wstawać, podnosić się, powstawać"}, {"hebrew": "שָׂם", "translit": "śām", "polish": "czasownik: kłaść, umieszczać, stawiać"}, {"hebrew": "בָּא", "translit": "bā’", "polish": "czasownik: przychodzić, wchodzić (może mieć dopełnienie miejsca bez przyimka)"}, {"hebrew": "צָם", "translit": "ṣām", "polish": "czasownik: pościć"}, {"hebrew": "גָּר", "translit": "gār", "polish": "czasownik: przebywać (jako przybysz), mieszkać czasowo"}, {"hebrew": "שָׁתָה", "translit": "šātāh", "polish": "czasownik: pić"}, {"hebrew": "עַד", "translit": "‘ad", "polish": "przyimek: do, aż do (odległość), blisko; aż (do czasu, gdy)"}, {"hebrew": "כֹּל", "translit": "kōl", "polish": "cały, wszystek, każdy"}], "Lekcja 15": [{"hebrew": "מִצְוָה", "translit": "miṣwāh", "polish": "(lm. -ôt) przykazanie"}, {"hebrew": "אוֹר", "translit": "’ôr", "polish": "(lm. -îm) światło"}, {"hebrew": "חֹשֶׁךְ", "translit": "ḥōšek", "polish": "ciemność, mrok"}, {"hebrew": "אֹיֵב", "translit": "’ōyēb", "polish": "(lm. -îm) nieprzyjaciel, wróg"}, {"hebrew": "סָבַב", "translit": "sābab", "polish": "czasownik: otaczać, obracać się, obchodzić dookoła"}, {"hebrew": "אָרַר", "translit": "’ārar", "polish": "czasownik: przeklinać"}, {"hebrew": "עָזַב", "translit": "‘āzab", "polish": "czasownik: opuszczać, porzucać"}, {"hebrew": "עָבַר", "translit": "‘ābar", "polish": "czasownik: przechodzić (przez miejsce); przekraczać (przykazanie)"}, {"hebrew": "יָרַשׁ", "translit": "yāraš", "polish": "czasownik: dziedziczyć, brać w posiadanie"}, {"hebrew": "שָׁכַח", "translit": "šākaḥ", "polish": "czasownik: zapominać"}, {"hebrew": "כַּאֲשֶׁר", "translit": "ka’ăšer", "polish": "spójnik: jak, według tego, jak; gdy, kiedy"}], "Lekcja 16": [{"hebrew": "אֶבֶן", "translit": "’eben", "polish": "(lm. -îm) kamień (r.ż.)"}, {"hebrew": "דָּג", "translit": "dāg", "polish": "(lm. -îm) ryba [r.ż. דָּגָה dāgāh używane jako rzeczownik zbiorowy]"}, {"hebrew": "חֲצִי", "translit": "ḥăṣî", "polish": "(bez lm.) połowa"}, {"hebrew": "יָם", "translit": "yām", "polish": "(lm. יַמִּים yammîm) morze; zwróć uwagę: יָמָּה yāmmāh – ku morzu, na zachód"}, {"hebrew": "לוּחַ", "translit": "lûaḥ", "polish": "(lm. -ôt) tablica"}, {"hebrew": "מְלָאכָה", "translit": "məlā(’)kāh", "polish": "zajęcie, praca"}, {"hebrew": "עוֹף", "translit": "‘ôp", "polish": "(rzeczownik zbiorowy, bez lm.) ptaki, ptactwo"}, {"hebrew": "עֵשֶׂב", "translit": "‘ēśeb", "polish": "(rzeczownik zbiorowy) trawa, roślinność zielna"}, {"hebrew": "צֶלֶם", "translit": "ṣelem", "polish": "(lm. -îm) obraz, podobieństwo"}, {"hebrew": "שָׁבַר", "translit": "šābar", "polish": "czasownik: łamać, kruszyć"}, {"hebrew": "שָׁמַע", "translit": "šāma‘", "polish": "czasownik: słyszeć, słuchać; z אֶל lub לְ – zważać na, zwracać uwagę na, słuchać; z בְּ / לְקוֹל – być posłusznym"}, {"hebrew": "שָׁבַת", "translit": "šābat", "polish": "czasownik: ustawać, odpoczywać"}, {"hebrew": "לָמָּה", "translit": "lāmmāh", "polish": "dlaczego? [przed gardłowymi א, ה i ע preferowana jest forma לָמָה lāmāh]"}], "Lekcja 17": [{"hebrew": "רָקִיעַ", "translit": "rāqîa‘", "polish": "sklepienie niebieskie, firmament (najwyraźniej pojmowany przez kosmografów Księgi Rodzaju jako twarda przegroda)"}, {"hebrew": "יַבָּשָׁה", "translit": "yabbāšāh", "polish": "ląd, sucha ziemia"}, {"hebrew": "אָב", "translit": "’āb", "polish": "(lm. -ôt) ojciec"}, {"hebrew": "אָח", "translit": "’āḥ", "polish": "(lm. nieregul. אַחִים ’aḥîm) brat"}, {"hebrew": "בֵּן", "translit": "bēn", "polish": "(lm. nieregul. בָּנִים bānîm) syn"}, {"hebrew": "מַלְכָּה", "translit": "malkāh", "polish": "(lm. -ôt) królowa"}, {"hebrew": "שֵׁם", "translit": "šēm", "polish": "(lm. -ôt) imię"}, {"hebrew": "רִאשׁוֹן", "translit": "ri’šôn", "polish": "przymiotnik: pierwszy (r.ż. רִאשׁוֹנָה ri’šônāh)"}, {"hebrew": "שֵׁנִי", "translit": "šēnî", "polish": "przymiotnik: drugi (r.ż. שֵׁנִית šēnît)"}, {"hebrew": "שְׁלִישִׁי", "translit": "šəlîšî", "polish": "przymiotnik: trzeci (r.ż. שְׁלִישִׁית šəlîšît)"}, {"hebrew": "רְבִיעִי", "translit": "rəbî‘î", "polish": "przymiotnik: czwarty (r.ż. רְבִיעִית rəbî‘ît)"}, {"hebrew": "חֲמִישִׁי", "translit": "ḥămîšî", "polish": "przymiotnik: piąty (r.ż. חֲמִישִׁית ḥămîšît)"}, {"hebrew": "עַל־פְּנֵי", "translit": "‘al-pənê", "polish": "przyimek: na powierzchni, nad (powierzchnią); naprzeciw, przed"}, {"hebrew": "כֵּן", "translit": "kēn", "polish": "przysłówek: tak, w ten sposób (odnosi się do tego, o czym powiedziano wcześniej)"}], "Lekcja 18": [{"hebrew": "אָדָם", "translit": "’ādām", "polish": "(1) imię własne: Adam; (2) rzeczownik zbiorowy (bez lm.): ludzkość; (3) rzeczownik w lp. (bez lm.): człowiek [’ādām to człowiek w przeciwieństwie do tego, co nieludzkie, a ’îš – mężczyzna w przeciwieństwie do kobiety i dziecka]"}, {"hebrew": "אֲדָמָה", "translit": "’ădāmāh", "polish": "ziemia, grunt, gleba, posiadłość ziemska [czasem synonim ’ereṣ, które ma jednak znaczenie bardziej geograficzne lub polityczne niż rolnicze]"}, {"hebrew": "בְּהֵמָה", "translit": "bəhēmāh", "polish": "(st. constr. בֶּהֱמַת behĕmat; lm. -ôt) zwierzę, bydlę; często jako rzeczownik zbiorowy"}, {"hebrew": "רֶמֶשׂ", "translit": "remeś", "polish": "(bez lm.) rzeczownik zbiorowy: wszelkie stworzenia pełzające, płazy"}, {"hebrew": "זָכָר", "translit": "zākār", "polish": "(lm. -îm) mężczyzna, samiec"}, {"hebrew": "נְקֵבָה", "translit": "nəqēbāh", "polish": "kobieta, samica"}, {"hebrew": "שַׁבָּת", "translit": "šabbāt", "polish": "(lm. nieregul. שַׁבָּתוֹת) szabat (r.ż.)"}, {"hebrew": "שִׁשִּׁי", "translit": "šiššî", "polish": "przymiotnik: szósty (r.ż. שִׁשִּׁית šiššît)"}, {"hebrew": "שְׁבִיעִי", "translit": "šəbî‘î", "polish": "przymiotnik: siódmy (r.ż. שְׁבִיעִית šəbî‘ît)"}, {"hebrew": "אַחֵר", "translit": "’aḥēr", "polish": "przymiotnik: inny, drugi (r.ż. אַחֶרֶת ’aḥeret; lm. r.m. אֲחֵרִים ’ăḥērîm, lm. r.ż. אֲחֵרוֹת ’ăḥērôt)"}, {"hebrew": "יָצַר", "translit": "yāṣar", "polish": "czasownik: kształtować, formować, ulepić"}, {"hebrew": "חַי", "translit": "ḥay", "polish": "przymiotnik (formy w § 22): żywy, żyjący [uwaga: często mylony z חַיָּה i חַיִּים]"}, {"hebrew": "חַיָּה", "translit": "ḥayyāh", "polish": "rzeczownik (lm. -ôt): ogólne określenie każdej „istoty żywej, zwierzęcia”"}, {"hebrew": "חַיִּים", "translit": "ḥayyîm", "polish": "rzeczownik używany tylko w lm., ale w znaczeniu lp.: życie, czas życia"}], "Lekcja 19": [{"hebrew": "נָחָשׁ", "translit": "nāḥāš", "polish": "(lm. -îm) wąż"}, {"hebrew": "עֵזֶר", "translit": "‘ēzer", "polish": "pomoc, wsparcie"}, {"hebrew": "צֵלָע", "translit": "ṣēlā‘", "polish": "(lm. -îm lub -ôt) żebro, bok; forma st. constr. jest nieregularna: צֶלַע ṣela‘"}, {"hebrew": "שִׁיר", "translit": "šîr", "polish": "(lm. -îm) pieśń"}, {"hebrew": "בָּשָׂר", "translit": "bāśār", "polish": "ciało, mięso; כָּל־בָּשָׂר kol-bāśār – ludzkość, wszelkie ciało"}, {"hebrew": "מָוֶת", "translit": "māwet", "polish": "śmierć"}, {"hebrew": "אָרוּר", "translit": "’ārûr", "polish": "przymiotnik: przeklęty"}, {"hebrew": "נֶחְמָד", "translit": "neḥmād", "polish": "przymiotnik: miły, upragniony, pożądany"}, {"hebrew": "חָכָם", "translit": "ḥākām", "polish": "przymiotnik: mądry; jako rzeczownik: mędrzec"}, {"hebrew": "שָׁר", "translit": "šār", "polish": "czasownik: śpiewać (por. שִׁיר wyżej)"}, {"hebrew": "אֶתְמוֹל", "translit": "’etmôl", "polish": "przysłówek: wczoraj (także תְּמוֹל təmôl)"}, {"hebrew": "אַחֲרֵי", "translit": "’aḥărê", "polish": "przyimek: po, za; spójnik + אֲשֶׁר: po tym, jak"}, {"hebrew": "אַחַר", "translit": "’aḥar", "polish": "jak wyżej: po, za"}], "Lekcja 20": [{"hebrew": "חוּץ", "translit": "ḥûṣ", "polish": "zewnętrze, to, co na zewnątrz; חוּצָה ḥûṣāh i הַחוּצָה haḥûṣāh – na zewnątrz, na dwór; מִחוּץ לְ miḥûṣ lə- – poza, na zewnątrz (czegoś)"}, {"hebrew": "חַיִל", "translit": "ḥayil", "polish": "(lm. חֲיָלִים) siła, moc; wojsko; bogactwo; bardzo częste w wyrażeniu גִּבּוֹר חַיִל – wojownik, dzielny mąż"}, {"hebrew": "מִסְפָּר", "translit": "mispār", "polish": "liczba, policzenie; אֵין מִסְפָּר לְ – (są) bez liczby, niezliczeni; stąd מִסְפָּר samo może znaczyć „policzalny”, czyli „nieliczni”, np. אַנְשֵׁי מִסְפָּר – kilku ludzi (dosł. ludzie liczby)"}, {"hebrew": "מֶרְכָּבָה", "translit": "merkābāh", "polish": "(lm. מַרְכָּבוֹת) rydwan, wóz"}, {"hebrew": "סוּס", "translit": "sûs", "polish": "(lm. -îm) koń"}, {"hebrew": "פָּרָשׁ", "translit": "pārāš", "polish": "(st. constr. פְּרַשׁ; lm. פָּרָשִׁים) jeździec, konny"}, {"hebrew": "צָבָא", "translit": "ṣābā’", "polish": "(st. constr. צְבָא; lm. -ôt) wojsko, zastęp, hufiec (żołnierzy, aniołów, ciał niebieskich); także w częstym określeniu Boga: יהוה צְבָאוֹת lub אֱלֹהֵי צְבָאוֹת (Pan Zastępów)"}, {"hebrew": "רוּחַ", "translit": "rûaḥ", "polish": "(lm. -ôt) oddech, wiatr, duch (r.ż.)"}, {"hebrew": "צוּר", "translit": "ṣûr", "polish": "(lm. -îm) skała, opoka; (przen.) pomoc, obrona"}, {"hebrew": "קָהָל", "translit": "qāhāl", "polish": "zgromadzenie, wspólnota"}, {"hebrew": "קִיר", "translit": "qîr", "polish": "(lm. -ôt) mur, ściana"}, {"hebrew": "חָדָשׁ", "translit": "ḥādāš", "polish": "przymiotnik: nowy"}, {"hebrew": "חָזָק", "translit": "ḥāzāq", "polish": "przymiotnik: silny, mocny, twardy"}, {"hebrew": "רָכַב", "translit": "rākab", "polish": "czasownik: jeździć (konno, na wozie)"}], "Lekcja 21": [{"hebrew": "פֶּה", "translit": "peh", "polish": "(lm. rzadka) usta; zwróć uwagę na wyrażenia przyimkowe לְפִי, כְּפִי i עַל־פִּי – „co do, na podstawie, według”; jako spójniki z אֲשֶׁר: כְּפִי אֲשֶׁר – „według tego, co”; wyrażenie פֶּה אֶחָד – „jednogłośnie”"}, {"hebrew": "יָד", "translit": "yād", "polish": "(lm. podw. יָדַיִם; lm. -ôt) ręka, strona; (przen.) moc, władza (r.ż.)"}, {"hebrew": "דָּם", "translit": "dām", "polish": "(lm. -îm) krew"}, {"hebrew": "כָּבוֹד", "translit": "kābôd", "polish": "chwała, cześć, bogactwo"}, {"hebrew": "מִנְחָה", "translit": "minḥāh", "polish": "(lm. מְנָחוֹת) ofiara, dar"}, {"hebrew": "כָּבֵד", "translit": "kābēd", "polish": "czasownik: być ciężkim, ważnym, poważnym; przymiotnik כָּבֵד kābēd – ciężki"}, {"hebrew": "מָלֵא", "translit": "mālē’", "polish": "czasownik: być pełnym, napełnionym, dopełnionym; w hebrajskim nie wymaga przyimka: מָלְאָה הָאָרֶץ רָעָה – ziemia była pełna niegodziwości; przymiotnik מָלֵא mālē’ – pełny"}, {"hebrew": "מֵת", "translit": "mēt", "polish": "czasownik: umierać; przymiotnik מֵת mēt – umarły"}, {"hebrew": "בֹּשׁ", "translit": "bōš", "polish": "czasownik: wstydzić się, być zawstydzonym (bez odpowiedniego przymiotnika)"}, {"hebrew": "שָׁמַר", "translit": "šāmar", "polish": "czasownik: strzec, pilnować, zachowywać, uważać"}, {"hebrew": "עָבַד", "translit": "‘ābad", "polish": "czasownik: służyć, pracować; uprawiać (ziemię)"}, {"hebrew": "חָרָה", "translit": "ḥārāh", "polish": "czasownik: gniewać się, płonąć gniewem; używany bezosobowo z לְ: חָרָה לָאִישׁ – człowiek rozgniewał się"}, {"hebrew": "רָעָה", "translit": "rā‘āh", "polish": "czasownik: paść (trzodę), wypasać, prowadzić, kierować (+ dopełnienie bliższe lub בְּ); רֹעֶה rō‘eh – pasterz"}, {"hebrew": "קַיִן", "translit": "Qayin", "polish": "imię własne: Kain"}, {"hebrew": "הֶבֶל", "translit": "Hebel", "polish": "imię własne: Abel"}, {"hebrew": "חַוָּה", "translit": "Ḥawwāh", "polish": "imię własne: Ewa"}], "Lekcja 22": [{"hebrew": "אֹזֶן", "translit": "’ōzen", "polish": "(lm. podw. אָזְנַיִם; lm. -ôt) ucho (r.ż.)"}, {"hebrew": "רֶגֶל", "translit": "regel", "polish": "(lm. podw. רַגְלַיִם; lm. -îm) noga, stopa (r.ż.); zwróć uwagę na wyrażenie בְּרַגְלֵי – „należący do, w orszaku (kogoś)”"}, {"hebrew": "קֶבֶר", "translit": "qeber", "polish": "(lm. -îm) grób"}, {"hebrew": "עַיִן", "translit": "‘ayin", "polish": "(lm. podw. עֵינַיִם; lm. -ôt) oko; źródło, studnia (r.ż.)"}, {"hebrew": "צָהֳרַיִם", "translit": "ṣohŏrayim", "polish": "(tylko lm. podw.) południe (pora dnia)"}, {"hebrew": "מִצְרַיִם", "translit": "Miṣrayim", "polish": "Egipt; מִצְרַיְמָה miṣraymāh – do Egiptu"}, {"hebrew": "קָבַר", "translit": "qābar", "polish": "czasownik (impf. יִקְבֹּר): grzebać, chować (zmarłego)"}, {"hebrew": "מָכַר", "translit": "mākar", "polish": "czasownik (impf. יִמְכֹּר): sprzedawać"}, {"hebrew": "שָׂרַף", "translit": "śārap", "polish": "czasownik (impf. יִשְׂרֹף): palić, spalać"}, {"hebrew": "דָּרַשׁ", "translit": "dāraš", "polish": "czasownik (impf. יִדְרֹשׁ): szukać, badać, radzić się, domagać się"}, {"hebrew": "פַּעֲמַיִם", "translit": "pa‘ămayim", "polish": "przysłówek: dwa razy"}], "Lekcja 23": [{"hebrew": "רְכוּשׁ", "translit": "rəkûš", "polish": "dobytek, mienie ruchome"}, {"hebrew": "כְּנַעֲנִי", "translit": "kəna‘ănî", "polish": "Kananejczyk; kananejski (przymiotnik lub rzeczownik)"}, {"hebrew": "מִזְבֵּחַ", "translit": "mizbēaḥ", "polish": "(st. constr. מִזְבַּח; lm. -ôt) ołtarz"}, {"hebrew": "קֶדֶם", "translit": "qedem", "polish": "wschód; מִקֶּדֶם לְ – na wschód od"}, {"hebrew": "שָׁכַב", "translit": "šākab", "polish": "czasownik (impf. יִשְׁכַּב): kłaść się, leżeć"}, {"hebrew": "בָּטַח", "translit": "bāṭaḥ", "polish": "czasownik (impf. יִבְטַח): ufać, polegać na"}, {"hebrew": "גָּאַל", "translit": "gā’al", "polish": "czasownik (impf. יִגְאַל): wykupić, odkupić"}, {"hebrew": "שָׂמַח", "translit": "śāmaḥ", "polish": "czasownik (impf. יִשְׂמַח): radować się, cieszyć się"}, {"hebrew": "אָז", "translit": "’āz", "polish": "przysłówek: wtedy, w tamtym czasie"}, {"hebrew": "מִשָּׁם", "translit": "miššām", "polish": "przysłówek (= מִן + שָׁם): stamtąd, z tamtego miejsca"}, {"hebrew": "אָנָה", "translit": "’ānāh", "polish": "przysłówek: dokąd? w jakie miejsce?"}, {"hebrew": "מֵאַיִן", "translit": "mē’ayin", "polish": "przysłówek: skąd? z jakiego miejsca?"}, {"hebrew": "אַבְרָם", "translit": "’Abrām", "polish": "imię własne: Abram (inna forma imienia אַבְרָהָם ’Abrāhām)"}, {"hebrew": "אוּר כַּשְׂדִּים", "translit": "’Ûr Kaśdîm", "polish": "nazwa własna: Ur chaldejskie, miasto w południowej Mezopotamii"}, {"hebrew": "תֶּרַח", "translit": "Teraḥ", "polish": "imię własne: Terach, ojciec Abrama"}, {"hebrew": "חָרָן", "translit": "Ḥārān", "polish": "nazwa własna: (1) Haran, syn Teracha; (2) Charan, miasto w północnej Mezopotamii"}, {"hebrew": "שָׂרַי", "translit": "Śāray", "polish": "imię własne: Saraj (inna forma imienia שָׂרָה Śārāh), żona Abrama"}, {"hebrew": "לוֹט", "translit": "Lôṭ", "polish": "imię własne: Lot, bratanek Abrama"}, {"hebrew": "כְּנַעַן", "translit": "Kəna‘an", "polish": "nazwa własna: Kanaan, określenie obszaru obejmującego Palestynę i Fenicję"}, {"hebrew": "שְׁכֶם", "translit": "Šəkem", "polish": "nazwa własna: Sychem, miasto ok. 64 km na północ od Jerozolimy"}, {"hebrew": "בֵּית־אֵל", "translit": "Bêt-’ēl", "polish": "nazwa własna: Betel, miasto ok. 24 km na północ od Jerozolimy"}], "Lekcja 24": [{"hebrew": "קֶרֶב", "translit": "qereb", "polish": "(z sufiksem קִרְבִּי) wnętrze, środek; בְּקֶרֶב (przyimek) – wewnątrz, pośród"}, {"hebrew": "חֶסֶד", "translit": "ḥesed", "polish": "(z sufiksem חַסְדִּי; lm. -îm) miłość (wierna), łaskawość, dobroć; akt życzliwości"}, {"hebrew": "מִדְבָּר", "translit": "midbār", "polish": "(bez lm.) pustynia, pustkowie; teren pastwisk, niekoniecznie niezamieszkany, ale z dala od wielkich miast"}, {"hebrew": "פָּנִים", "translit": "pānîm", "polish": "(tylko lm.) twarz, oblicze"}, {"hebrew": "מַרְאֶה", "translit": "mar’eh", "polish": "wygląd, widok, zjawisko"}, {"hebrew": "מִצְרִי", "translit": "miṣrî", "polish": "(lm. מִצְרִים; r.ż. מִצְרִית) Egipcjanin; egipski (przymiotnik lub rzeczownik)"}, {"hebrew": "מִקְנֶה", "translit": "miqneh", "polish": "bydło, trzoda, dobytek"}, {"hebrew": "חֲמוֹר", "translit": "ḥămôr", "polish": "(lm. -îm) osioł"}, {"hebrew": "אָתוֹן", "translit": "’ātôn", "polish": "(lm. -ôt) oślica"}, {"hebrew": "מַגֵּפָה", "translit": "maggēpāh", "polish": "(lm. -ôt) cios, plaga, klęska"}, {"hebrew": "נֶגֶב", "translit": "negeb", "polish": "Negeb, południowa część Palestyny; הַנֶּגְבָּה – w stronę Negebu, na południe"}, {"hebrew": "אָחוֹת", "translit": "’āḥôt", "polish": "(lm. w st. absolutnym nieposświadczona) siostra"}, {"hebrew": "כֹּהֵן", "translit": "kōhēn", "polish": "(lm. -îm) kapłan"}, {"hebrew": "נָגַף", "translit": "nāgap", "polish": "czasownik: uderzać, porażać (plagą), dotykać nieszczęściem"}, {"hebrew": "לְמַעַן", "translit": "ləma‘an", "polish": "spójnik: aby, żeby, tak aby (z imperfectum)"}, {"hebrew": "בַּעֲבוּר", "translit": "ba‘ăbûr", "polish": "spójnik: aby, żeby; przyimek: z powodu, ze względu na"}, {"hebrew": "עַל־דְּבַר", "translit": "‘al-dəbar", "polish": "przyimek: z powodu, ze względu na"}], "Lekcja 25": [{"hebrew": "צָרָה", "translit": "ṣārāh", "polish": "(lm. -ôt) udręka, ucisk, nieszczęście [pierwsza samogłoska nie ulega redukcji; st. constr. צָרַת]"}, {"hebrew": "גְּבֶרֶת", "translit": "gəberet", "polish": "(lm. nieposświadczona) pani, władczyni [z sufiksem גְּבִרְתִּי]"}, {"hebrew": "עֵדֶר", "translit": "‘ēder", "polish": "(lm. -îm) stado, trzoda"}, {"hebrew": "זֶרַע", "translit": "zera‘", "polish": "(lm. -îm) nasienie, potomstwo, ród"}, {"hebrew": "יָרֵא", "translit": "yārē’", "polish": "czasownik (§ 87): bać się, lękać się (z מִן lub מִפְּנֵי albo z dopełnieniem bliższym)"}, {"hebrew": "בָּרַח", "translit": "bāraḥ", "polish": "czasownik (impf. יִבְרַח): uciekać"}, {"hebrew": "שָׁב", "translit": "šāb", "polish": "czasownik: wracać, powracać, zawracać"}, {"hebrew": "הָרָה", "translit": "hārāh", "polish": "czasownik: poczynać, zajść w ciążę"}, {"hebrew": "אֵי־מִזֶּה", "translit": "’ê-mizzeh", "polish": "przysłówek: skąd? z jakiego miejsca? [może być też użyte przymiotnikowo: אֵי־מִזֶּה עִיר – z jakiego miasta?]"}, {"hebrew": "פֶּן־", "translit": "pen-", "polish": "spójnik: aby nie, żeby nie [z imperfectum]"}, {"hebrew": "כַּיּוֹם", "translit": "kayyôm", "polish": "dziś, tego dnia"}, {"hebrew": "נָא", "translit": "nā(’)", "polish": "partykuła używana po trybach rozkazującym, kohortatywie i jussywie (zob. §§ 102, 136): proszę, -że"}], "Lekcja 26": [{"hebrew": "בֶּגֶד", "translit": "beged", "polish": "(z sufiksem בִּגְדִי; lm. -îm) szata, ubranie"}, {"hebrew": "שַׁעַר", "translit": "ša‘ar", "polish": "(lm. -îm) brama (miasta lub dużej budowli); oznacza też przestrzeń wewnątrz bramy miejskiej, używaną na publiczne zgromadzenia"}, {"hebrew": "אָסִיר", "translit": "’āsîr", "polish": "(lm. -îm) więzień, jeniec"}, {"hebrew": "אָבַד", "translit": "’ābad", "polish": "czasownik (impf. יֹאבַד): ginąć, zostać zniszczonym, umierać"}, {"hebrew": "אָחַז", "translit": "’āḥaz", "polish": "czasownik (impf. יֹאחֵז lub יֶאֱחֹז): chwytać, brać, trzymać"}, {"hebrew": "אָסַר", "translit": "’āsar", "polish": "czasownik (impf. יֶאֱסֹר): wiązać, zakuwać w kajdany, brać do niewoli"}, {"hebrew": "אָהַב", "translit": "’āhab", "polish": "czasownik (impf. יֶאֱהַב): kochać"}, {"hebrew": "קָרַע", "translit": "qāra‘", "polish": "czasownik (impf. יִקְרַע): rozdzierać, drzeć"}, {"hebrew": "פָּתַח", "translit": "pātaḥ", "polish": "czasownik (impf. יִפְתַּח): otwierać"}, {"hebrew": "סָגַר", "translit": "sāgar", "polish": "czasownik (impf. יִסְגֹּר): zamykać"}, {"hebrew": "גָּדַל", "translit": "gādal", "polish": "czasownik (impf. יִגְדַּל): być wielkim / stawać się wielkim; rosnąć, dorastać"}], "Lekcja 27": [{"hebrew": "זְקוּנִים", "translit": "zəqûnîm", "polish": "(tylko lm. ze znaczeniem lp.) starość"}, {"hebrew": "בְּאֵר", "translit": "bə’ēr", "polish": "(lm. -ôt; st. constr. lm. בְּאֵרוֹת) studnia, dół"}, {"hebrew": "עֳנִי", "translit": "‘ŏnî", "polish": "(zob. § 112) utrapienie, niedola"}, {"hebrew": "פָּקַד", "translit": "pāqad", "polish": "czasownik (impf. יִפְקֹד): dotrzymać obietnicy lub zobowiązania; zwracać uwagę na, troszczyć się; nawiedzać, odwiedzać; ustanawiać (na urząd); dokonywać przeglądu, liczyć (np. wojsko)"}, {"hebrew": "רַע", "translit": "ra‘", "polish": "czasownik: być złym (por. תַּם, § 87; rdzeń רעע)"}, {"hebrew": "תָּעָה", "translit": "tā‘āh", "polish": "czasownik: błąkać się, zabłądzić, tułać się"}, {"hebrew": "כָּלָה", "translit": "kālāh", "polish": "czasownik: być skończonym, dokonanym, zakończonym, dobiec końca"}, {"hebrew": "אַחֲרֵי כֵן", "translit": "’aḥărê kēn", "polish": "przysłówek: potem, następnie, po tym"}, {"hebrew": "מַה־לְּךָ", "translit": "mah-ləkā", "polish": "wyrażenie idiomatyczne: co ci jest? co masz? (dosł. „co tobie?”)"}], "Lekcja 28": [{"hebrew": "יָכֹל", "translit": "yākōl", "polish": "czasownik: móc, być w stanie; (+ לְ) przemóc, przezwyciężyć"}, {"hebrew": "חָפֵץ", "translit": "ḥāpēṣ", "polish": "czasownik (impf. יַחְפֹּץ): mieć upodobanie w; pragnąć (zrobić coś + bezokolicznik)"}, {"hebrew": "חָדַל", "translit": "ḥādal", "polish": "czasownik (impf. יֶחְדַּל): ustawać, przestawać (nieprzech.); zaprzestać (robienia czegoś + bezokolicznik)"}, {"hebrew": "תַּם", "translit": "tam", "polish": "czasownik (zob. § 87): być skończonym, dokonanym; skończyć (robienie czegoś + bezokolicznik)"}, {"hebrew": "אָסַף", "translit": "’āsap", "polish": "czasownik (impf. יֶאֱסֹף): zbierać, gromadzić"}, {"hebrew": "תֹּאַר", "translit": "tō’ar", "polish": "postać, wygląd zewnętrzny, kształt"}, {"hebrew": "מִשְׁתֶּה", "translit": "mišteh", "polish": "uczta"}, {"hebrew": "אַהֲבָה", "translit": "’ahăbāh", "polish": "miłość [używane jako bezokolicznik konstrukcyjny od אָהַב]"}, {"hebrew": "אֵם", "translit": "’ēm", "polish": "(z sufiksem אִמִּי; lm. -ôt) matka"}, {"hebrew": "יַעַן", "translit": "ya‘an", "polish": "przyimek / spójnik: z powodu, ponieważ [przyimki często używane przed bezokolicznikiem konstrukcyjnym: עַד – aż do; אַחֲרֵי – po; בְּ – gdy, podczas; כְּ – gdy, kiedy; לְמַעַן – aby, żeby; יַעַן – z powodu, ponieważ]"}], "Lekcja 29": [{"hebrew": "מְגוּרִים", "translit": "məgûrîm", "polish": "(tylko lm.) miejsce pobytu, mieszkanie (jako przybysza)"}, {"hebrew": "כְּתֹנֶת / כֻּתֹּנֶת", "translit": "kətōnet / kuttōnet", "polish": "(lm. -ôt) tunika, szata spodnia"}, {"hebrew": "נֶדֶר", "translit": "neder", "polish": "(także נֵדֶר nēder; z sufiksem נִדְרִי; lm. -îm) ślub, przyrzeczenie (złożone Bogu)"}, {"hebrew": "תּוֹלְדוֹת", "translit": "tôlədôt", "polish": "(tylko lm.) dzieje, historia, rodowód"}, {"hebrew": "יִגַּשׁ", "translit": "yiggaš", "polish": "czasownik (perfectum nieużywane): zbliżać się, podchodzić [zwykle z אֶל]"}, {"hebrew": "נָדַר", "translit": "nādar", "polish": "czasownik (impf. יִדֹּר): złożyć ślub"}, {"hebrew": "גָּעַר", "translit": "gā‘ar", "polish": "czasownik (impf. יִגְעַר): łajać, karcić, gromić"}, {"hebrew": "שָׂנֵא", "translit": "śānē’", "polish": "czasownik (impf. יִשְׂנָא): nienawidzić"}, {"hebrew": "הַב", "translit": "hab", "polish": "czasownik ułomny, występujący tylko w trybie rozkazującym: הַב, הָבָה, הָבִי, הָבוּ – daj(cie)! dalej! no!"}, {"hebrew": "נָשָׂא", "translit": "nāśā’", "polish": "czasownik (impf. יִשָּׂא): podnosić, unosić, nieść"}, {"hebrew": "צָעִיר", "translit": "ṣā‘îr", "polish": "przymiotnik: mały, młody, najmłodszy"}, {"hebrew": "שְׁנַיִם", "translit": "šənayim", "polish": "liczebnik (r.m.): dwa; st. constr. שְׁנֵי šənê [forma absolutna może stać przed lub po rzeczowniku w lm.: שְׁנַיִם אֲנָשִׁים lub אֲנָשִׁים שְׁנַיִם; forma constr. tylko przed rzeczownikiem: שְׁנֵי אֲנָשִׁים]"}, {"hebrew": "שְׁתַּיִם", "translit": "štayim", "polish": "liczebnik (r.ż.): dwie; st. constr. שְׁתֵּי štê [np. שְׁתַּיִם נָשִׁים lub נָשִׁים שְׁתַּיִם; שְׁתֵּי נָשִׁים]"}, {"hebrew": "רָחֵל", "translit": "Rāḥēl", "polish": "imię własne: Rachela"}, {"hebrew": "לֵאָה", "translit": "Lē’āh", "polish": "imię własne: Lea"}, {"hebrew": "לָבָן", "translit": "Lābān", "polish": "imię własne: Laban"}, {"hebrew": "יַעֲקֹב", "translit": "Ya‘ăqōb", "polish": "imię własne: Jakub"}], "Lekcja 30": [{"hebrew": "שָׁלוֹם", "translit": "šālôm", "polish": "pokój, pomyślność; stan zdrowia (kogoś); zwróć uwagę na idiom: שָׁאַל לְשָׁלוֹם לְ – pytać o zdrowie (kogoś), pozdrawiać"}, {"hebrew": "עֵמֶק", "translit": "‘ēmeq", "polish": "(z sufiksem עִמְקִי; lm. -îm) dolina, równina"}, {"hebrew": "בַּעַל", "translit": "ba‘al", "polish": "(lm. -îm) pan, właściciel, gospodarz, mąż; częste w idiomach „posiadacz, obdarzony czymś”, np. בַּעַל חֲלֹמוֹת – marzyciel (dosł. pan snów); w lm. także członkowie grupy, np. בַּעֲלֵי הַפָּרָשִׁים – jeźdźcy zawodowi; także imię własne lub przydomek bóstwa kananejskiego (Baal); rzadko odnoszone także do Boga"}, {"hebrew": "רָחוֹק", "translit": "rāḥôq", "polish": "przymiotnik: odległy, daleki; מֵרָחוֹק – z daleka, daleko"}, {"hebrew": "קָרוֹב", "translit": "qārôb", "polish": "przymiotnik: bliski, pobliski (do: אֶל)"}, {"hebrew": "קָרַב", "translit": "qārab", "polish": "czasownik (impf. יִקְרַב): być blisko, zbliżać się, podchodzić (+ אֶל, לְ, בְּ)"}, {"hebrew": "יָשֵׁן", "translit": "yāšēn", "polish": "czasownik (impf. יִישַׁן): spać"}, {"hebrew": "שָׁאַל", "translit": "šā’al", "polish": "czasownik (impf. יִשְׁאַל): prosić, pytać, radzić się, dowiadywać się, żądać (rzeczy: אֶת; osoby: מִן, לְ, אֶת)"}, {"hebrew": "עָנָה", "translit": "‘ānāh", "polish": "czasownik: odpowiadać (osobie: אֶת); + בְּ – świadczyć przeciw"}, {"hebrew": "טֶרֶם", "translit": "ṭerem", "polish": "spójnik (lub בְּטֶרֶם bəṭerem): zanim, jeszcze nie; zwykle z imperfectum, niezależnie od czasu w tłumaczeniu: טֶרֶם יִשְׁכָּב – zanim się położył / jeszcze się nie położył"}, {"hebrew": "יִשְׂרָאֵל", "translit": "Yiśrā’ēl", "polish": "imię własne: (1) Jakub (Izrael); (2) nazwa ludu: Izrael"}, {"hebrew": "יוֹסֵף", "translit": "Yôsēp", "polish": "imię własne: Józef"}], "Lekcja 31": [{"hebrew": "בּוֹר", "translit": "bôr", "polish": "(lm. -ôt) studnia, cysterna, dół; przen. grób"}, {"hebrew": "רֵעַ", "translit": "rēa‘", "polish": "(lm. -îm) przyjaciel, towarzysz, bliźni [samogłoska tematyczna jest niezmienna: lm. constr. רֵעֵי; lp. z sufiksem 3 os. lp. r.m.: רֵעֵהוּ]"}, {"hebrew": "שִׂמְלָה", "translit": "śimlāh", "polish": "(lm. -ôt) płaszcz, okrycie wierzchnie"}, {"hebrew": "שָׁפַךְ", "translit": "šāpak", "polish": "czasownik (impf. יִשְׁפֹּךְ): wylewać, przelewać (krew)"}, {"hebrew": "תָּפַשׂ", "translit": "tāpaś", "polish": "czasownik (impf. יִתְפֹּשׂ): chwytać, łapać, brać"}, {"hebrew": "נָטָה", "translit": "nāṭāh", "polish": "czasownik (impf. יִטֶּה): rozciągać, wyciągać; rozbijać (namiot); zbaczać (nieprzech.)"}, {"hebrew": "בָּכָה", "translit": "bākāh", "polish": "czasownik (impf. יִבְכֶּה): płakać, opłakiwać (kogoś)"}, {"hebrew": "שָׁחַט", "translit": "šāḥaṭ", "polish": "czasownik (impf. יִשְׁחַט): zarzynać (zwykle zwierzęta)"}, {"hebrew": "עַתָּה", "translit": "‘attāh", "polish": "przysłówek: teraz, obecnie, więc, zatem"}, {"hebrew": "רֵיק", "translit": "rêq", "polish": "przymiotnik: pusty, bezwartościowy, próżny"}, {"hebrew": "דֹּתָן", "translit": "Dōtān", "polish": "nazwa własna: Dotan, miasto ok. 21 km na północ od Sychem"}, {"hebrew": "רְאוּבֵן", "translit": "Rə’ûbēn", "polish": "imię własne: Ruben, pierworodny syn Jakuba (z Lei)"}, {"hebrew": "אִישׁ … אֶל־רֵעֵהוּ", "translit": "’îš … ’el-rē‘ēhû", "polish": "wyrażenie idiomatyczne: czasownik w lm. + אִישׁ + sufiks w lp. ma znaczenie rozdzielcze lub wzajemne: הָלְכוּ אִישׁ אֶל־בֵּיתוֹ – każdy poszedł do swego domu; וַיֹּאמְרוּ אִישׁ אֶל־רֵעֵהוּ – i mówili jeden do drugiego"}, {"hebrew": "לְכוּ / לֵךְ", "translit": "ləkû / lēk", "polish": "wyrażenie idiomatyczne: tryb rozkazujący od הָלַךְ często stoi przed innymi rozkazami jako zachęta („Dalej! No!”) i często można go pominąć w tłumaczeniu: לְכוּ וְנַהַרְגֵהוּ – chodźcie, zabijmy go!; po rozkaźniku (zwł. czasowników ruchu) może stać zaimek celownikowy bez wartości tłumaczeniowej: לֶךְ־לְךָ – idź!; סְעוּ לָכֶם – wyruszajcie!"}], "Lekcja 32": [{"hebrew": "בֶּצַע", "translit": "beṣa‘", "polish": "(z sufiksem בִּצְעִי) zysk, korzyść, pożytek; zwróć uwagę na idiom: מַה־בֶּצַע – jaki pożytek?"}, {"hebrew": "סָרִיס", "translit": "sārîs", "polish": "(lm. nieregul. סָרִיסִים) eunuch, dworzanin, urzędnik"}, {"hebrew": "אָדוֹן", "translit": "’ādôn", "polish": "(lm. -îm) pan, władca; często używany w lm. ze znaczeniem lp."}, {"hebrew": "שָׁת", "translit": "šāt", "polish": "czasownik (impf. יָשִׁית): kłaść, umieszczać, przygotowywać; synonim שָׂם"}, {"hebrew": "רָץ", "translit": "rāṣ", "polish": "czasownik (impf. יָרוּץ): biec"}, {"hebrew": "נָס", "translit": "nās", "polish": "czasownik (impf. יָנוּס): uciekać"}, {"hebrew": "רָדַף", "translit": "rādap", "polish": "czasownik (impf. יִרְדֹּף): ścigać, gonić, prześladować (dopełnienie z אֶת־ lub אַחֲרֵי)"}, {"hebrew": "קָנָה", "translit": "qānāh", "polish": "czasownik (impf. יִקְנֶה): nabywać, zdobywać, kupować"}, {"hebrew": "לִקְרַאת", "translit": "liqra(’)t", "polish": "przyimek (z sufiksami לִקְרָאתִי itd.): ku, naprzeciw, na spotkanie, przeciw"}, {"hebrew": "הִנֵּה", "translit": "hinnēh", "polish": "partykuła wprowadzająca, zwykle tłumaczona „oto”, podkreśla nagłe pojawienie się przedmiotu lub faktu; w idiomach z רָאָה lepiej ją pominąć w tłumaczeniu: רָאָה וְהִנֵּה אֲנָשִׁים בָּאִים – zobaczył ludzi, którzy przychodzili / zobaczył, że ludzie nadchodzą (nie: „zobaczył, a oto…”)"}, {"hebrew": "פַּרְעֹה", "translit": "Par‘ōh", "polish": "tytuł króla Egiptu: faraon"}, {"hebrew": "פּוֹטִיפַר", "translit": "Pôṭîpar", "polish": "imię własne: Potifar"}, {"hebrew": "גִּלְעָד", "translit": "Gil‘ād", "polish": "nazwa własna: Gilead, kraina na wschód od Jordanu"}, {"hebrew": "יְהוּדָה", "translit": "Yəhûdāh", "polish": "Juda: (1) czwarty syn Jakuba (z Lei); (2) pokolenie noszące jego imię; (3) królestwo południowe, w odróżnieniu od Izraela – królestwa północnego, w okresie podziału"}, {"hebrew": "יִשְׁמְעֵאלִים", "translit": "Yišmə‘ē(’)lîm", "polish": "Izmaelici, określenie stosowane w ST kilkakrotnie do różnych małych i mało znanych grup koczowniczych"}], "Lekcja 33": [{"hebrew": "מְאוּמָה", "translit": "mə’ûmāh", "polish": "(bez lm.) coś; z przeczeniem: nic"}, {"hebrew": "אַף", "translit": "’ap", "polish": "(z sufiksem אַפִּי; lm. podw. אַפַּיִם) nos, nozdrza (lm. podw.), twarz, gniew; jako podmiot חָרָה: חָרָה אַפּוֹ = חָרָה לוֹ – rozgniewał się; przedmiot gniewu wyraża przyimek בְּ"}, {"hebrew": "חָשַׂךְ", "translit": "ḥāśak", "polish": "czasownik (impf. יַחְשֹׂךְ): powstrzymywać, zatrzymywać dla siebie, oszczędzać"}, {"hebrew": "חָנַן", "translit": "ḥānan", "polish": "czasownik (impf. יָחֹן): okazać łaskę, być łaskawym"}, {"hebrew": "שָׁמֵם", "translit": "šāmēm", "polish": "czasownik (impf. יֵשַׁם lub יִשֹּׁם): być spustoszonym (o miejscach), być przerażonym, osłupiałym (o ludziach); imiesłów czynny שֹׁמֵם – spustoszony"}, {"hebrew": "דָּם", "translit": "dām", "polish": "czasownik (impf. יִדֹּם): milczeć, zamilknąć w osłupieniu, być osłupiałym"}, {"hebrew": "מָדַד", "translit": "mādad", "polish": "czasownik (impf. יָמֹד): mierzyć"}, {"hebrew": "עִבְרִי", "translit": "‘ibrî", "polish": "(lm. עִבְרִים; r.ż. lp. עִבְרִיָּה) Hebrajczyk (rzeczownik), hebrajski (przymiotnik)"}, {"hebrew": "כִּי אִם", "translit": "kî ’im", "polish": "spójnik: chyba że, z wyjątkiem (że); lecz, ale raczej"}, {"hebrew": "אֵיךְ", "translit": "’êk", "polish": "przysłówek pytający: jak? w jaki sposób? używany też w wykrzyknieniach"}, {"hebrew": "אֵיכָה", "translit": "’êkāh", "polish": "jak wyżej: jak? w jaki sposób?"}], "Lekcja 34": [{"hebrew": "קֵץ", "translit": "qēṣ", "polish": "(bez lm.) koniec; מִקֵּץ – po upływie, na końcu (zwykle + określenie czasu)"}, {"hebrew": "קָצֶה", "translit": "qāṣeh", "polish": "(bez lm.) koniec, kraniec, granica; מִקְצֵה – na końcu (+ czas lub miejsce)"}, {"hebrew": "פָּרָה", "translit": "pārāh", "polish": "(lm. -ôt) krowa, jałówka"}, {"hebrew": "שָׂפָה", "translit": "śāpāh", "polish": "(lm. podw. שְׂפָתַיִם; constr. lm. podw. שִׂפְתֵי) warga; brzeg, krawędź; język, mowa"}, {"hebrew": "חָכָם", "translit": "ḥākām", "polish": "(lm. -îm) mędrzec (używane też jako przymiotnik: mądry)"}, {"hebrew": "יְאֹר", "translit": "yə’ōr", "polish": "Nil (zwykle z rodzajnikiem); rzeka (w ogóle)"}, {"hebrew": "[יָקַץ]", "translit": "[yāqaṣ]", "polish": "czasownik (impf. יִיקַץ): budzić się (nieposświadczony w perfectum)"}], "Lekcja 35": [{"hebrew": "אֹכֶל", "translit": "’ōkel", "polish": "(z sufiksem אָכְלִי; bez lm.) pokarm, żywność"}, {"hebrew": "עֶרְוָה", "translit": "‘erwāh", "polish": "(bez lm.) wstyd, nagość"}, {"hebrew": "נָבוֹן", "translit": "nābôn", "polish": "przymiotnik: rozumny, roztropny, mądry (por. בִּינָה)"}, {"hebrew": "כֵּן", "translit": "kēn", "polish": "przymiotnik: uczciwy, prawy, prawdziwy"}, {"hebrew": "יטב", "translit": "yṭb", "polish": "czasownik (impf. יִיטַב; perfectum nieużywane): być dobrze, iść dobrze; używany bezosobowo z לְ, np. יִיטַב לִי – dobrze mi (dosł. będzie/jest mi dobrze)"}, {"hebrew": "רָעֵב", "translit": "rā‘ēb", "polish": "czasownik (impf. יִרְעַב): być głodnym, głodować"}, {"hebrew": "חָיָה", "translit": "ḥāyāh", "polish": "czasownik (impf. יִחְיֶה): żyć, być żywym"}, {"hebrew": "קָרָה", "translit": "qārāh", "polish": "czasownik (impf. יִקְרֶה): spotkać, natknąć się, zdarzyć się; występuje też jako קָרָא qārā’ (impf. יִקְרָא); formy obu typów czasem się mieszają"}, {"hebrew": "רַק", "translit": "raq", "polish": "przysłówek: tylko, jedynie"}, {"hebrew": "שְׁמִינִי", "translit": "šəmînî", "polish": "liczebnik porządkowy: ósmy"}, {"hebrew": "תְּשִׁיעִי", "translit": "təšî‘î", "polish": "liczebnik porządkowy: dziewiąty"}, {"hebrew": "עֲשִׂירִי", "translit": "‘ăśîrî", "polish": "liczebnik porządkowy: dziesiąty"}], "Lekcja 36": [{"hebrew": "מְרַגֵּל", "translit": "məraggēl", "polish": "(lm. -îm) szpieg, zwiadowca"}, {"hebrew": "אֱמֶת", "translit": "’ĕmet", "polish": "(z sufiksem אֲמִתִּי; bez lm.) prawda, wierność"}, {"hebrew": "בָּחַן", "translit": "bāḥan", "polish": "czasownik (impf. יִבְחַן): doświadczać, poddawać próbie, badać"}, {"hebrew": "חַי / חֵי", "translit": "ḥay / ḥê", "polish": "forma od חַי (żyjący) lub חַיִּים (życie), używana przed imionami w przysięgach: חַי אֱלֹהִים – na Boga żywego; חֵי פַרְעֹה – na życie faraona; por. אִם niżej"}, {"hebrew": "אִם", "translit": "’im", "polish": "spójnik: jeśli, jeżeli; zwróć uwagę na pełną formułę przysięgi: ḥay/ḥê X ’im + imperfectum, gdzie אִם ma znaczenie przeczące, np. חֵי פַרְעֹה אִם תֵּצְאוּ מִזֶּה כִּי־אִם… – na życie faraona, nie wyjdziecie stąd, chyba że…"}, {"hebrew": "כָּל־", "translit": "kull-", "polish": "wszystek, cały, każdy z; używane z sufiksami zaimkowymi jako dopowiedzenie: הָאֲנָשִׁים כֻּלָּם – wszyscy ludzie (dosł. ludzie, oni wszyscy); formy: כֻּלָּנוּ kullānû, כֻּלְּךָ kulləkā, כֻּלֵּךְ kullēk, כֻּלְּכֶם kulləkem, כֻּלֹּה/כֻּלּוֹ kullōh/kullô, כֻּלָּם kullām, כֻּלָּהּ kullāh"}], "Lekcja 37": [{"hebrew": "נֶפֶשׁ", "translit": "nepeš", "polish": "(z sufiksem נַפְשִׁי itd.; lm. -ôt) dusza, siła życiowa; osoba, istota żywa; z sufiksami ma wartość zaimka wzmacniającego/zwrotnego: נַפְשִׁי – ja sam, נַפְשְׁךָ – ty sam itd."}, {"hebrew": "שַׂק", "translit": "śaq", "polish": "(lm. -îm) worek; wór (szata pokutna noszona na znak żałoby)"}, {"hebrew": "מִשְׁמָר", "translit": "mišmār", "polish": "(bez lm.) miejsce odosobnienia, więzienie; posterunek straży"}, {"hebrew": "מָלוֹן", "translit": "mālôn", "polish": "miejsce noclegu, gospoda"}, {"hebrew": "אָשֵׁם", "translit": "’āšēm", "polish": "czasownik (impf. יֶאְשַׁם): być winnym; przymiotnik słowny אָשֵׁם – winny"}, {"hebrew": "לָן", "translit": "lān", "polish": "czasownik (impf. יָלִין): spędzać noc, nocować"}, {"hebrew": "נֶאֱמַן", "translit": "ne’ĕman", "polish": "czasownik (impf. יֵאָמֵן): być potwierdzonym, pewnym, godnym zaufania"}, {"hebrew": "נִשְׁאַר", "translit": "niš’ar", "polish": "czasownik (impf. יִשָּׁאֵר): pozostawać, zostać, ocaleć"}, {"hebrew": "לְבַד־", "translit": "ləbadd-", "polish": "z sufiksem: sam, tylko, samotnie, np. אֲנִי לְבַדִּי – tylko ja, ja sam"}, {"hebrew": "אֲבָל", "translit": "’ăbāl", "polish": "przysłówek: zaprawdę, rzeczywiście; jednak, wszakże [uwaga: przyimek בֵּין z sufiksami: בֵּינִי bênî, בֵּינְךָ bênəkā, בֵּינֵךְ bênēk, בֵּינוֹ bênô; lm. בֵּינֵינוּ bênênû (rzadko בֵּינוֹתֵינוּ), בֵּינֵיכֶם bênêkem, בֵּינֵיהֶם bênêhem (rzadko בֵּינוֹתָם)]"}], "Lekcja 38": [{"hebrew": "רֹאשׁ", "translit": "rō(’)š", "polish": "(lm. nieregul. רָאשִׁים, zob. § 34) głowa, naczelnik, wierzchołek"}, {"hebrew": "פֶּתַח", "translit": "petaḥ", "polish": "(z sufiksem פִּתְחִי; lm. -îm) otwór, wejście (namiotu, domu, muru itp.); używane też jako przyimek: u wejścia do"}, {"hebrew": "טַף", "translit": "ṭap", "polish": "(bez lm.) rzeczownik zbiorowy: dzieci, dziatwa; nieużywany w st. constr."}, {"hebrew": "מְעַט", "translit": "mə‘aṭ", "polish": "(bez lm.) trochę, nieco; częste w konstrukcji מְעַט מַיִם – trochę wody; także מְעַט מְעַט – po trochu, stopniowo i בְּעוֹד מְעַט – wkrótce, za chwilę; używane w wielu idiomach z podstawowym znaczeniem znikomości, małości, nieistotności"}, {"hebrew": "עוֹלָם", "translit": "‘ôlām", "polish": "(lm. -îm) słowo oznaczające długi czas, przeszły lub przyszły; stąd: wieczność, dawne czasy; zwróć uwagę na częste wyrażenia לְעוֹלָם, עַד־עוֹלָם – na zawsze, na wieki; częste też jako drugi człon konstrukcji: יְמֵי עוֹלָם – dni dawne; בְּרִית עוֹלָם – przymierze wieczne"}, {"hebrew": "נוֹתַר", "translit": "nôtar", "polish": "czasownik (impf. יִוָּתֵר): pozostawać, zostać (pozostawionym)"}, {"hebrew": "נִלְחַם", "translit": "nilḥam", "polish": "czasownik (impf. יִלָּחֵם): walczyć (+ בְּ – z)"}, {"hebrew": "נִחַם", "translit": "niḥam", "polish": "czasownik (impf. יִנָּחֵם): żałować, ubolewać; dać się pocieszyć"}, {"hebrew": "נִגַּשׁ", "translit": "niggaš", "polish": "czasownik (używa impf. Qal יִגַּשׁ): zbliżać się (+ אֶל)"}, {"hebrew": "נִצַּב", "translit": "niṣṣab", "polish": "czasownik (bez impf.): stać, stanąć, być postawionym, umieszczonym; być ustawionym na straży (dosł. być wyznaczonym do pilnowania)"}, {"hebrew": "נִפְלָא", "translit": "niplā’", "polish": "czasownik (impf. יִפָּלֵא): być zdumiewającym, cudownym"}], "Lekcja 39": [{"hebrew": "טֶבַח", "translit": "ṭebaḥ", "polish": "ubój; rzeź, masakra"}, {"hebrew": "תְּחִלָּה", "translit": "təḥillāh", "polish": "początek, pierwszy raz (jakiegoś zdarzenia)"}, {"hebrew": "צֵל", "translit": "ṣēl", "polish": "(z sufiksem צִלִּי; lm. nieregul. צְלָלִים) cień; (przen.) ochrona, schronienie"}, {"hebrew": "יָמִין", "translit": "yāmîn", "polish": "prawica; prawa ręka lub prawa strona (r.ż.)"}, {"hebrew": "שְׂמֹאל", "translit": "śəmō(’)l", "polish": "lewica; יַד שְׂמֹאל – lewa ręka lub lewa strona (r.m.)"}, {"hebrew": "לֵב", "translit": "lēb", "polish": "(z sufiksem לִבִּי; lm. -ôt) serce"}, {"hebrew": "נָם", "translit": "nām", "polish": "czasownik (impf. יָנוּם): spać, drzemać"}, {"hebrew": "טָבַח", "translit": "ṭābaḥ", "polish": "czasownik (impf. יִטְבַּח): zarzynać, dokonywać uboju (zwierząt na pokarm)"}, {"hebrew": "רָחַץ", "translit": "rāḥaṣ", "polish": "czasownik (impf. יִרְחַץ): myć, obmywać (przech. i nieprzech.)"}, {"hebrew": "נָמֵס", "translit": "nāmēs", "polish": "czasownik (Nifal od rdzenia מסס; impf. יִמַּס): topnieć, rozpływać się, topić się"}, {"hebrew": "נָכוֹן", "translit": "nākôn", "polish": "czasownik (Nifal od rdzenia כון; impf. יִכּוֹן): być mocnym, trwałym, pewnym, stałym"}, {"hebrew": "יוֹמָם", "translit": "yômām", "polish": "przysłówek: za dnia, w ciągu dnia"}], "Lekcja 40": [{"hebrew": "קִדֵּשׁ", "translit": "qiddēš", "polish": "czasownik (Piel): uświęcać (por. קָדוֹשׁ)"}, {"hebrew": "בָּעַר", "translit": "bā‘ar", "polish": "czasownik (impf. יִבְעַר): płonąć, palić (przech. lub nieprzech.)"}, {"hebrew": "בִּעֵר", "translit": "bi‘ēr", "polish": "czasownik (Piel, impf. יְבַעֵר): palić, spalać (przech.), trawić, usuwać całkowicie"}, {"hebrew": "דִּבֶּר", "translit": "dibber", "polish": "czasownik (Piel, impf. יְדַבֵּר): mówić, przemawiać (por. דָּבָר)"}, {"hebrew": "בֵּרֵךְ", "translit": "bērēk", "polish": "czasownik (Piel, impf. יְבָרֵךְ): błogosławić (por. בְּרָכָה) [zwróć uwagę na וַיְבָרֶךְ]"}, {"hebrew": "בִּקֵּשׁ", "translit": "biqqēš", "polish": "czasownik (Piel, impf. יְבַקֵּשׁ): szukać"}, {"hebrew": "שִׁלַּח", "translit": "šillaḥ", "polish": "czasownik (Piel, impf. יְשַׁלַּח): wypędzać, odsyłać, odprawiać"}, {"hebrew": "גֵּרֵשׁ", "translit": "gērēš", "polish": "czasownik (Piel, impf. יְגָרֵשׁ): wypędzać, przepędzać [zwróć uwagę na וַיְגָרֶשׁ]"}, {"hebrew": "נִאֵץ", "translit": "ni’ēṣ", "polish": "czasownik (Piel, impf. יְנַאֵץ): gardzić, lekceważyć"}, {"hebrew": "מֵאֵן", "translit": "mē’ēn", "polish": "czasownik (Piel, impf. יְמָאֵן): odmawiać"}, {"hebrew": "שֵׁרֵת", "translit": "šērēt", "polish": "czasownik (Piel, impf. יְשָׁרֵת): służyć, sprawować kult [zwróć uwagę na וַיְשָׁרֶת]"}, {"hebrew": "אוֹ", "translit": "’ô", "polish": "spójnik: albo, lub"}, {"hebrew": "כְּ…כְּ", "translit": "kə…kə", "polish": "wyrażenie idiomatyczne: wskazuje, że dwie osoby lub rzeczy są w jakiś sposób równe (tłumaczenie zależy od kontekstu): כָּמוֹךָ כְּפַרְעֹה – jesteś jak faraon / jesteś równy faraonowi; כָּמוֹךָ כָּמוֹנִי (dosł. jak ty, jak ja) – ty i ja jesteśmy równi, w tej samej sytuacji"}], "Lekcja 41": [{"hebrew": "צִוָּה", "translit": "ṣiwwāh", "polish": "czasownik (Piel, impf. יְצַוֶּה, jussyw יְצַו): rozkazywać, nakazywać; ustanawiać, powierzać (zadanie); np. וַיְצַו שֹׁפְטִים עֲלֵיהֶם – i ustanowił nad nimi sędziów; וַיְצַו אֶת־הָאֲנָשִׁים לָלֶכֶת – i rozkazał ludziom iść; וַיְצַו אֹתָם לֵאמֹר… – i nakazał im, mówiąc…; וַיְצַו אֹתָם בְּיַד מַלְאָכוֹ – i powierzył ich pieczy swego posłańca"}, {"hebrew": "הִלֵּל", "translit": "hillēl", "polish": "czasownik (Piel, impf. יְהַלֵּל): chwalić, wysławiać; zwróć uwagę na הַלְלוּ־יָהּ – Alleluja, chwalcie Jah(we)"}, {"hebrew": "כִּסָּה", "translit": "kissāh", "polish": "czasownik (Piel, impf. יְכַסֶּה, jussyw יְכַס): przykrywać, okrywać, ukrywać"}, {"hebrew": "עִנָּה", "translit": "‘innāh", "polish": "czasownik (Piel, impf. יְעַנֶּה, jussyw יְעַן): uciskać, gnębić (por. עֳנִי)"}, {"hebrew": "סִפֵּר", "translit": "sippēr", "polish": "czasownik (Piel, impf. יְסַפֵּר): mówić, opowiadać (por. סֵפֶר)"}, {"hebrew": "קִלֵּל", "translit": "qillēl", "polish": "czasownik (Piel, impf. יְקַלֵּל): przeklinać, złorzeczyć"}, {"hebrew": "עָרַב", "translit": "‘ārab", "polish": "czasownik (impf. יַעֲרֹב): ręczyć, dawać poręczenie, być zakładnikiem"}, {"hebrew": "קָשַׁר", "translit": "qāšar", "polish": "czasownik (impf. יִקְשֹׁר): wiązać (’et + coś + ‘al [do] + coś); związać się, spiskować (‘al – przeciw)"}, {"hebrew": "שֵׂיבָה", "translit": "śêbāh", "polish": "siwe włosy, siwizna, starość"}, {"hebrew": "שְׁאוֹל", "translit": "šə’ôl", "polish": "Szeol, otchłań, kraina umarłych"}, {"hebrew": "אַךְ", "translit": "’ak", "polish": "przysłówek: z pewnością, zaiste, bez wątpienia; ale, jednak, tylko"}, {"hebrew": "עַד־הֵנָּה", "translit": "‘ad-hēnnāh", "polish": "przysłówek: dotąd, dotychczas"}], "Lekcja 42": [{"hebrew": "זָעַק", "translit": "zā‘aq", "polish": "czasownik (impf. יִזְעַק): wołać, krzyczeć – synonim (i dublet) צָעַק"}, {"hebrew": "סָר", "translit": "sār", "polish": "czasownik (impf. יָסוּר): zbaczać, skręcać (z obranego kierunku), odchodzić, oddalać się (wszystkie nieprzechodnie)"}, {"hebrew": "חִלֵּל", "translit": "ḥillēl", "polish": "czasownik (Piel, impf. יְחַלֵּל): bezcześcić, kalać, znieważać"}, {"hebrew": "כִּפֶּר", "translit": "kipper", "polish": "czasownik (Piel, impf. יְכַפֵּר): przebłagać, dokonać przebłagania, odpokutować"}, {"hebrew": "נִחַם", "translit": "niḥam", "polish": "czasownik (Piel, impf. יְנַחֵם): pocieszać (por. Nifal נִחַם)"}, {"hebrew": "שִׂמַּח", "translit": "śimmaḥ", "polish": "czasownik (Piel, impf. יְשַׂמַּח): rozweselać, radować (kogoś) (por. שָׂמַח, שִׂמְחָה)"}, {"hebrew": "חֹתֵן", "translit": "ḥōtēn", "polish": "teść"}, {"hebrew": "לֶהָבָה", "translit": "lehābāh", "polish": "(st. constr. לַבַּת lub לֶהָבַת; lm. -ôt) płomień"}, {"hebrew": "נַעַל", "translit": "na‘al", "polish": "(lm. -îm) but, sandał (r.ż.)"}, {"hebrew": "קֹדֶשׁ", "translit": "qōdeš", "polish": "(lm. -îm) świętość, sacrum"}, {"hebrew": "עָוֹן", "translit": "‘āwōn", "polish": "(lm. -ôt) wina, nieprawość; kara"}, {"hebrew": "מַדּוּעַ", "translit": "maddûa‘", "polish": "przysłówek pytający: dlaczego? z jakiego powodu?"}, {"hebrew": "הֲלֹם", "translit": "hălōm", "polish": "przysłówek: tu, tutaj (w to miejsce) (rzadszy synonim הֵנָּה)"}, {"hebrew": "מֹשֶׁה", "translit": "Mōšeh", "polish": "imię własne: Mojżesz"}, {"hebrew": "מִדְיָן", "translit": "Midyān", "polish": "nazwa własna: Madian, kraina w północno-zachodniej Arabii"}, {"hebrew": "יִתְרוֹ", "translit": "Yitrô", "polish": "imię własne: Jetro, teść Mojżesza"}, {"hebrew": "חֹרֵב", "translit": "Ḥōrēb", "polish": "nazwa własna: góra Horeb, inna nazwa góry Synaj, której położenie geograficzne jest sporne"}], "Lekcja 43": [{"hebrew": "הֶאֱבִיד", "translit": "he’ĕbîd", "polish": "czasownik (Hifil od אָבַד): niszczyć, zabijać"}, {"hebrew": "הֶאֱמִין", "translit": "he’ĕmîn", "polish": "czasownik (Hifil od נֶאֱמַן): wierzyć, ufać"}, {"hebrew": "הִגְדִּיל", "translit": "higdîl", "polish": "czasownik (Hifil od גָּדַל): wywyższać, czynić wielkim"}, {"hebrew": "הֶעֱבִיר", "translit": "he‘ĕbîr", "polish": "czasownik (Hifil od עָבַר): przeprowadzać, przenosić przez, kazać przejść"}, {"hebrew": "הֶעֱמִיד", "translit": "he‘ĕmîd", "polish": "czasownik (Hifil od עָמַד): stawiać, ustanawiać, ustalać"}, {"hebrew": "הִקְרִיב", "translit": "hiqrîb", "polish": "czasownik (Hifil od קָרַב): przedstawiać, składać (ofiarę), przybliżać"}, {"hebrew": "הִזְכִּיר", "translit": "hizkîr", "polish": "czasownik (Hifil od זָכַר): przypominać, sprawić, by pamiętano; przywoływać pamięć; wspominać (wymieniać)"}, {"hebrew": "הֶחֱזִיק", "translit": "heḥĕzîq", "polish": "czasownik (Hifil od חָזַק): chwytać, opanowywać, zawładnąć"}, {"hebrew": "הִגִּישׁ", "translit": "higgîš", "polish": "czasownik (Hifil od נִגַּשׁ): przybliżać, przynosić blisko"}, {"hebrew": "הִצִּיב", "translit": "hiṣṣîb", "polish": "czasownik (Hifil od נִצַּב): stawiać, umieszczać, ustanawiać"}, {"hebrew": "הִבִּיט", "translit": "hibbîṭ", "polish": "czasownik (Hifil, rdzeń נבט): patrzeć (na: אֶל, עַל); spoglądać na (+ dopełnienie bliższe)"}, {"hebrew": "הִגִּיד", "translit": "higgîd", "polish": "czasownik (Hifil, rdzeń נגד): opowiadać, oznajmiać, donosić (coś) (komuś: לְ)"}, {"hebrew": "הִצִּיל", "translit": "hiṣṣîl", "polish": "czasownik (Hifil, rdzeń נצל): ratować, wybawiać, uwalniać"}, {"hebrew": "הִשִּׂיג", "translit": "hiśśîg", "polish": "czasownik (Hifil, rdzeń נשׂג): dosięgnąć, dojść do, dogonić"}, {"hebrew": "הִסְתִּיר", "translit": "histîr", "polish": "czasownik (Hifil, rdzeń סתר): ukrywać (przech.), chować się"}, {"hebrew": "נִקְרָה", "translit": "niqrāh", "polish": "czasownik (Nifal, impf. יִקָּרֶה): znaleźć się, wyjść naprzeciw, stawić się, spotkać (+ אֶל, עַל, בְּ)"}, {"hebrew": "נִקְרָא", "translit": "niqrā’", "polish": "czasownik (Nifal, impf. יִקָּרֵא): znaleźć się, wyjść naprzeciw, stawić się, spotkać (+ אֶל, עַל, בְּ)"}, {"hebrew": "נִצַּל", "translit": "niṣṣal", "polish": "czasownik (Nifal): zostać wybawionym, uratowanym [czasowniki Hifil od rdzeni, których Qal jest nieznany lub rzadki, mają często odpowiedni Nifal – jak נֶאֱמַן, נִצַּב, נִגַּשׁ]"}, {"hebrew": "נִסְתַּר", "translit": "nistar", "polish": "czasownik (Nifal): ukrywać się, chować się"}, {"hebrew": "חָלָב", "translit": "ḥālāb", "polish": "(st. constr. nieregul. חֲלֵב; bez lm.) mleko"}, {"hebrew": "דְּבַשׁ", "translit": "dəbaš", "polish": "miód"}, {"hebrew": "זֵכֶר", "translit": "zēker", "polish": "(z sufiksem זִכְרִי; bez lm.) pamięć, wspomnienie, pamiątka"}, {"hebrew": "אוֹת", "translit": "’ôt", "polish": "(lm. -ôt) znak, omen"}, {"hebrew": "דּוֹר", "translit": "dôr", "polish": "(lm. -îm lub -ôt) pokolenie, odpowiadający mu okres czasu"}, {"hebrew": "רָחָב", "translit": "rāḥāb", "polish": "przymiotnik: szeroki, przestronny"}], "Lekcja 44": [{"hebrew": "הִשְׁמִיעַ", "translit": "hišmîa‘", "polish": "czasownik (Hifil): dać usłyszeć; ogłaszać, obwieszczać"}, {"hebrew": "הִמְצִיא", "translit": "himṣî’", "polish": "czasownik (Hifil): dać znaleźć; podawać, dostarczać (= dać znaleźć)"}, {"hebrew": "הֶחֱטִיא", "translit": "heḥĕṭî’", "polish": "czasownik (Hifil): przywieść do grzechu, sprawić, że ktoś grzeszy"}, {"hebrew": "הִצְלִיחַ", "translit": "hiṣlîaḥ", "polish": "czasownik (Hifil): darzyć powodzeniem; mieć powodzenie, prosperować"}, {"hebrew": "הִשְׁלִיךְ", "translit": "hišlîk", "polish": "czasownik (Hifil): rzucać, ciskać"}, {"hebrew": "הִשְׁמִיד", "translit": "hišmîd", "polish": "czasownik (Hifil): niszczyć, wytępić"}, {"hebrew": "הֶאֱרִיךְ", "translit": "he’ĕrîk", "polish": "czasownik (Hifil): przedłużać (przech.); być długim (nieprzech.)"}, {"hebrew": "זָבַח", "translit": "zābaḥ", "polish": "czasownik (impf. יִזְבַּח): składać ofiarę (krwawą)"}, {"hebrew": "גָּנַב", "translit": "gānab", "polish": "czasownik (impf. יִגְנֹב): kraść"}, {"hebrew": "רָצַח", "translit": "rāṣaḥ", "polish": "czasownik (impf. יִרְצַח): zabijać (umyślnie lub nieumyślnie), mordować"}, {"hebrew": "מַטֶּה", "translit": "maṭṭeh", "polish": "(lm. -ôt) laska, kij, różdżka; pokolenie (plemię)"}, {"hebrew": "כַּף", "translit": "kap", "polish": "(z sufiksem כַּפִּי; lm. podw. כַּפַּיִם; lm. -ôt) dłoń, wnętrze dłoni; podeszwa stopy"}, {"hebrew": "הֵן", "translit": "hēn", "polish": "przysłówek: oto; jeśli (synonim הִנֵּה)"}], "Lekcja 45": [{"hebrew": "הוֹשִׁיב", "translit": "hôšîb", "polish": "czasownik (Hifil): osiedlać, kazać zamieszkać; sadzać, umieszczać (kogoś w miejscu) (por. יָשַׁב)"}, {"hebrew": "הוֹרִיד", "translit": "hôrîd", "polish": "czasownik (Hifil): sprowadzać w dół, znosić (por. יָרַד)"}, {"hebrew": "הוֹלִיד", "translit": "hôlîd", "polish": "czasownik (Hifil): płodzić, zrodzić (por. יָלַד)"}, {"hebrew": "הוֹדִיעַ", "translit": "hôdîa‘", "polish": "czasownik (Hifil): oznajmiać, dać poznać; uczyć (kogoś); ogłaszać, obwieszczać (coś) (por. יָדַע)"}, {"hebrew": "הוֹצִיא", "translit": "hôṣî’", "polish": "czasownik (Hifil): wyprowadzać, wynosić (por. יָצָא)"}, {"hebrew": "הוֹלִיךְ", "translit": "hôlîk", "polish": "czasownik (Hifil): kazać iść; prowadzić, wieść (por. הָלַךְ)"}, {"hebrew": "הוֹסִיף", "translit": "hôsîp", "polish": "czasownik (Hifil): czynić znowu; kontynuować robienie czegoś, dodawać; dwie częste konstrukcje: הוֹסִיף לָצוּם i הוֹסִיף וַיָּצָם – pościł znowu, nadal pościł (w drugiej czasowniki są po prostu współrzędne); może też znaczyć „dodawać”, tłumaczenie zależy od kontekstu: וְהֹסַפְתִּי עַל־יָמֶיךָ חֲמֵשׁ עֶשְׂרֵה שָׁנָה – dodam do twoich dni piętnaście lat; הוֹסַפְתָּ חָכְמָה… אֶל־הַשְּׁמוּעָה אֲשֶׁר שָׁמַעְתִּי – jesteś mądrzejszy, niż słyszałem (dosł. dodałeś mądrości do wieści, którą słyszałem); zwróć uwagę na formułę: כֹּה יַעֲשֶׂה לִּי יהוה וְכֹה יוֹסִיף – niech mi to uczyni Pan i jeszcze dorzuci (jeśli to prawda / jeśli to nieprawda)"}, {"hebrew": "הוֹשִׁיעַ", "translit": "hôšîa‘", "polish": "czasownik (Hifil): ratować, wybawiać, zbawiać"}, {"hebrew": "הוֹכִיחַ", "translit": "hôkîaḥ", "polish": "czasownik (Hifil): karcić, upominać, napominać; rozstrzygać"}, {"hebrew": "קִנֵּא", "translit": "qinnē’", "polish": "czasownik (Piel): być zazdrosnym o (אֶת־ lub בְּ + osoba); gorliwie zabiegać o, płonąć gorliwością dla (לְ)"}, {"hebrew": "פֶּסֶל", "translit": "pesel", "polish": "(lm. nieregul. פְּסִילִים) bożek, posąg, rzeźba (bałwan)"}, {"hebrew": "אֵל", "translit": "’ēl", "polish": "(lm. -îm) bóg; Bóg (z rodzajnikiem lub bez)"}, {"hebrew": "שָׁוְא", "translit": "šāw’", "polish": "pustka, marność; לַשָּׁוְא – na próżno, nadaremnie"}, {"hebrew": "גֵּר", "translit": "gēr", "polish": "(lm. -îm) przybysz, obcy osiadły, wygnaniec"}, {"hebrew": "שׁוֹר", "translit": "šôr", "polish": "sztuka bydła, wół (lp. odpowiadająca zbiorowemu בָּקָר)"}, {"hebrew": "מִמַּעַל", "translit": "mimma‘al", "polish": "przysłówek: powyżej, w górze; + לְ (= przyimek): nad"}, {"hebrew": "מִתַּחַת", "translit": "mittaḥat", "polish": "przysłówek: poniżej, na dole; + לְ (= przyimek): pod"}], "Lekcja 46": [{"hebrew": "הֶרְאָה", "translit": "her’āh", "polish": "czasownik (Hifil): dać zobaczyć; pokazywać (por. רָאָה)"}, {"hebrew": "הִכָּה", "translit": "hikkāh", "polish": "czasownik (Hifil, rdzeń נכה): uderzać, bić, zabijać"}, {"hebrew": "הוֹדָה", "translit": "hôdāh", "polish": "czasownik (Hifil, rdzeń ידה): dziękować, wysławiać; w imperfectum h czasem anomalnie zachowane: יְהוֹדֶה = יוֹדֶה"}, {"hebrew": "הִשְׁקָה", "translit": "hišqāh", "polish": "czasownik (Hifil): dawać pić, poić; używany jako kauzatyw od שָׁתָה"}, {"hebrew": "הוֹרָה", "translit": "hôrāh", "polish": "czasownik (Hifil, rdzeń ירה): rzucać, strzelać (z łuku); kierować, nauczać"}, {"hebrew": "הֶעֱלָה", "translit": "he‘ĕlāh", "polish": "czasownik (Hifil): wyprowadzać w górę, wnosić, kazać wejść; składać ofiarę (por. עָלָה)"}, {"hebrew": "גָּלָה", "translit": "gālāh", "polish": "czasownik (impf. יִגְלֶה): odsłaniać, objawiać; iść na wygnanie; גָּלָה אֶת־אָזְנִי – powiadomił mnie (dosł. odsłonił moje ucho)"}, {"hebrew": "הִגְלָה", "translit": "higlāh", "polish": "czasownik (Hifil): deportować, uprowadzić na wygnanie"}, {"hebrew": "לָמַד", "translit": "lāmad", "polish": "czasownik (impf. יִלְמַד): uczyć się"}, {"hebrew": "לִמֵּד", "translit": "limmēd", "polish": "czasownik (Piel, impf. יְלַמֵּד): uczyć (kogoś), nauczać"}, {"hebrew": "רָבָה", "translit": "rābāh", "polish": "czasownik (impf. יִרְבֶּה): być (stać się) licznym, mnożyć się; być wielkim"}, {"hebrew": "הִרְבָּה", "translit": "hirbāh", "polish": "czasownik (Hifil): pomnażać, zwiększać (przech.); czynić licznym"}, {"hebrew": "חֹק", "translit": "ḥōq", "polish": "(z sufiksem חֻקִּי; lm. -îm) ustawa, przepis, ustawa (Boża)"}, {"hebrew": "חֻקָּה", "translit": "ḥuqqāh", "polish": "(lm. -ôt) ustawa, przepis"}, {"hebrew": "מִשְׁפָּט", "translit": "mišpāṭ", "polish": "(lm. -îm) sąd, prawo; wyrok, rozstrzygnięcie sądu"}, {"hebrew": "לֵבָב", "translit": "lēbāb", "polish": "(lm. -ôt) serce (synonim לֵב)"}], "Lekcja 47": [{"hebrew": "זָנָה", "translit": "zānāh", "polish": "czasownik (impf. יִזְנֶה): uprawiać nierząd; postępować rozpustnie; זֹנָה – nierządnica"}, {"hebrew": "מִהֵר", "translit": "mihēr", "polish": "czasownik (Piel, impf. יְמַהֵר): śpieszyć się; bezokolicznik absolutny מַהֵר używany jako przysłówek: szybko, prędko"}, {"hebrew": "עָרַךְ", "translit": "‘ārak", "polish": "czasownik (impf. יַעֲרֹךְ): układać, ustawiać w porządku; ustawiać się w szyku (bojowym)"}, {"hebrew": "הֶחֱרִים", "translit": "heḥĕrîm", "polish": "czasownik (Hifil, impf. יַחֲרִים): niszczyć, wytępić (często jako religijny akt obłożenia klątwą – cherem)"}, {"hebrew": "הֵכִין", "translit": "hēkîn", "polish": "czasownik (Hifil, impf. יָכִין): przygotowywać, sporządzać; ustanawiać, utwierdzać (por. נָכוֹן)"}, {"hebrew": "הֵבִין", "translit": "hēbîn", "polish": "czasownik (Hifil, impf. יָבִין): dostrzegać, rozważać, rozumieć, pojmować; dać zrozumieć (por. בִּינָה)"}, {"hebrew": "הֵסִיר", "translit": "hēsîr", "polish": "czasownik (Hifil, impf. יָסִיר): usuwać, odsuwać, odwracać (przech.) (por. סָר)"}, {"hebrew": "נָח", "translit": "nāḥ", "polish": "czasownik (impf. יָנוּחַ): odpoczywać, osiąść; są dwa pokrewne czasowniki w Hifil: (1) הֵנִיחַ (impf. יָנִיחַ) – dać odpocznienie, zapewnić spokój, uspokoić; (2) הִנִּיחַ (impf. יַנִּיחַ) – położyć, złożyć, zostawić (w spokoju)"}, {"hebrew": "רָם", "translit": "rām", "polish": "czasownik (impf. יָרוּם): być wysokim, wyniosłym, wywyższonym; הֵרִים (impf. יָרִים) – podnosić, wznosić"}, {"hebrew": "הֵשִׁיב", "translit": "hēšîb", "polish": "czasownik (Hifil, impf. יָשִׁיב): przywracać, sprowadzać z powrotem, odprowadzać (por. שָׁב)"}, {"hebrew": "הֵבִיא", "translit": "hēbî’", "polish": "czasownik (Hifil, impf. יָבִיא): przyprowadzać, przynosić (por. בָּא)"}, {"hebrew": "גָּג", "translit": "gāg", "polish": "(z sufiksem גַּגִּי; lm. -ôt) dach"}, {"hebrew": "יְהוֹשֻׁעַ בִּן־נוּן", "translit": "Yəhôšua‘ bin-Nûn", "polish": "imię własne: Jozue, syn Nuna"}, {"hebrew": "יְרִחוֹ", "translit": "Yərîḥô", "polish": "nazwa własna: Jerycho, ważne miasto w dolnej dolinie Jordanu"}, {"hebrew": "שִׁטִּים", "translit": "Šiṭṭîm", "polish": "nazwa własna: Szittim, niezidentyfikowane miejsce po drugiej stronie Jordanu naprzeciw Jerycha, gdzie Izraelici rozbili obóz przed przekroczeniem rzeki"}, {"hebrew": "רָחָב", "translit": "Rāḥāb", "polish": "imię własne: Rachab, nierządnica z Jerycha"}, {"hebrew": "סִיחוֹן", "translit": "Sîḥôn", "polish": "imię własne: Sichon, król Cheszbonu (na wschód od Jordanu), który wraz z Ogiem, królem Baszanu, został pokonany przez Izraelitów w drodze do Kanaanu"}, {"hebrew": "עוֹג", "translit": "‘Ôg", "polish": "imię własne: Og (zob. Sichon wyżej)"}], "Lekcja 48": [{"hebrew": "הֵרַע", "translit": "hēra‘", "polish": "czasownik (Hifil, rdzeń רעע): wyrządzać zło, krzywdzić (z dopełnieniem bliższym lub z לְ/בְּ); postępować przewrotnie, źle"}, {"hebrew": "הֵסֵב", "translit": "hēsēb", "polish": "czasownik (Hifil, rdzeń סבב): odwracać, oddalać, obracać (wszystkie przech.); kazać obejść, zawrócić"}, {"hebrew": "הֵחֵל", "translit": "hēḥēl", "polish": "czasownik (Hifil, rdzeń חלל): zaczynać (zwykle z bezokolicznikiem dopełniającym)"}, {"hebrew": "הֵפֵר", "translit": "hēpēr", "polish": "czasownik (Hifil, rdzeń פרר): łamać, niszczyć, unieważniać"}, {"hebrew": "הִשְׁכִּים", "translit": "hiškîm", "polish": "czasownik (Hifil): zrobić coś wcześnie rano, wstać wcześnie (zob. § 173)"}, {"hebrew": "הוֹאִיל", "translit": "hô’îl", "polish": "czasownik (Hifil): zgodzić się, zechcieć, zrobić coś chętnie (zob. § 173)"}, {"hebrew": "נִשְׁבַּע", "translit": "nišba‘", "polish": "czasownik (Nifal): przysięgać; obiecać (coś) pod przysięgą"}, {"hebrew": "הִשְׁבִּיעַ", "translit": "hišbîa‘", "polish": "czasownik (Hifil): zaprzysięgać, kazać przysiąc"}, {"hebrew": "חִיָּה", "translit": "ḥiyyāh", "polish": "czasownik (Piel): zachować przy życiu, ożywić, przywrócić życie"}, {"hebrew": "הֶחֱיָה", "translit": "heḥĕyāh", "polish": "czasownik (Hifil): idem – zachować przy życiu, ożywić (nieużywany w imperfectum)"}, {"hebrew": "פָּגַע", "translit": "pāga‘", "polish": "czasownik (impf. יִפְגַּע): spotkać, natknąć się (z dopełnieniem bliższym lub z בְּ)"}, {"hebrew": "שְׁבוּעָה", "translit": "šəbû‘āh", "polish": "(lm. -ôt) przysięga"}, {"hebrew": "חוֹמָה", "translit": "ḥômāh", "polish": "(lm. -ôt) mur (miejski)"}, {"hebrew": "דֶּלֶת", "translit": "delet", "polish": "(z sufiksem דַּלְתִּי; lm. podw. דְּלָתַיִם; lm. דְּלָתוֹת) drzwi (domu lub pokoju)"}, {"hebrew": "בְּעַד", "translit": "bə‘ad", "polish": "przyimek: przez; tłumaczenie bardzo różne: po czasownikach modlitwy lub prośby – za, na rzecz (kogoś); zwróć uwagę na użycie z czasownikami zamykania: וַיִּסְגְּרוּ בַּעֲדָם – zamknęli się (w środku); סָגַר יהוה בְּעַד רַחְמָהּ – Pan zamknął jej łono; ma też znaczenie „wokół, otaczając”: וְאַתָּה מָגֵן בַּעֲדִי – Ty jesteś tarczą wokół mnie"}, {"hebrew": "עַל־יַד", "translit": "‘al-yad", "polish": "przyimek: obok, przy, w towarzystwie, u boku"}], "Lekcja 49": [{"hebrew": "מָשַׁל", "translit": "māšal", "polish": "czasownik (impf. יִמְשֹׁל): panować, rządzić (dopełnienie z בְּ)"}, {"hebrew": "יָשַׁר", "translit": "yāšar", "polish": "czasownik (impf. יִישַׁר): być miłym, przyjemnym; być prawym, uczciwym"}, {"hebrew": "קָצַף", "translit": "qāṣap", "polish": "czasownik (impf. יִקְצֹף): gniewać się, rozgniewać się (עַל – na)"}, {"hebrew": "שָׁכַן", "translit": "šākan", "polish": "czasownik (impf. יִשְׁכֹּן): osiedlać się, mieszkać, przebywać"}, {"hebrew": "חָזַק", "translit": "ḥāzaq", "polish": "czasownik (impf. יֶחֱזַק): być silnym, mocnym, twardym"}, {"hebrew": "הָגָה", "translit": "hāgāh", "polish": "czasownik (impf. יֶהְגֶּה): szemrać, ryczeć, jęczeć, wzdychać; rozmyślać, rozważać"}, {"hebrew": "אַרְיֵה", "translit": "’aryēh", "polish": "(bez lm.) lew"}, {"hebrew": "אֲרִי", "translit": "’ărî", "polish": "(lm. אֲרָיוֹת) lew (jak wyżej)"}, {"hebrew": "עֵת", "translit": "‘ēt", "polish": "(z sufiksem עִתִּי; lm. -îm lub -ôt) czas, czas wyznaczony, stosowna pora (r.ż.)"}, {"hebrew": "גְּדִי", "translit": "gədî", "polish": "(lm. גְּדָיִים; constr. גְּדָיֵי) koźlę"}, {"hebrew": "עֵדָה", "translit": "‘ēdāh", "polish": "(bez lm.) zgromadzenie, społeczność"}, {"hebrew": "בָּחוּר", "translit": "bāḥûr", "polish": "(lm. nieregul. בַּחוּרִים) młodzieniec"}, {"hebrew": "עָרֵל", "translit": "‘ārēl", "polish": "przymiotnik: nieobrzezany; (przen.) nieudolny, niezdolny"}, {"hebrew": "עַל־כֵּן", "translit": "‘al-kēn", "polish": "przysłówek: dlatego, przeto"}, {"hebrew": "שִׁמְשׁוֹן", "translit": "Šimšôn", "polish": "imię własne: Samson"}, {"hebrew": "תִּמְנָתָה", "translit": "Timnātāh", "polish": "nazwa własna: Timna (lub Timnata), miasto pod panowaniem Filistynów, o nieznanym dokładnym położeniu"}, {"hebrew": "פְּלִשְׁתִּים", "translit": "Pəlištîm", "polish": "Filistyni"}], "Lekcja 50": [{"hebrew": "הִתְפַּלֵּל", "translit": "hitpallēl", "polish": "czasownik (Hitpael): modlić się"}, {"hebrew": "הִתְחַנֵּן", "translit": "hitḥannēn", "polish": "czasownik (Hitpael): prosić, błagać o łaskę"}, {"hebrew": "הִתְחַבֵּא", "translit": "hitḥabbē’", "polish": "czasownik (Hitpael): ukrywać się, chować się"}, {"hebrew": "נֶחְבָּא", "translit": "neḥbā’", "polish": "czasownik (Nifal, impf. יֵחָבֵא): ukrywać się, chować się"}, {"hebrew": "הִתְהַלֵּךְ", "translit": "hithallēk", "polish": "czasownik (Hitpael): chodzić tam i z powrotem; przechadzać się, chodzić stale (nieustannie)"}, {"hebrew": "הִתְנַבֵּא", "translit": "hitnabbē’", "polish": "czasownik (Hitpael): prorokować"}, {"hebrew": "נִבָּא", "translit": "nibbā’", "polish": "czasownik (Nifal, impf. יִנָּבֵא): prorokować"}, {"hebrew": "חָרַשׁ", "translit": "ḥāraš", "polish": "czasownik (impf. יַחֲרֹשׁ): orać; ryć, rzeźbić"}, {"hebrew": "פָּרַשׂ", "translit": "pāraś", "polish": "czasownik (impf. יִפְרֹשׂ): rozpościerać, rozciągać (przech.)"}, {"hebrew": "סָפַר", "translit": "sāpar", "polish": "czasownik (impf. יִסְפֹּר): liczyć"}, {"hebrew": "מַאֲכָל", "translit": "ma’ăkāl", "polish": "(bez lm.) pokarm, jedzenie"}, {"hebrew": "מָשִׁיחַ", "translit": "māšîaḥ", "polish": "namaszczony, Mesjasz"}, {"hebrew": "עֹז", "translit": "‘ōz", "polish": "(z sufiksem עֻזִּי lub עָזִּי) siła, moc"}, {"hebrew": "תְּפִלָּה", "translit": "təpillāh", "polish": "(lm. -ôt) modlitwa"}, {"hebrew": "עֵגֶל", "translit": "‘ēgel", "polish": "(z sufiksem עֶגְלִי; lm. -îm) cielec, cielę"}, {"hebrew": "עֶגְלָה", "translit": "‘eglāh", "polish": "(lm. -ôt) jałówka"}, {"hebrew": "עַז", "translit": "‘az", "polish": "przymiotnik: silny, potężny (zob. § 22)"}, {"hebrew": "לוּלֵי", "translit": "lûlê", "polish": "spójnik: gdyby nie, jeśli nie, w przeciwnym razie"}, {"hebrew": "כֹּה", "translit": "kōh", "polish": "przysłówek: tak, w ten sposób (zwykle odnosi się do tego, co następuje)"}, {"hebrew": "אַשְׁקְלוֹן", "translit": "’Ašqəlôn", "polish": "nazwa własna: Aszkelon, ważne miasto filistyńskie na wybrzeżu, ok. 19 km na północ od Gazy"}], "Lekcja 51": [{"hebrew": "מוֹתֵת", "translit": "môtēt", "polish": "czasownik (Polel, § 180): zabijać, uśmiercać"}, {"hebrew": "כּוֹנֵן", "translit": "kônēn", "polish": "czasownik (Polel, § 180): zakładać, ustanawiać, utwierdzać"}, {"hebrew": "עוֹרֵר", "translit": "‘ôrēr", "polish": "czasownik (Polel, § 180): budzić, pobudzać, poruszać"}, {"hebrew": "רוֹמֵם", "translit": "rômēm", "polish": "czasownik (Polel, § 180): wywyższać, wysławiać"}, {"hebrew": "הִשְׁתַּחֲוָה", "translit": "hištaḥăwāh", "polish": "czasownik (§ 181): pokłonić się, oddać pokłon, upokorzyć się"}, {"hebrew": "הִתְיַצֵּב", "translit": "hityaṣṣēb", "polish": "czasownik (Hitpael): zająć pozycję, stanąć, ustawić się"}, {"hebrew": "שָׁפַט", "translit": "šāpaṭ", "polish": "czasownik (impf. יִשְׁפֹּט): sądzić"}, {"hebrew": "כִּחֵד", "translit": "kiḥēd", "polish": "czasownik (Piel, impf. יְכַחֵד): ukrywać, zatajać"}, {"hebrew": "פָּרַץ", "translit": "pāraṣ", "polish": "czasownik (impf. יִפְרֹץ): burzyć, wyłamać (wyrwę w murze); wedrzeć się (בְּ – do); rozmnażać się gwałtownie, bardzo (liczebnie, w bogactwie itp.)"}, {"hebrew": "אָרוֹן", "translit": "’ārôn", "polish": "(z rodzajnikiem הָאָרוֹן) Arka (świątyni) zawierająca tablice Prawa; skrzynia"}, {"hebrew": "זֶבַח", "translit": "zebaḥ", "polish": "(z sufiksem זִבְחִי; lm. -îm) ofiara (krwawa)"}, {"hebrew": "מֵאָה", "translit": "mē’āh", "polish": "liczebnik: sto (zob. § 182)"}, {"hebrew": "אֶלֶף", "translit": "’elep", "polish": "liczebnik: tysiąc (zob. § 182)"}, {"hebrew": "לָכֵן", "translit": "lākēn", "polish": "przysłówek: dlatego, przeto (zwykle wprowadza Boży wyrok lub oświadczenie)"}, {"hebrew": "עֵלִי", "translit": "‘Ēlî", "polish": "imię własne: Heli, kapłan Pana w Szilo, któremu powierzono Samuela"}], "Lekcja 52": [{"hebrew": "מָאַס", "translit": "mā’as", "polish": "czasownik (impf. יִמְאַס): odrzucać, gardzić, wzgardzić"}, {"hebrew": "מָלַךְ", "translit": "mālak", "polish": "czasownik (impf. יִמְלֹךְ): królować, panować (עַל / בְּ – nad); być / zostać królem"}, {"hebrew": "קָצַר", "translit": "qāṣar", "polish": "czasownik (impf. יִקְצֹר): żąć, zbierać plon"}, {"hebrew": "בָּלַע", "translit": "bāla‘", "polish": "czasownik (impf. יִבְלַע): połykać, pochłaniać"}, {"hebrew": "סָלַח", "translit": "sālaḥ", "polish": "czasownik (impf. יִסְלַח): przebaczać, darować (z לְ + osoba, której się przebacza, lub rzecz przebaczona)"}, {"hebrew": "מָרַד", "translit": "mārad", "polish": "czasownik (impf. יִמְרֹד): buntować się (עַל / בְּ – przeciw)"}, {"hebrew": "כָּשַׁל", "translit": "kāšal", "polish": "czasownik (impf. יִכְשֹׁל): potykać się, chwiać się"}, {"hebrew": "הֵעִיד", "translit": "hē‘îd", "polish": "czasownik (Hifil, impf. יָעִיד): ostrzegać, upominać (בְּ); świadczyć"}, {"hebrew": "מַעֲשֶׂה", "translit": "ma‘ăśeh", "polish": "(lm. -îm) czyn, uczynek, dzieło, praca"}, {"hebrew": "זַיִת", "translit": "zayit", "polish": "(lm. -îm) drzewo oliwne, oliwka"}, {"hebrew": "שַׂר", "translit": "śar", "polish": "(lm. -îm) książę, naczelnik, dowódca, urzędnik"}, {"hebrew": "קָצִיר", "translit": "qāṣîr", "polish": "(bez lm.) żniwo, zbiór; czas żniw"}, {"hebrew": "גּוֹי", "translit": "gôy", "polish": "(lm. -îm) lud, naród; czasem synonim עַם w odniesieniu do Izraela, ale częściej o nie-Izraelitach (poganach)"}, {"hebrew": "רָמָה", "translit": "Rāmāh", "polish": "nazwa własna: Rama, miasto w krainie Efraima; dom Samuela"}], "Lekcja 53": [{"hebrew": "חָמַל", "translit": "ḥāmal", "polish": "czasownik (impf. יַחְמֹל): oszczędzać (+ bezokolicznik: oszczędzić sobie trudu / kosztu zrobienia czegoś); litować się nad (+ עַל)"}, {"hebrew": "שִׁלֵּם", "translit": "šillēm", "polish": "czasownik (Piel, impf. יְשַׁלֵּם): zwracać, oddawać, spłacać, wynagradzać"}, {"hebrew": "מָשַׁח", "translit": "māšaḥ", "polish": "czasownik (impf. יִמְשַׁח): namaszczać"}, {"hebrew": "בָּזָה", "translit": "bāzāh", "polish": "czasownik (impf. יִבְזֶה): gardzić, lekceważyć"}, {"hebrew": "בָּקַע", "translit": "bāqa‘", "polish": "czasownik (impf. יִבְקַע): rozłupywać, rozszczepiać"}, {"hebrew": "עָזַר", "translit": "‘āzar", "polish": "czasownik (impf. יַעֲזֹר): przychodzić z pomocą, pomagać"}, {"hebrew": "רָפָא", "translit": "rāpā’", "polish": "czasownik (impf. יִרְפָּא): leczyć, uzdrawiać; Piel רִפֵּא – idem"}, {"hebrew": "כֶּבֶשׂ", "translit": "kebeś", "polish": "(lm. -îm) baranek (r.m.)"}, {"hebrew": "כִּבְשָׂה", "translit": "kibśāh", "polish": "(lm. -ôt) owieczka, jagnię (r.ż.)"}, {"hebrew": "חֵיק", "translit": "ḥêq", "polish": "łono, pierś (zanadrze)"}, {"hebrew": "חֶרֶב", "translit": "ḥereb", "polish": "(z sufiksem חַרְבִּי; lm. -ôt) miecz (r.ż.)"}, {"hebrew": "יַחְדָּו", "translit": "yaḥdāw", "polish": "przysłówek: razem"}, {"hebrew": "יַחַד", "translit": "yaḥad", "polish": "przysłówek: razem"}, {"hebrew": "עֵקֶב אֲשֶׁר / כִּי", "translit": "‘ēqeb ’ăšer / kî", "polish": "spójnik: ponieważ, za to, że"}, {"hebrew": "נֶגֶד", "translit": "neged", "polish": "przyimek: przed, naprzeciw; z sufiksami נֶגְדִּי itd.; występuje też jako לְנֶגֶד"}, {"hebrew": "אֶפֶס", "translit": "’epes", "polish": "rzadki synonim אַיִן, wyrażający brak lub nieistnienie; אֶפֶס כִּי (spójnik) – tylko że, chyba że, jednakże"}, {"hebrew": "נָתָן", "translit": "Nātān", "polish": "imię własne: Natan, prorok"}, {"hebrew": "אוּרִיָּה", "translit": "’Ûriyyāh", "polish": "imię własne: Uriasz"}, {"hebrew": "חִתִּי", "translit": "ḥittî", "polish": "przymiotnik: chetycki, Chetyta"}], "Lekcja 54": [{"hebrew": "הִטָּה", "translit": "hiṭṭāh", "polish": "czasownik (Hifil, impf. יַטֶּה): odwracać, nakłaniać, skłaniać, odsuwać na bok (wszystkie przech.)"}, {"hebrew": "פָּנָה", "translit": "pānāh", "polish": "czasownik (impf. יִפְנֶה): zwracać się (ku), odwracać się, obracać (przech. i nieprzech.)"}, {"hebrew": "נָטַשׁ", "translit": "nāṭaš", "polish": "czasownik (impf. יִטֹּשׁ): zostawiać, porzucać, pozwalać"}, {"hebrew": "חָשַׁב", "translit": "ḥāšab", "polish": "czasownik (impf. יַחְשֹׁב): myśleć, uważać za, oceniać, poczytywać (przypisywać)"}, {"hebrew": "תְּחִנָּה", "translit": "təḥinnāh", "polish": "(lm. -ôt) błaganie, prośba"}, {"hebrew": "צְדָקָה", "translit": "ṣədāqāh", "polish": "(lm. -ôt) prawość, sprawiedliwość"}, {"hebrew": "מָטָר", "translit": "māṭār", "polish": "(lm. -ôt) deszcz"}, {"hebrew": "נַחֲלָה", "translit": "naḥălāh", "polish": "(lm. -ôt) własność, posiadłość, dziedzictwo, dział"}, {"hebrew": "זְרוֹעַ", "translit": "zərôa‘", "polish": "(lm. -îm / -ôt) ramię; (przen.) siła, moc (zwykle rodzaju żeńskiego)"}, {"hebrew": "יִרְאָה", "translit": "yir’āh", "polish": "bojaźń, strach; używane też jako bezokolicznik konstrukcyjny od יָרֵא (st. constr. יִרְאַת)"}, {"hebrew": "נָכְרִי", "translit": "nokrî", "polish": "przymiotnik: obcy, cudzoziemski (r.ż. נָכְרִיָּה)"}, {"hebrew": "אָמְנָם", "translit": "’omnām", "polish": "przysłówek: zaiste, naprawdę, z pewnością"}, {"hebrew": "אֻמְנָם", "translit": "’umnām", "polish": "przysłówek: zaiste, naprawdę, z pewnością"}], "Lekcja 55": [{"hebrew": "כִּלְכֵּל", "translit": "kilkēl", "polish": "czasownik (Pilpel, impf. יְכַלְכֵּל): mieścić, podtrzymywać, utrzymywać, znosić"}, {"hebrew": "שָׁבָה", "translit": "šābāh", "polish": "czasownik (impf. יִשְׁבֶּה): uprowadzać w niewolę; Nifal – znaczenie bierne"}, {"hebrew": "רִחַם", "translit": "riḥam", "polish": "czasownik (Piel, impf. יְרַחֵם): okazywać współczucie, litować się nad, zmiłować się"}, {"hebrew": "הִבְדִּיל", "translit": "hibdîl", "polish": "czasownik (Hifil, impf. יַבְדִּיל): oddzielać, rozdzielać"}, {"hebrew": "כִּלָּה", "translit": "killāh", "polish": "czasownik (Piel, impf. יְכַלֶּה): kończyć, dokończyć, doprowadzić do końca; + bezokolicznik: skończyć (coś robić)"}, {"hebrew": "כָּרַע", "translit": "kāra‘", "polish": "czasownik (impf. יִכְרַע): klękać, zginać się, kłaniać się"}, {"hebrew": "אָנַף", "translit": "’ānap", "polish": "czasownik (impf. יֶאֱנַף): gniewać się"}, {"hebrew": "פָּשַׁע", "translit": "pāša‘", "polish": "czasownik (impf. יִפְשַׁע): buntować się, przestępować, grzeszyć (בְּ – przeciw)"}, {"hebrew": "רִנָּה", "translit": "rinnāh", "polish": "(bez lm.) okrzyk radości (rzadziej okrzyk błagalny)"}, {"hebrew": "בַּרְזֶל", "translit": "barzel", "polish": "(bez lm.) żelazo"}, {"hebrew": "פֶּשַׁע", "translit": "peša‘", "polish": "(z sufiksem פִּשְׁעִי; lm. -îm) występek, przestępstwo, wina"}, {"hebrew": "מְנוּחָה", "translit": "mənûḥāh", "polish": "(lm. -ôt) odpoczynek, miejsce odpoczynku"}, {"hebrew": "בָּרוּךְ", "translit": "bārûk", "polish": "przymiotnik: błogosławiony"}, {"hebrew": "שְׁלֹמֹה", "translit": "Šəlōmōh", "polish": "imię własne: Salomon"}]};
        localStorage.setItem(DB_KEY, JSON.stringify(books));
    }
    books = JSON.parse(localStorage.getItem(DB_KEY));
	 /// Zbieramy wszystkie słowa w kolejności lekcji (1 do 55)
let allWords = [];
const bookKey = "T. Lambdin – Wprowadzenie do hebrajskiego biblijnego";
const lessons = Object.keys(books[bookKey] || {});

// Sortujemy lekcje po numerze (Lekcja 1, 2, ..., 55)
lessons.sort((a, b) => {
    const numA = parseInt(a.replace('Lekcja ', ''));
    const numB = parseInt(b.replace('Lekcja ', ''));
    return numA - numB;
});

// Łączymy słowa z wszystkich lekcji w jedną listę
lessons.forEach(lesson => {
    allWords.push(...books[bookKey][lesson]);
});

// Tworzymy mapę: hebrajskie słowo → numer pliku MP3 (001, 002, ..., 359)
const wordToIndex = new Map();
allWords.forEach((word, idx) => {
    const fileNum = String(idx + 1).padStart(4, '0');  // 1 → '001', 2 → '002' itd.
    wordToIndex.set(word.hebrew, fileNum);
});

// Nowa funkcja speak – odtwarza MP3 zamiast speechSynthesis
function speak(hebrew) {
    const fileNum = wordToIndex.get(hebrew);
    if (fileNum) {
        // Ścieżka do folderu w assets
        const audioPath = `words_hebrew/${fileNum}.mp3`;
        const audio = new Audio(audioPath);
        
        audio.load(); // Wymuszenie załadowania pliku przed odtworzeniem
        audio.play().catch(error => {
            console.error('Błąd odtwarzania:', audioPath, error);
            // Jeśli nadal nie działa, sprawdź czy na pewno nie ma myślnika na początku pliku
        });
    } else {
        console.warn('Brak mapowania dla słowa:', hebrew);
    }
}
    let currentBook = null;
    let currentLesson = null;
    let currentWords = [];
    let currentIndex = 0;
    let isRevealed = false;
    let isReviewMode = false;

    const hebrewAlphabet = [
        { letter: "א", name: "alef", pron: "niema " },
        { letter: "ב", name: "bet", pron: "b / w" },
        { letter: "ג", name: "gimel", pron: "g" },
        { letter: "ד", name: "dalet", pron: "d" },
        { letter: "ה", name: "he", pron: "h" },
        { letter: "ו", name: "waw", pron: "w" },
        { letter: "ז", name: "zayin", pron: "z" },
        { letter: "ח", name: "chet", pron: "ch gardłowe" },
        { letter: "ט", name: "tet", pron: "t" },
        { letter: "י", name: "yod", pron: "j" },
        { letter: "כ ך", name: "kaf", pron: "k / ch" },
        { letter: "ל", name: "lamed", pron: "l" },
        { letter: "מ ם", name: "mem", pron: "m" },
        { letter: "נ ן", name: "nun", pron: "n" },
        { letter: "ס", name: "samekh", pron: "s" },
        { letter: "ע", name: "ayin", pron: "ciche" },
        { letter: "פ ף", name: "pe", pron: "p / f" },
        { letter: "צ ץ", name: "tsade", pron: "ts" },
        { letter: "ק", name: "qof", pron: "k głębokie" },
        { letter: "ר", name: "resh", pron: "r" },
        { letter: "שׁ", name: "shin", pron: "sz" },
        { letter: "שׂ", name: "sin", pron: "s" },
        { letter: "ת", name: "taw", pron: "t" }
    ];

    const practiceWords = [
        {"hebrew":"שָׁלוֹם","translit":"szalom"},
        {"hebrew":"אָדָם","translit":"adam"},
        {"hebrew":"בַּיִת","translit":"bajit"},
        {"hebrew":"יוֹם","translit":"jom"},
        {"hebrew":"מֶלֶךְ","translit":"melech"},
        {"hebrew":"טוֹב","translit":"tow"},
        {"hebrew":"גָּדוֹל","translit":"gadol"}
    ];

    const hebrewVowels = [
        { symbol: "ָ", name: "qamats", polish: "a" },
        { symbol: "ַ", name: "patach", polish: "a" },
        { symbol: "ֵ", name: "tsere", polish: "e" },
        { symbol: "ֶ", name: "segol", polish: "e" },
        { symbol: "ִ", name: "hireq", polish: "i" },
        { symbol: "ֹ", name: "holam", polish: "o" },
        { symbol: "וֹ", name: "holam male", polish: "o" },
        { symbol: "ֻ", name: "qubbuts", polish: "u" },
        { symbol: "וּ", name: "shureq", polish: "u" },
        { symbol: "ְ", name: "sheva", polish: "e ciche" }
    ];

    let alphabetIndex = 0;
    let vowelIndex = 0;
    function showScreen(name) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById(name + 'Screen').classList.add('active');
    }

 function backToApp() {} 
function backToBooks() { showScreen('book'); renderBooks(); }
    function backToMode() { showScreen('mode'); updateReviewCount(); updateQuizButton(); }
    function backToLessons() { showScreen('lesson'); }

    function renderBooks() {
        const grid = document.getElementById('bookGrid');
        grid.innerHTML = '';
        Object.keys(books).forEach(book => {
            const btn = document.createElement('div');
            btn.className = 'card-btn';
            btn.textContent = book;
            btn.onclick = () => {
                currentBook = book;
                document.getElementById('bookTitle').textContent = book;
                document.getElementById('currentBookName').textContent = book;
                showScreen('mode');
                updateReviewCount();
                updateQuizButton();
            };
            grid.appendChild(btn);
        });
    }

    function updateReviewCount() {
        document.getElementById('reviewCount').textContent = reviewPool.length;
    }

    function updateQuizButton() {
        const btn = document.getElementById('quizBtn');
        btn.classList.toggle('disabled', reviewPool.length < 10);
    }

    function addAllLessonWordsToReview() {
        const lesson = books[currentBook][currentLesson];
        lesson.forEach(word => {
            if (!reviewPool.find(w => w.hebrew === word.hebrew && w.polish === word.polish)) {
                const copy = { ...word, reps: 0, interval: 1, ease: 2.5 };
                copy.dueDate = new Date().toISOString().slice(0,10);
                reviewPool.push(copy);
            }
        });
        localStorage.setItem(REVIEW_KEY, JSON.stringify(reviewPool));
    }

    function getDueWords() {
        const today = new Date().toISOString().slice(0,10);
        return reviewPool.filter(w => !w.dueDate || w.dueDate <= today);
    }

    function scheduleWord(word, quality) {
        if (quality >= 4) {
            word.interval = (word.interval || 1) * 2;
        } else {
            word.interval = 1;
        }
        const next = new Date();
        next.setDate(next.getDate() + word.interval);
        word.dueDate = next.toISOString().slice(0,10);
        localStorage.setItem(REVIEW_KEY, JSON.stringify(reviewPool));
    }

    function openMode(mode) {
      if (mode === 'learn') {
            isReviewMode = false;
            const grid = document.getElementById('lessonGrid');
            grid.innerHTML = '';
            const keys = Object.keys(books[currentBook] || {});
            keys.sort((a,b) => parseInt(a.replace('Lekcja ','')) - parseInt(b.replace('Lekcja ','')));
            keys.forEach(l => {
                const div = document.createElement('div');
                div.className = 'card-btn';
                div.textContent = l;
                div.onclick = () => startLearning(l);
                grid.appendChild(div);
            });
            showScreen('lesson');
        } else if (mode === 'review') {
            isReviewMode = true;
	    stats.reviewSessions = (stats.reviewSessions || 0) + 1;
            localStorage.setItem(STATS_KEY, JSON.stringify(stats));
            const due = getDueWords();
            if (due.length === 0) {
                alert('Brak słów do powtórki dziś!');
                return;
            }
            currentWords = due.slice();
            currentIndex = 0;
            document.getElementById('lessonTitle').textContent = 'Powtórka';
            showCard();
            showScreen('flashcard');
        } else if (mode === 'quiz') {
            if (reviewPool.length < 10) {
                alert('Za mało przerobionych słów do quizu.');
                return;
            }
            startQuiz();
        } else if (mode === 'archive') {
            showScreen('archive');
            renderArchive();
                } else if (mode === 'stats') {
            renderStats();
            showScreen('stats');
        }
    }

    function renderArchive() {
        const list = document.getElementById('archiveList');
        list.innerHTML = '';
        if (archivePool.length === 0) {
            list.innerHTML = '<p style="color:#777;">Archiwum jest puste.</p>';
            return;
        }
        archivePool.forEach(word => {
            const div = document.createElement('div');
            div.style = 'padding:12px; background:white; margin:8px 0; border-radius:12px; box-shadow:0 4px 10px rgba(0,0,0,0.1);';
            div.innerHTML = `<strong>${word.hebrew}</strong> – ${word.polish}`;
            list.appendChild(div);
        });
    }

    function startLearning(lesson) {
        isReviewMode = false;
        currentLesson = lesson;
        currentWords = books[currentBook][lesson].slice();
        currentIndex = 0;
        isRevealed = false;
        document.getElementById('lessonTitle').textContent = lesson;
        showCard();
        showScreen('flashcard');
    }

    function showCard() {
  if (currentIndex >= currentWords.length) {
    if (!isReviewMode) {
        addAllLessonWordsToReview();
        if (!progress[currentBook]) progress[currentBook] = {};
        progress[currentBook][currentLesson] = true;
        localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));

        // Nowe przyjazne powiadomienie
        showCompletionModal();
    }
    backToMode();
    return;
}
        const w = currentWords[currentIndex];
         document.getElementById('front').innerHTML = `
            <button class="pronounce-btn" data-act="event.stopPropagation(); speak('${w.hebrew}')">🔊</button>
            <div>${w.hebrew}</div>
            ${w.translit ? `<div class="hebrew-translit">${w.translit}</div>` : ''}
        `;
        document.getElementById('back').innerHTML = `<div>${w.polish}</div>`;
        if (window.fitFlashcard) window.fitFlashcard();
        isRevealed = false;
        updateButtons();
    }

    function updateButtons() {
        document.querySelector('.btn-check').style.display = isRevealed ? 'none' : 'block';
        document.getElementById('btn-learn-master').style.display = (!isReviewMode && isRevealed) ? 'block' : 'none';
        document.getElementById('btn-learn-notmaster').style.display = (!isReviewMode && isRevealed) ? 'block' : 'none';
        document.getElementById('btn-master').style.display = (isReviewMode && isRevealed) ? 'block' : 'none';
        document.getElementById('btn-notmaster').style.display = (isReviewMode && isRevealed) ? 'block' : 'none';
        document.getElementById('btn-archive').style.display = (isReviewMode && isRevealed) ? 'block' : 'none';
    }

    document.getElementById('flashcard').onclick = () => {
        if (!isRevealed) {
            document.getElementById('flashcard').classList.add('flipped');
            isRevealed = true;
            updateButtons();
        }
    };

    document.querySelector('.btn-check').onclick = () => {
        if (!isRevealed) {
            document.getElementById('flashcard').classList.add('flipped');
            isRevealed = true;
            updateButtons();
        }
    };

    function nextCard() {
        document.getElementById('flashcard').classList.remove('flipped');
        currentIndex++;
        setTimeout(showCard, 600);
    }

    document.getElementById('btn-learn-master').onclick = nextCard;
    document.getElementById('btn-learn-notmaster').onclick = () => {
        const word = currentWords[currentIndex];
        currentWords.splice(currentIndex, 1);
        currentWords.push(word);
        document.getElementById('flashcard').classList.remove('flipped');
        setTimeout(showCard, 600);
    };

    document.getElementById('btn-master').onclick = () => { 
        scheduleWord(currentWords[currentIndex], 5); 
        nextCard(); 
    };

    document.getElementById('btn-notmaster').onclick = () => { 
        scheduleWord(currentWords[currentIndex], 2); 
        nextCard(); 
    };

    document.getElementById('btn-archive').onclick = () => {
        const word = currentWords[currentIndex];
        archivePool.push(word);
        reviewPool = reviewPool.filter(w => w.hebrew !== word.hebrew || w.polish !== word.polish);
        localStorage.setItem(ARCHIVE_KEY, JSON.stringify(archivePool));
        localStorage.setItem(REVIEW_KEY, JSON.stringify(reviewPool));
        nextCard();
    };

    function startQuiz() {
        let words = reviewPool.slice().sort(() => Math.random() - 0.5).slice(0, 10);
        let index = 0;
        let correct = 0;
        function showQuestion() {
            if (index >= words.length) {
                document.getElementById('quizSummary').innerHTML = `<strong>Wynik: ${correct}/10</strong><br>Gratulacje! 🎉`;
                document.getElementById('quizSummary').style.display = 'block';
                stats.quizCorrect += correct;
                stats.quizTotal += 10;
                localStorage.setItem(STATS_KEY, JSON.stringify(stats));
                return;
            }
            document.getElementById('quizCurrent').textContent = index + 1;
            document.getElementById('quizHebrew').textContent = words[index].hebrew;
            let options = [words[index].polish];
            let distractors = reviewPool.filter(w => w.polish !== words[index].polish)
                .sort(() => Math.random() - 0.5).slice(0,3);
            options.push(...distractors.map(w => w.polish));
            options.sort(() => Math.random() - 0.5);
            const container = document.getElementById('quizOptions');
            container.innerHTML = '';
            options.forEach(opt => {
                const btn = document.createElement('div');
                btn.className = 'quiz-option';
                btn.textContent = opt;
                btn.onclick = () => {
                    if (opt === words[index].polish) {
                        btn.classList.add('correct');
                        correct++;
                    } else {
                        btn.classList.add('wrong');
                    }
                    setTimeout(() => {
                        index++;
                        showQuestion();
                    }, 2000);
                };
                container.appendChild(btn);
            });
        }
        showQuestion();
        showScreen('quiz');
    }

    function startAlphabetLearn() {
        alphabetIndex = 0;
        updateAlphabetCard();
        showScreen('alphabetLearn');
    }

    function updateAlphabetCard() {
        const l = hebrewAlphabet[alphabetIndex];
        document.getElementById('alphabetFront').innerHTML = `
            <div style="font-size:6rem">${l.letter}</div>
            <div>${l.name}</div>
            <div>${l.pron}</div>
        `;
    }

    function nextLetter() {
        alphabetIndex = (alphabetIndex + 1) % hebrewAlphabet.length;
        updateAlphabetCard();
    }

    function prevLetter() {
        alphabetIndex = (alphabetIndex - 1 + hebrewAlphabet.length) % hebrewAlphabet.length;
        updateAlphabetCard();
    }

    function startVowelsLearn() {
        vowelIndex = 0;
        updateVowelCard();
        showScreen('vowelsLearn');
    }

    function updateVowelCard() {
        const v = hebrewVowels[vowelIndex];
        document.getElementById('vowelsFront').innerHTML = `
            <div style="font-size:5.5rem">${v.symbol}</div>
            <div>${v.name}</div>
            <div>${v.polish}</div>
        `;
    }

    function nextVowel() {
        vowelIndex = (vowelIndex + 1) % hebrewVowels.length;
        updateVowelCard();
    }

    function prevVowel() {
        vowelIndex = (vowelIndex - 1 + hebrewVowels.length) % hebrewVowels.length;
        updateVowelCard();
    }

    function startAlphabetPractice() {
        let practiceIndex = 0;
        let correctCount = 0;
        const words = practiceWords.slice().sort(() => Math.random() - 0.5);

        function nextPractice() {
            if (practiceIndex >= words.length) {
                document.getElementById('practiceFeedback').textContent = 'Koniec ćwiczeń!';
                return;
            }
            document.getElementById('practiceWord').textContent = words[practiceIndex].hebrew;
            document.getElementById('practiceInput').value = '';
            document.getElementById('practiceInput').focus();
            document.getElementById('practiceCorrect').textContent = correctCount;
            document.getElementById('practiceTotal').textContent = practiceIndex;
        }

        document.getElementById('practiceInput').onkeydown = e => {
            if (e.key === 'Enter') {
                const answer = document.getElementById('practiceInput').value.trim().toLowerCase();
                const correct = words[practiceIndex].translit.toLowerCase();
                if (answer === correct) {
                    correctCount++;
                    document.getElementById('practiceFeedback').textContent = 'Dobrze! ✅';
                } else {
                    document.getElementById('practiceFeedback').textContent = `Źle. Poprawne: ${words[practiceIndex].translit}`;
                }
                practiceIndex++;
                setTimeout(nextPractice, 1500);
            }
        };

        nextPractice();
        showScreen('alphabetPractice');
    }

function showCompletionModal() {
    // Tworzymy modal, jeśli jeszcze nie istnieje
    let modal = document.getElementById('completionModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'completionModal';
        modal.innerHTML = `
            <div class="modal-overlay">
                <div class="modal-content">
                    <div class="modal-icon">🎉</div>
                    <h3>Gratulacje!</h3>
                    <p>Lekcja ukończona</p>
                    <p style="font-size:1.1rem; margin:10px 0; color:#27ae60;">
                        Słowa zostały dodane do powtórek i quizu ✨
                    </p>
                    <button class="btn-know modal-btn">OK</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        // Kliknięcie w przycisk zamyka modal
        modal.querySelector('.modal-btn').onclick = () => {
            modal.classList.remove('show');
        };

        // Kliknięcie w tło też zamyka
        modal.querySelector('.modal-overlay').onclick = () => {
            modal.classList.remove('show');
        };
    }

    // Pokazujemy modal
    modal.classList.add('show');
}

    // Inicjalizacja
    renderBooks();
    updateReviewCount();
    updateQuizButton();
