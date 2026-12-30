// Poprawki danych w bazie, wykonywane przy starcie programu (bezpiecznie, tylko gdy czegoś brakuje).
import type Database from "@tauri-apps/plugin-sql";
import { installPkg, type Pkg } from "./modules";

// Biblia Gdańska (1632): w bazie Ap 22 kończyło się na wersecie 5. Brakujące wersety 6–21 (tekst dostarczył autor programu).
const BG_AP_22: [number, string][] = [
  [6, "I rzekł mi: Te słowa wierne są i prawdziwe, a Pan, Bóg świętych proroków, posłał Anioła swego, aby ukazał sługom swoim, co się ma stać w rychle."],
  [7, "Oto przychodzę rychło: Błogosławiony, który zachowuje słowa proroctwa księgi tej."],
  [8, "A ja Jan widziałem i słyszałem te rzeczy. A gdym słyszał i widział, upadłem, abym się pokłonił przed nogami Anioła onego, który mi to pokazywał."],
  [9, "Ale mi on rzekł: Patrz, abyś tego nie czynił; bom jest spółsługa twój i braci twoich proroków, i tych, co chowają słowa księgi tej; Bogu się kłaniaj."],
  [10, "Potem mi rzekł: Nie pieczętuj słów proroctwa księgi tej; albowiem czas blisko jest."],
  [11, "Kto szkodzi, niech jeszcze szkodzi; a kto jest plugawy, niech jeszcze będzie plugawszy; a kto jest sprawiedliwy, niech się jeszcze usprawiedliwi; a kto święty, niech jeszcze będzie poświęcony."],
  [12, "A oto przychodzę rychło, a zapłata moja jest ze mną, abym oddał każdemu według uczynków jego."],
  [13, "Jam jest Alfa i Omega, początek i koniec, pierwszy i ostateczny."],
  [14, "Błogosławieni, którzy czynią przykazania jego, aby mieli prawo do drzewa żywota, i aby weszli bramami do miasta."],
  [15, "A na dworze będą psy i czarownicy, i wszetecznicy, i mężobójcy, i bałwochwalcy, i każdy, który miłuje i czyni kłamstwo."],
  [16, "Ja Jezus posłałem Anioła mojego, aby wam świadczył o tych rzeczach we zborach. Jam jest korzeń i rodzaj on Dawidowy, gwiazda jasna i poranna."],
  [17, "A Duch i oblubienica mówią: Przyjdź! A kto słyszy, niech rzecze: Przyjdź! A kto pragnie, niech przyjdzie; a kto chce, niech bierze wodę żywota darmo."],
  [18, "A oświadczam się każdemu słuchającemu słów proroctwa księgi tej: Jeźliby kto przydał do tego, przyda mu też Bóg plag opisanych w tej księdze;"],
  [19, "A jeźliby kto ujął ze słów księgi proroctwa tego, odejmie też Bóg część jego z księgi żywota i z miasta świętego, i z tych rzeczy, które są napisane w tej księdze."],
  [20, "Tak mówi ten, który świadectwo daje o tych rzeczach: Zaiste, przyjdę rychło. Amen. I owszem przyjdź, Panie Jezusie!"],
  [21, "Łaska Pana naszego, Jezusa Chrystusa, niech będzie z wami wszystkimi. Amen."]
];

export function norm(s: string): string {
  return s
    .replace(/æ/g, "ae").replace(/Æ/g, "AE").replace(/œ/g, "oe").replace(/Œ/g, "OE")
    .replace(/ł/g, "l").replace(/Ł/g, "L")
    .normalize("NFD").replace(/\p{Mn}/gu, "").normalize("NFC")
    .toLowerCase().replace(/ς/g, "σ")
    .replace(/[^\p{L}\p{N}\s]|_/gu, " ").replace(/\s+/g, " ").trim();
}

export async function uzupelnijBgAp22(db: Database): Promise<void> {
  try {
    const tr = await db.select<{ id: number }[]>("SELECT id FROM translations WHERE code = 'BG'");
    const bk = await db.select<{ id: number }[]>("SELECT id FROM books WHERE bw = 'Rev'");
    if (!tr[0] || !bk[0]) return;
    const have = await db.select<{ verse: number }[]>(
      "SELECT verse FROM verses WHERE translation_id = $1 AND book_id = $2 AND chapter = 22", [tr[0].id, bk[0].id]);
    const jest = new Set(have.map((x) => x.verse));
    for (const [v, text] of BG_AP_22) {
      if (jest.has(v)) continue;
      const st = norm(text);
      await db.execute(
        "INSERT OR IGNORE INTO verses(translation_id, book_id, chapter, verse, text, search_text) VALUES ($1, $2, 22, $3, $4, $5)",
        [tr[0].id, bk[0].id, v, text, st]);
      const row = await db.select<{ id: number }[]>(
        "SELECT id FROM verses WHERE translation_id = $1 AND book_id = $2 AND chapter = 22 AND verse = $3", [tr[0].id, bk[0].id, v]);
      if (row[0]) await db.execute("INSERT INTO verses_fts(rowid, search_text) VALUES ($1, $2)", [row[0].id, st]);
      // podpowiedzi wyszukiwarki (tabela words może nie istnieć w starszych bazach)
      try {
        for (const tok of text.split(/[^\p{L}\p{N}]+/u).filter(Boolean)) {
          const w = norm(tok);
          if (!w || w.includes(" ")) continue;
          const up = await db.execute("UPDATE words SET n = n + 1 WHERE translation_id = $1 AND word = $2", [tr[0].id, w]);
          if (!up.rowsAffected) await db.execute("INSERT INTO words(translation_id, word, shown, n) VALUES ($1, $2, $3, 1)", [tr[0].id, w, tok]);
        }
      } catch { /* bez tabeli words */ }
    }
  } catch { /* poprawka nieobowiązkowa: program działa dalej */ }
}

// Przekłady dołączone do programu (jako paczki w folderze public/pakiety). Instalują się przy pierwszym uruchomieniu,
// chyba że użytkownik świadomie je usunął albo są już w bazie (np. w nowej bazie podstawowej).
const WBUDOWANE = [{ code: "UBG", url: "/pakiety/UBG.json" }];
const KEY_USUNIETE = "biblia.wbudowane.usuniete";

function usuniete(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY_USUNIETE) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch { return []; }
}

export function oznaczUsuniety(code: string) {
  if (!WBUDOWANE.some((w) => w.code === code)) return;
  try { localStorage.setItem(KEY_USUNIETE, JSON.stringify([...new Set([...usuniete(), code])])); } catch { /* ignoruj */ }
}

export async function zainstalujWbudowane(db: Database, onProgress: (msg: string, frac: number) => void): Promise<void> {
  for (const w of WBUDOWANE) {
    if (usuniete().includes(w.code)) continue;
    try {
      const jest = await db.select<{ id: number }[]>("SELECT id FROM translations WHERE code = $1", [w.code]);
      if (jest.length) continue;
      onProgress(`Dodaję przekład ${w.code}…`, 0.02);
      const pkg = (await fetch(w.url).then((r) => r.json())) as Pkg;
      await installPkg(db, pkg, (m, f) => onProgress(`${w.code}: ${m}`, f));
    } catch { /* spróbujemy ponownie przy następnym uruchomieniu */ }
  }
}


// Tłumaczenia komentarzy na polski (tłumaczenie maszynowe), dołączone do programu. Zapisane w tabeli comments_pl
// (cid = id komentarza angielskiego); oryginał w tabeli comments nie jest zmieniany.
// Numer rewizji zestawu: zestawy rozbudowywane w kolejnych wydaniach (jednostki w toku) dostają wyższy numer,
// wtedy program dopisuje brakujące komentarze. Zestawy bez wpisu mają rewizję 1.
const REWIZJE_KOMENTARZY: Record<string, number> = { "john-chrysostom-ewangelie": 1 };
const KOMENTARZE_PL = ["chryzostom-rdz", "augustyn-rdz", "hieronim-rdz", "tomasz-rdz", "ambrozy-rdz", "orygenes-rdz", "chryzostom-wj-pwt", "augustyn-wj-pwt", "hieronim-wj-pwt", "tomasz-wj-pwt", "ambrozy-wj-pwt", "orygenes-wj-pwt", "john-chrysostom-ewangelie"].map((zestaw) => ({
  zestaw, rev: REWIZJE_KOMENTARZY[zestaw] ?? 1, url: `/pakiety/komentarze_${zestaw.replace(/-/g, "_")}.json`,
}));

// Wbudowany słownik Thayera (1889): instalowany przy pierwszym uruchomieniu (i po każdej wymianie bazy podstawowej)
export async function zainstalujThayera(db: Database, onProgress?: (msg: string, frac: number) => void): Promise<void> {
  try {
    const ma = await db.select<{ n: number }[]>("SELECT COUNT(*) AS n FROM dicts WHERE code = 'thayer'");
    if ((ma[0]?.n ?? 0) > 0) return;
    const { installDictFromPkg } = await import("./modules");
    const pkg = await fetch("/pakiety/slownik_thayer.json").then((r) => r.json());
    await installDictFromPkg(db, pkg, (_msg, frac) => onProgress?.("Instaluję słownik Thayera…", frac), 0);
  } catch { /* brak tabeli dicts albo pliku: pomijamy */ }
}

export async function zainstalujKomentarzePl(db: Database, onProgress?: (msg: string, frac: number) => void): Promise<void> {
  try {
    await db.execute("CREATE TABLE IF NOT EXISTS comments_pl(cid INTEGER PRIMARY KEY, pl TEXT NOT NULL, zestaw TEXT NOT NULL)");
    await db.execute("CREATE TABLE IF NOT EXISTS comments_pl_rev(zestaw TEXT PRIMARY KEY, rev INTEGER NOT NULL)");
    for (const k of KOMENTARZE_PL) {
      const ma = await db.select<{ n: number }[]>("SELECT COUNT(*) AS n FROM comments_pl WHERE zestaw = $1", [k.zestaw]);
      const rv = await db.select<{ rev: number }[]>("SELECT rev FROM comments_pl_rev WHERE zestaw = $1", [k.zestaw]);
      if ((ma[0]?.n ?? 0) > 0 && (rv[0]?.rev ?? 1) >= k.rev) continue;
      const pak = (await fetch(k.url).then((r) => r.json())) as {
        autor: string; nazwa: string; wpisy: { b: number; k1: number; k2: number; t: string; pl: string }[];
      };
      let i = 0;
      for (const w of pak.wpisy) {
        i++;
        if (i % 40 === 0) onProgress?.("Instaluję tłumaczenie komentarzy: " + pak.nazwa, i / pak.wpisy.length);
        const r = await db.select<{ id: number }[]>(
          "SELECT id FROM comments WHERE author = $1 AND book_id = $2 AND k1 = $3 AND k2 = $4 AND substr(text, 1, 50) = $5 LIMIT 1",
          [pak.autor, w.b, w.k1, w.k2, w.t]);
        if (r[0]) await db.execute("INSERT OR REPLACE INTO comments_pl(cid, pl, zestaw) VALUES ($1, $2, $3)", [r[0].id, w.pl, k.zestaw]);
      }
      await db.execute("INSERT OR REPLACE INTO comments_pl_rev(zestaw, rev) VALUES ($1, $2)", [k.zestaw, k.rev]);
    }
  } catch { /* bez tabeli comments w bazie lub brak pliku: pomijamy */ }
}
