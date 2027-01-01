import { useEffect, useMemo, useRef, useState } from "react";
import type { MouseEvent, ReactElement } from "react";
import Database from "@tauri-apps/plugin-sql";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import type { ImperativePanelHandle } from "react-resizable-panels";
import { describeMorph } from "./morph";
import { glosa, skrocMorph, wczytajGlosy, type Glosy } from "./interlinear";
import SettingsDialog from "./SettingsDialog";
import PackageMaker from "./PackageMaker";
import AboutDialog from "./AboutDialog";
import CoNowego from "./CoNowego";
import { CO_NOWEGO, wydaniaDoPokazania, type Wydanie } from "./dziennikZmian";
import { getVersion } from "@tauri-apps/api/app";
import Pomoce from "./Pomoce";
import WyborMiejsca from "./WyborMiejsca";
import SlowoZycia from "./SlowoZycia";
import PrzekladyMenedzer from "./PrzekladyMenedzer";
import Biblioteka from "./Biblioteka";
import { zawartoscSchowka } from "./kopiuj";
import Miejsca from "./Miejsca";
import Onomastykon from "./Onomastykon";
import { wczytajOnomastykon, znajdzImie, type Imie } from "./onomastykonDane";
import Synopsa, { zawiera as perykZawiera, fmt as perykFmt, type Peryk } from "./Synopsa";
import { znajdz, bwToOb, type Miejsce, type NazwyPl, type Podklad, type Wynik } from "./miejscaDane";
import ErrorBoundary from "./ErrorBoundary";
import { UpdateBanner } from "./Updater";
import { sanitizeHtml } from "./sanitize";
import { PSA_BW, gToMt, mtSegments, segWhere } from "./psalms";
import Splash from "./Splash";
import { finishMigration, getDbPath, installDictPackage, installPackage, migrateUserData, pendingMigration, pickDictPackage, pickPackage, pickScrmodFolder, removeComm, removeTranslation } from "./modules";
import MultiImport from "./MultiImport";
import { GREEK_MAP, HEBREW_MAP, toScript } from "./translit";
import { cssFamily, loadSettings, saveSettings, ZOOM_MAX, ZOOM_MIN, type Script, type Settings } from "./settings";
import { wczytajOstatnie, zapiszOstatnie, dodajOstatnie, type Pozycja } from "./historia";
import { otworz as otworzNotatki, wpisyKsiegi, wszystkie as wszystkieNotatki, zapisz as zapiszNotatke, eksportuj as eksportujNotatki, importuj as importujNotatki, klucz as kluczW, pusty as pustyWpis, type Wpis, type Kolor } from "./notatki";
import PlanyOkno from "./PlanyOkno";
import { dzisiejszeCzytania } from "./plany";
import TeczkiOkno, { type MiejsceT } from "./Teczki";
import OdnosnikiOkno from "./Odnosniki";
import StatystykiOkno from "./Statystyki";
import { wczytajNazwy, zapiszNazwy } from "./nazwy";
import { uzupelnijBgAp22, zainstalujWbudowane, zainstalujKomentarzePl, zainstalujThayera, oznaczUsuniety } from "./poprawki";
import { Znaczniki, MenuWersetu, EdytorNotatki, NotatkiDialog } from "./NotatkiOkno";
import "@fontsource/source-serif-4/latin-400.css";
import "@fontsource/source-serif-4/latin-600.css";
import "@fontsource/source-serif-4/latin-700.css";
import "@fontsource/source-serif-4/latin-400-italic.css";
import "@fontsource/source-serif-4/latin-ext-400.css";
import "@fontsource/source-serif-4/latin-ext-600.css";
import "@fontsource/source-serif-4/latin-ext-700.css";
import "@fontsource/source-serif-4/latin-ext-400-italic.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-ext-400.css";
import "@fontsource/inter/latin-ext-500.css";
import "@fontsource/inter/latin-ext-600.css";
import "./App.css";

const MAX_HITS = 500;

type Book = { id: number; bw: string; short_pl: string; name_pl: string; testament?: string };
type ApoNote = { chapter: number; verse: number; kind: string; n: number; text: string };
type Translation = { id: number; code: string; name: string; lang: string; has_tokens: number };
type Row = { translation_id: number; chapter: number; verse: number; text: string };
type Token = {
  translation_id: number; chapter: number; verse: number; pos: number;
  text: string; lemma: string | null; strong: string | null; morph: string | null;
};
type LexEntry = {
  strong: string; lemma: string | null; translit: string | null;
  gloss_en: string | null; definition: string | null;
};
type DictInfo = { code: string; name: string; lang: string; scope: string; license: string; restricted: number; note: string | null };
type CommSet = { code: string; name: string; descr: string | null; user?: number; restricted?: number };
type CommEntry = { id: number; cset: string; k1: number; k2: number; author: string; work: string; url: string; text: string };
const DICT_KEY = "biblia.dicts";
const COMM_KEY = "biblia.comm";
function loadList(key: string): string[] | null {
  try { const v = JSON.parse(localStorage.getItem(key) ?? "null"); return Array.isArray(v) ? v : null; } catch { return null; }
}
function saveList(key: string, v: string[]) {
  try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* brak dostępu do pamięci */ }
}
type Hit = { book_id: number; chapter: number; verse: number; text: string; slowa?: string };
type Mode = "verse" | "chapter" | "parallel" | "columns" | "continuous";

// Zapamiętanie stanu między uruchomieniami: wybrane przekłady, miejsce w tekście i tryb widoku
type Session = {
  active?: string[];      // kody wybranych przekładów
  primary?: string | null; // kod przekładu w widoku "Cały rozdział"
  bookId?: number;
  chapter?: number;
  verse?: number;
  mode?: Mode;
  cols?: string[];         // kody przekładów w kolejnych kolumnach (układ Kolumny)
  colN?: number;           // liczba kolumn (2 albo 3)
  apo?: string | null;     // kod otwartego apokryfu (jeśli czytasz apokryf)
};
const SESSION_KEY = "biblia.session";
function loadSession(): Session {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) ?? "{}") as Session;
  } catch {
    return {};
  }
}
function saveSession(s: Session) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(s));
  } catch {
    /* brak dostępu do pamięci - trudno, zostaną ustawienia domyślne */
  }
}
const SESSION = loadSession();
type Selected = { tr: Translation; tok: Token; bookId: number };
type Tip = { x: number; y: number; tr: Translation; tok: Token };

// Proste ikony (piktogramy) wstążki
const ICONS: Record<string, string> = {
  note: "M4 20l1-4L16 5l3 3L8 19zM14 7l3 3",
  folder: "M3 7h6l2 2h10v10H3z",
  chart: "M4 20V10M10 20V4M16 20v-8M22 20H2",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  plan: "M5 4h14v16H5zM9 9h6M9 13h6M9 17h3",
  syn: "M3 5h4v14H3zM9.5 5h4v14h-4zM16 5h4v14h-4z",
  home: "M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  map: "M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14",
  book: "M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2zM4 20a2 2 0 0 0 2 2h13v-4",
  scroll: "M7 4h11a2 2 0 0 1 2 2v1H9v11a2 2 0 0 1-4 0V6a2 2 0 0 1 2-2zM9 7v11a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-1",
  gear: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM19 12l2-1-2-4-2 1a7 7 0 0 0-2-1l-.5-2h-4L10 7a7 7 0 0 0-2 1L6 7l-2 4 2 1a7 7 0 0 0 0 2l-2 1 2 4 2-1a7 7 0 0 0 2 1l.5 2h4l.5-2a7 7 0 0 0 2-1l2 1 2-4-2-1a7 7 0 0 0 0-2z",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
  check: "M5 12l5 5 9-10",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  back: "M10 6l-6 6 6 6M4 12h16",
  package: "M12 3l8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  dict: "M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M9 8h6",
};
function Ico({ n, size = 16 }: { n: string; size?: number }) {
  return (
    <svg className="ico" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[n] ?? ""} /></svg>
  );
}
// Znak w kółku przy przyciskach języków
const LANG_GLYPH: Record<string, string> = {
  pl: "Ą", en: "A", grc: "Α", he: "א", la: "L", it: "I", de: "D", fr: "F", es: "E", pt: "P", ru: "Я", uk: "Ї",
  cs: "Č", sk: "Ž", nl: "N", cu: "Ѣ", syr: "ܐ", arc: "א", cop: "Ⲁ",
};
const USAGE_KEY = "biblia.usage";
function loadUsage(): Record<string, number> {
  try { return JSON.parse(localStorage.getItem(USAGE_KEY) ?? "{}") || {}; } catch { return {}; }
}

// Nazwy języków w drzewku przekładów (kody jak w tabeli translations.lang)
const LANG_NAMES: Record<string, string> = {
  pl: "polski", en: "angielski", grc: "grecki", he: "hebrajski", la: "łaciński",
  it: "włoski", de: "niemiecki", fr: "francuski", es: "hiszpański", pt: "portugalski",
  ru: "rosyjski", uk: "ukraiński", cs: "czeski", sk: "słowacki", nl: "niderlandzki",
  cu: "starocerkiewnosłowiański", syr: "syryjski", arc: "aramejski", cop: "koptyjski",
};
const LANG_ORDER = ["pl", "en", "grc", "he", "la", "it", "de", "fr", "es", "pt", "ru", "uk", "cs", "sk", "nl"];

function togglePanel(ref: React.RefObject<ImperativePanelHandle | null>) {
  const p = ref.current;
  if (!p) return;
  if (p.isCollapsed()) p.expand();
  else p.collapse();
}

// Ta sama normalizacja co w build_db.py (bez ogonków, akcentów, samogłosek hebrajskich,
// małe litery, bez interpunkcji). Dzięki temu "swiatlosc" znajdzie "światłość".
function searchNorm(s: string): string {
  return s
    .replace(/æ/g, "ae").replace(/Æ/g, "AE").replace(/œ/g, "oe").replace(/Œ/g, "OE")
    .replace(/ł/g, "l")
    .replace(/Ł/g, "L")
    .normalize("NFD")
    .replace(/\p{Mn}/gu, "")
    .normalize("NFC")
    .toLowerCase()
    .replace(/ς/g, "σ")
    .replace(/[^\p{L}\p{N}\s]|_/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Podświetla szukane słowa w tekście wersetu
function highlight(text: string, terms: string[], prefix: boolean) {
  return text.split(/(\s+)/).map((tok, i) => {
    const words = searchNorm(tok).split(" ").filter(Boolean);
    const hit = words.some((w) => terms.some((t) => (prefix ? w.startsWith(t) : w === t)));
    return hit ? <mark key={i}>{tok}</mark> : tok;
  });
}

// Klucze hasła słownikowego dla słowa: hebrajski "H1254a" (numer + litera z OSHB) i "H1254"; grecki "G3056"
function lexKeys(tr: Translation, t: Token): string[] {
  if (tr.lang === "he" && t.lemma) {
    const all = [...t.lemma.matchAll(/(\d+)(?:\s+([a-z]))?/g)];
    const last = all[all.length - 1];
    if (!last) return [];
    return last[2] ? [`H${last[1]}${last[2]}`, `H${last[1]}`] : [`H${last[1]}`];
  }
  const keys = t.strong ? [t.strong] : [];
  // zapasowy klucz po lemacie (bez akcentów): dla słów bez numeru Stronga i dla słowników bez numerów (np. Popowski)
  if (t.lemma) keys.push(lemmaKey(t.lemma));
  return keys;
}

export function lemmaKey(lemma: string): string {
  return "L:" + lemma.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ς/g, "σ").toLowerCase().normalize("NFC");
}

const tokId = (t: Token) => `${t.translation_id}:${t.chapter}:${t.verse}:${t.pos}`;

// Dla każdego słowa wyznacza to, co po nim następuje w tekście wersetu
// (spację, maqqef "־", znak końca wersetu "׃"), żeby zachować oryginalny zapis.
function afterTokens(text: string, toks: Token[]): string[] {
  const starts: number[] = [];
  let from = 0;
  for (const t of toks) {
    const i = text.indexOf(t.text, from);
    if (i < 0) return toks.map(() => " ");
    starts.push(i);
    from = i + t.text.length;
  }
  return toks.map((t, i) => {
    const end = starts[i] + t.text.length;
    return text.slice(end, i + 1 < toks.length ? starts[i + 1] : undefined);
  });
}

type TokensProps = {
  tr: Translation;
  text: string;
  toks: Token[];
  selId: string | null;
  onHover: (e: MouseEvent<HTMLSpanElement>, tr: Translation, t: Token) => void;
  onLeave: () => void;
  onPick: (tr: Translation, t: Token) => void;
  showStrong?: boolean;
  showMorph?: boolean;
  glosy?: Glosy | null; // gdy podane: widok interlinearny (glosa i skrócony kod pod słowem)
};

// Werset złożony z klikalnych słów
function Tokens({ tr, text, toks, selId, onHover, onLeave, onPick, showStrong, showMorph, glosy }: TokensProps) {
  const after = afterTokens(text, toks);
  if (glosy) {
    return (
      <span className="il">
        {toks.map((t) => {
          const full = describeMorph(tr.lang, t.morph)?.short ?? "";
          return (
            <span key={t.pos} className="il-w">
              <span
                className={`w il-o ${selId === tokId(t) ? "sel" : ""}`}
                onMouseEnter={(e) => onHover(e, tr, t)}
                onMouseLeave={onLeave}
                onClick={() => onPick(tr, t)}
              >
                {t.text}
              </span>
              <span className="il-g" dir="ltr">{glosa(tr.lang, t.strong, t.lemma, t.morph, glosy) || "\u00a0"}</span>
              <span className="il-m" dir="ltr" title={full}>{skrocMorph(tr.lang, t.morph) || "\u00a0"}</span>
            </span>
          );
        })}
      </span>
    );
  }
  return (
    <>
      {toks.map((t, i) => (
        <span key={t.pos}>
          <span
            className={`w ${selId === tokId(t) ? "sel" : ""} ${(showStrong && t.strong) || (showMorph && t.morph) ? "ann" : ""}`}
            onMouseEnter={(e) => onHover(e, tr, t)}
            onMouseLeave={onLeave}
            onClick={() => onPick(tr, t)}
          >
            {t.text}
            {showStrong && t.strong && <small className="wcap wstrong">{t.strong}</small>}
            {showMorph && t.morph && <small className="wcap wmorph">{t.morph}</small>}
          </span>
          {after[i]}
        </span>
      ))}
    </>
  );
}

function AppInner() {
  const searchRef = useRef<ImperativePanelHandle>(null);
  const analysisRef = useRef<ImperativePanelHandle>(null);
  const dbRef = useRef<Database | null>(null);

  const [ready, setReady] = useState(false);
  // okienko powitalne: widoczne co najmniej SPLASH_MIN_MS, potem znika (kliknięcie też je zamyka)
  const SPLASH_MIN_MS = 2200;
  const splashStart = useRef(Date.now());
  const [splashFade, setSplashFade] = useState(false);
  const [mig, setMig] = useState<{ msg: string; frac: number } | null>(null);
  const [migError, setMigError] = useState<string | null>(null);
  const [splashDone, setSplashDone] = useState(false);
  const [books, setBooks] = useState<Book[]>([]);
  const [translations, setTranslations] = useState<Translation[]>([]);
  const [active, setActive] = useState<number[]>([]);
  // Apokryfy: osobne dzieła (przekłady z księgami grupy AP), czytane bez porównań z tekstem biblijnym
  const [apoTrIds, setApoTrIds] = useState<number[]>([]);
  const [apoTrBooks, setApoTrBooks] = useState<Record<number, number[]>>({});
  const [apoId, setApoId] = useState<number | null>(null);
  const prevPos = useRef<{ bookId: number; chapter: number; verse: number } | null>(null);
  const [apoNotes, setApoNotes] = useState<ApoNote[]>([]);
  const [showNotes, setShowNotes] = useState(true);
  const [bookId, setBookId] = useState(SESSION.bookId ?? 1);
  const [chapter, setChapter] = useState(SESSION.chapter ?? 1);
  const [verse, setVerse] = useState(SESSION.verse ?? 1);
  const [chapterCount, setChapterCount] = useState(1);
  const [psaNoteOff, setPsaNoteOff] = useState(() => { try { return localStorage.getItem("biblia.psanote") === "off"; } catch { return false; } });
  const [gIds, setGIds] = useState<number[]>([]);   // przekłady z numeracją psalmów grecko-wulgatową (LXX, Wujek, Wulgata)
  const [verseCount, setVerseCount] = useState(1);
  const [mode, setMode] = useState<Mode>(SESSION.mode ?? "parallel");
  const [colCodes, setColCodes] = useState<string[]>(SESSION.cols ?? []);
  const [colN, setColN] = useState<number>(SESSION.colN === 2 ? 2 : 3);
  const [rows, setRows] = useState<Row[]>([]);
  const [tokens, setTokens] = useState<Token[]>([]);
  const lexCache = useRef<Record<string, LexEntry | null>>({});
  const [lexVer, setLexVer] = useState(0);
  // Słowniki (wbudowane w bazę) i komentarze
  const [dicts, setDicts] = useState<DictInfo[]>([]);
  const [commSets, setCommSets] = useState<CommSet[]>([]);
  const [dictOrder, setDictOrder] = useState<string[]>(() => loadList("biblia.dictOrder") ?? []);
  const [dictOn, setDictOn] = useState<string[]>(() => loadList(DICT_KEY) ?? ["strong", "strong_pl", "dodson", "abbott", "thayer"]);
  // Thayer (3.6.2): u dotychczasowych użytkowników włączamy go raz; potem wybór należy do użytkownika
  useEffect(() => {
    try {
      if (localStorage.getItem("biblia.thayer.wlaczony")) return;
      localStorage.setItem("biblia.thayer.wlaczony", "1");
      setDictOn((cur) => { if (cur.includes("thayer")) return cur; const nx = [...cur, "thayer"]; saveList(DICT_KEY, nx); return nx; });
    } catch { /* brak localStorage */ }
  }, []);
  const [commOn, setCommOn] = useState<string[]>(() => loadList(COMM_KEY) ?? ["ojcowie"]);
  const [dictEntries, setDictEntries] = useState<Record<string, string>>({});
  const [comments, setComments] = useState<CommEntry[]>([]);
  const [commAuthor, setCommAuthor] = useState("");
  const [commOpen, setCommOpen] = useState(true);
  const [commPl, setCommPl] = useState<Record<number, string>>({});
  const [pokazPl, setPokazPl] = useState<boolean>(() => localStorage.getItem("biblia.komentarzePl") !== "0");
  const [aboutOpen, setAboutOpen] = useState(false);
  // „Co nowego”: po pierwszym uruchomieniu nowej wersji pokazujemy zmiany od ostatnio widzianej wersji
  const [nowosci, setNowosci] = useState<{ wersja: string; wydania: Wydanie[] } | null>(null);
  useEffect(() => {
    if (!ready) return;
    getVersion().then((v) => {
      let ostatnio: string | null = null;
      try { ostatnio = localStorage.getItem("biblia.ostatniaWersja"); } catch { /* ignoruj */ }
      if (ostatnio === v) return;
      const w = wydaniaDoPokazania(v, ostatnio);
      try { localStorage.setItem("biblia.ostatniaWersja", v); } catch { /* ignoruj */ }
      if (w.length) setNowosci({ wersja: v, wydania: w });
    }).catch(() => { /* ignoruj */ });
  }, [ready]);
  const [pomoceOpen, setPomoceOpen] = useState<"mapy" | "dodatki" | null>(null);
  const [wyborOpen, setWyborOpen] = useState<"book" | "chapter" | "verse" | null>(null);
  const [przOpen, setPrzOpen] = useState(false);
  const [bibOpen, setBibOpen] = useState(false);
  const [privIds, setPrivIds] = useState<number[]>([]);
  useEffect(() => {
    if (!ready || !dbRef.current) return;
    dbRef.current.select<{ id: number }[]>("SELECT id FROM translations WHERE private = 1")
      .then((r) => setPrivIds(r.map((x) => x.id))).catch(() => setPrivIds([]));
  }, [ready, translations]);
  const [onomOpen, setOnomOpen] = useState<{ imie: Imie | null } | null>(null);
  const [mapaMiejsca, setMapaMiejsca] = useState<{ slowo: string; w: Wynik } | null>(null);
  const miejscaRef = useRef<{ lista: Miejsce[]; podklad: Podklad | null; nazwy: NazwyPl } | null>(null);
  const [aboutDict, setAboutDict] = useState<string | null>(null);
  const [dictBusy, setDictBusy] = useState(false);
  const [dictMsg, setDictMsg] = useState("");

  // Menu przekładów (drzewko według języków)

  // Przekład wyświetlany w widoku "Cały rozdział" (osobny wybór, nie zmienia zestawu przekładów)
  const [primaryId, setPrimaryId] = useState<number | null>(null);
  const [ribbonTab, setRibbonTab] = useState<"home" | "tr" | "apo" | "pkg" | "dict">("home");
  const [pkgBusy, setPkgBusy] = useState(false);
  const [makerOpen, setMakerOpen] = useState(false);
  const [pkgMsg, setPkgMsg] = useState("");
  const [pkgFrac, setPkgFrac] = useState(0);
  const [delId, setDelId] = useState<number | null>(null); // przekład czekający na potwierdzenie usunięcia
  const [wielo, setWielo] = useState(false);          // tryb zaznaczania wielu paczek do usunięcia
  const [zazn, setZazn] = useState<number[]>([]);
  const [delWielo, setDelWielo] = useState(false);   // czeka na potwierdzenie usunięcia zaznaczonych
  const [ribbonOpen, setRibbonOpen] = useState(false);
  const [topQ, setTopQ] = useState("");
  const topSearchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); topSearchRef.current?.focus(); topSearchRef.current?.select(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const [contUpto, setContUpto] = useState(3); // do którego rozdziału wyświetlono tekst ciągły
  const bodyRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const trackedCh = useRef<number | null>(null); // rozdział ustawiony przewijaniem (nie przez użytkownika)
  const [trLang, setTrLang] = useState<string | null>(null); // język otwarty w drugiej belce
  const [usage, setUsage] = useState<Record<string, number>>(loadUsage); // ile razy włączono dany przekład
  const [sysDark, setSysDark] = useState(() => window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false);
  const [pickMenu, setPickMenu] = useState(false);
  const pickRef = useRef<HTMLDivElement>(null);
  // Historia miejsc: wstecz/dalej w obrębie sesji oraz lista ostatnio czytanych rozdziałów
  const histRef = useRef<{ stack: Pozycja[]; idx: number; skip: boolean }>({ stack: [], idx: -1, skip: false });
  const [, setHistTick] = useState(0);
  const [ostatnie, setOstatnie] = useState<Pozycja[]>(() => wczytajOstatnie());
  const [histMenu, setHistMenu] = useState(false);
  const histMenuRef = useRef<HTMLDivElement>(null);
  // Notatki, zakładki i podkreślenia (osobny plik notatki.db)
  const dbPathRef = useRef("");
  const [wpisy, setWpisy] = useState<Record<string, Wpis>>({});
  const [vmenu, setVmenu] = useState<{ ch: number; v: number; x: number; y: number } | null>(null);
  const [vnote, setVnote] = useState<{ ch: number; v: number } | null>(null);
  const [notOpen, setNotOpen] = useState(false);
  const [planyOpen, setPlanyOpen] = useState(false);
  const [teczkiOpen, setTeczkiOpen] = useState(false);
  const [odnOpen, setOdnOpen] = useState(false);
  const [statOpen, setStatOpen] = useState(false);
  const [glosyHe, setGlosyHe] = useState<Glosy | null>(null);
  const [glosyGrc, setGlosyGrc] = useState<Glosy | null>(null);
  const [przyp, setPrzyp] = useState<{ plan: string; dzien: number; ref: { bookId: number; chapter: number }[] }[]>([]);
  const przypRaz = useRef(false);
  const [nazwyWl, setNazwyWl] = useState<Record<string, string>>(wczytajNazwy);
  const nazwyRef = useRef(nazwyWl);
  nazwyRef.current = nazwyWl;
  function zmienNazwe(code: string, nowa: string | null) {
    const n = { ...nazwyWl };
    if (nowa && nowa.trim()) n[code] = nowa.trim(); else delete n[code];
    zapiszNazwy(n);
    setNazwyWl(n);
    // oryginalną nazwę z bazy odczytamy ponownie przy najbliższym wczytaniu; teraz podmieniamy tylko wyświetlaną
    setTranslations((l) => l.map((t) => (t.code === code ? { ...t, name: nowa && nowa.trim() ? nowa.trim() : (nazwyOrg.current[code] ?? t.name) } : t)));
  }
  const nazwyOrg = useRef<Record<string, string>>({});
  // Paralele ewangeliczne (z danych Synopsy): dla bieżącego wersetu w jednej z czterech ewangelii
  const [synDane, setSynDane] = useState<Peryk[] | null>(null);
  const synLadowano = useRef(false);
  useEffect(() => {
    if (synLadowano.current) return;
    const bw = books.find((b) => b.id === bookId)?.bw;
    if (!bw || !["Mat", "Mar", "Luk", "Joh"].includes(bw)) return;
    synLadowano.current = true;
    fetch("/synopsa/synopsa.json").then((r) => r.json() as Promise<Peryk[]>).then(setSynDane).catch(() => { synLadowano.current = false; });
  }, [bookId, books]);
  const [rozdzialy, setRozdzialy] = useState<Record<number, number>>({});
  useEffect(() => {
    // przypomnienie o dzisiejszym czytaniu (raz na uruchomienie, gdy księgi są już wczytane)
    if (przypRaz.current || !ready || books.length === 0) return;
    przypRaz.current = true;
    const db = dbRef.current;
    if (!db) return;
    db.select<{ book_id: number; m: number }[]>("SELECT book_id, MAX(chapter) AS m FROM verses WHERE chapter <= 150 GROUP BY book_id")
      .then((r) => setPrzyp(dzisiejszeCzytania(books, Object.fromEntries(r.map((x) => [x.book_id, x.m])))))
      .catch(() => { /* bez przypomnienia */ });
  }, [ready, books]);
  async function otworzPlany() {
    try {
      const r = await dbRef.current?.select<{ book_id: number; m: number }[]>("SELECT book_id, MAX(chapter) AS m FROM verses WHERE chapter <= 150 GROUP BY book_id") ?? [];
      setRozdzialy(Object.fromEntries(r.map((x) => [x.book_id, x.m])));
    } catch { /* plan pokaże brak rozdziałów */ }
    setPlanyOpen(true);
  }
  const [notList, setNotList] = useState<Wpis[]>([]);
  const [notMsg, setNotMsg] = useState("");
  const [notVer, setNotVer] = useState(0);

  // Menu "Widok" (przełączniki paneli bocznych)
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [settingsOpen, setSettingsOpen] = useState(false);
  useEffect(() => {
    if (!settings.interlinear) return;
    wczytajGlosy("he").then(setGlosyHe);
    wczytajGlosy("grc").then(setGlosyGrc);
  }, [settings.interlinear]);
  useEffect(() => saveSettings(settings), [settings]);
  // ostatnia rezerwa: czcionki dołączone do programu (hebrajski z samogłoskami i akcentami, polytoniczna greka)
  const fallbackOf = (sc: Script) => (sc === "he" ? '"Scriptorium Hebrew", serif' : sc === "grc" ? '"Scriptorium Greek", serif' : "serif");
  const cssFont = (sc: Script, family: string) => cssFamily(family, fallbackOf(sc));
  const changeZoom = (d: number) =>
    setSettings((st) => ({ ...st, zoom: Math.round(Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, st.zoom + d)) * 10) / 10 }));
  useEffect(() => {
    try { localStorage.setItem(USAGE_KEY, JSON.stringify(usage)); } catch { /* bez pamięci: tylko do zamknięcia */ }
  }, [usage]);
  // Motyw: jasny / ciemny / automatyczny (wg systemu)
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!mq) return;
    const on = (e: MediaQueryListEvent) => setSysDark(e.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  const dark = settings.theme === "dark" || (settings.theme === "auto" && sysDark);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);
  useEffect(() => {
    document.documentElement.dataset.paper = settings.paper;
  }, [settings.paper]);
  // Kopiowanie tekstu z programu: czcionki i rozmiary z Ustawień ("Czcionki do eksportu") oraz,
  // gdy włączono "Kopiuj z referencjami", odnośnik na końcu, np. (Mt 1,3-5)
  useEffect(() => {
    const onCopy = (e: ClipboardEvent) => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount || !e.clipboardData) return;
      const ae = document.activeElement as HTMLElement | null;
      if (ae && (ae.tagName === "INPUT" || ae.tagName === "TEXTAREA" || ae.isContentEditable)) return; // pola tekstowe kopiują po staremu
      const range = sel.getRangeAt(0);
      const anc = range.commonAncestorContainer;
      const el = (anc.nodeType === 1 ? anc : anc.parentElement) as HTMLElement | null;
      if (!el || !el.closest(".app")) return;
      try {
        const out = zawartoscSchowka(el.closest(".panel-body") ?? document.body, range, sel.toString(), {
          fonty: settings.exportFonts,
          odnosnik: settings.copyRefs,
          skrot: (bw) => books.find((x) => x.bw === bw)?.short_pl,
          rodzina: (sc, fam) => cssFamily(fam, fallbackOf(sc)),
        });
        e.clipboardData.setData("text/plain", out.text);
        e.clipboardData.setData("text/html", out.html);
        e.preventDefault();
      } catch { /* w razie błędu działa zwykłe kopiowanie */ }
    };
    document.addEventListener("copy", onCopy, true);
    return () => document.removeEventListener("copy", onCopy, true);
  }, [settings.copyRefs, settings.exportFonts, books]);
  // Domyślny ciemny kolor tekstu zamieniamy w ciemnym motywie na jasny (kolory wybrane przez użytkownika zostają)
  const txtColor = (c: string) => (dark && c.toLowerCase() === "#1d2330" ? "#e3e7ee" : c);
  // Po starcie odczytaj, które panele boczne są widoczne
  useEffect(() => {
    if (!ready) return;
    setSearchOpen(!(searchRef.current?.isCollapsed() ?? false));
    setAnalysisOpen(!(analysisRef.current?.isCollapsed() ?? false));
  }, [ready]);
  const appStyle = {
    "--lat-fam": cssFont("lat", settings.display.lat.family),
    "--lat-size": settings.display.lat.size,
    "--lat-color": txtColor(settings.display.lat.color),
    "--grc-fam": cssFont("grc", settings.display.grc.family),
    "--grc-size": settings.display.grc.size,
    "--grc-color": txtColor(settings.display.grc.color),
    "--he-fam": cssFont("he", settings.display.he.family),
    "--he-size": settings.display.he.size,
    "--he-color": txtColor(settings.display.he.color),
    "--search-fam": cssFont("lat", settings.panels.search.family),
    "--search-size": settings.panels.search.size,
    "--an-fam": cssFont("lat", settings.panels.analysis.family),
    "--an-size": settings.panels.analysis.size,
  } as React.CSSProperties;
  const [searchOpen, setSearchOpen] = useState(true);
  const [analysisOpen, setAnalysisOpen] = useState(true);
  // Synopsa: tekst czterech ewangelii w kolumnach w oknie głównym; przy włączeniu zwija panele boczne
  const [synOpen, setSynOpen] = useState(false);
  const synPrev = useRef<{ search: boolean; an: boolean } | null>(null);
  function toggleSyn(on: boolean) {
    if (on) {
      synPrev.current = { search: !(searchRef.current?.isCollapsed() ?? false), an: !(analysisRef.current?.isCollapsed() ?? false) };
      searchRef.current?.collapse();
      analysisRef.current?.collapse();
    } else if (synPrev.current) {
      if (synPrev.current.search) searchRef.current?.expand();
      if (synPrev.current.an) analysisRef.current?.expand();
      synPrev.current = null;
    }
    setSynOpen(on);
  }
  const [error, setError] = useState("");

  // Dymek i analiza
  const [tip, setTip] = useState<Tip | null>(null);
  const [sel, setSel] = useState<Selected | null>(null);

  // Wyszukiwarka
  const [query, setQuery] = useState("");
  const [searchTr, setSearchTr] = useState<number | null>(null);
  const [prefix, setPrefix] = useState(false);
  const [szukTryb, setSzukTryb] = useState<"tekst" | "lemat">("tekst");
  const [lemQ, setLemQ] = useState("");
  const [morfQ, setMorfQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [hitTotal, setHitTotal] = useState<number | null>(null);
  const [terms, setTerms] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [hitPrefix, setHitPrefix] = useState(false); // czy ostatnie wyszukiwanie było "po początku słowa"
  const [sugg, setSugg] = useState<{ word: string; shown: string; n: number }[]>([]);
  const [suggOpen, setSuggOpen] = useState(false);
  const [suggIdx, setSuggIdx] = useState(-1);
  const suggReq = useRef(0);

  // Księgi i przekłady z bazy (przy starcie i po zainstalowaniu/usunięciu paczki)
  async function loadCatalog(db: Database) {
    setBooks(await db.select<Book[]>("SELECT id, bw, short_pl, name_pl, testament FROM books ORDER BY ord"));
    const tr = await db.select<Translation[]>(
      "SELECT id, code, name, lang, has_tokens FROM translations ORDER BY id"
    );
    nazwyOrg.current = Object.fromEntries(tr.map((t) => [t.code, t.name]));
    setTranslations(tr.map((t) => (nazwyRef.current[t.code] ? { ...t, name: nazwyRef.current[t.code] } : t)));
    // które przekłady to apokryfy (mają księgi grupy AP)
    const apoMap: Record<number, number[]> = {};
    try {
      const ap = await db.select<{ translation_id: number; book_id: number }[]>(
        "SELECT DISTINCT translation_id, book_id FROM verses WHERE book_id IN (SELECT id FROM books WHERE testament = 'AP')"
      );
      for (const r of ap) (apoMap[r.translation_id] = apoMap[r.translation_id] ?? []).push(r.book_id);
    } catch {
      /* brak apokryfów */
    }
    const apoIds = Object.keys(apoMap).map(Number);
    setApoTrBooks(apoMap);
    setApoTrIds(apoIds);
    return { tr, apoIds };
  }

  // 1. Po otwarciu okna: połącz z bazą i wczytaj księgi oraz przekłady
  useEffect(() => {
    async function init() {
      try {
        const path = (await getDbPath()).replace(/\\/g, "/");
        dbPathRef.current = path;
        const db = await Database.load("sqlite:" + path);
        dbRef.current = db;
        await uzupelnijBgAp22(db);
        // po aktualizacji programu: przenieś przekłady i słowniki doinstalowane przez użytkownika do nowej bazy
        try {
          const pend = await pendingMigration();
          if (pend) {
            setMig({ msg: "Przygotowuję aktualizację…", frac: 0 });
            await migrateUserData(db, pend, (msg, frac) => setMig({ msg, frac }));
            await finishMigration();
          }
        } catch (e) {
          // stara baza zostaje na dysku - przenoszenie zostanie ponowione przy następnym uruchomieniu
          setMigError("Nie udało się przenieść Twoich przekładów i słowników ze starej bazy: " + String(e) + " Dane nie zostały usunięte; program spróbuje ponownie przy następnym uruchomieniu.");
        }
        await zainstalujWbudowane(db, (msg, frac) => setMig({ msg, frac }));
        await zainstalujKomentarzePl(db, (msg, frac) => setMig({ msg, frac }));
        await zainstalujThayera(db, (msg, frac) => setMig({ msg, frac }));
        setMig(null);
        const { tr, apoIds } = await loadCatalog(db);
        const apoSaved = tr.find((t) => t.code === SESSION.apo && apoIds.includes(t.id));
        if (apoSaved) setApoId(apoSaved.id);
        // przekłady z poprzedniego uruchomienia (po kodach); gdy ich nie ma, domyślne
        const saved = (SESSION.active ?? [])
          .map((code) => tr.find((t) => t.code === code)?.id)
          .filter((id): id is number => id != null && !apoIds.includes(id));
        const defaults = tr.filter((t) => ["BT", "BG", "OSHB"].includes(t.code)).map((t) => t.id);
        setActive(saved.length ? saved : defaults.length ? defaults : tr.filter((t) => !apoIds.includes(t.id)).map((t) => t.id));
        const prim = tr.find((t) => t.code === SESSION.primary);
        if (prim) setPrimaryId(prim.id);
        setSearchTr(tr.find((t) => t.code === "BT")?.id ?? tr[0]?.id ?? null);
        try {
          setDicts(await db.select<DictInfo[]>("SELECT code, name, lang, scope, license, restricted, note FROM dicts ORDER BY ord"));
        } catch { setDicts([]); }
        try {
          try { setCommSets(await db.select<CommSet[]>("SELECT code, name, descr, user, restricted FROM comm_sets ORDER BY ord")); }
          catch { setCommSets(await db.select<CommSet[]>("SELECT code, name, descr FROM comm_sets ORDER BY ord")); }
        } catch { setCommSets([]); }
        setReady(true);
      } catch (e) {
        setError(String(e));
      }
    }
    init();
  }, []);

  useEffect(() => {
    if (!ready && !error) return;
    const wait = Math.max(0, SPLASH_MIN_MS - (Date.now() - splashStart.current));
    const a = setTimeout(() => setSplashFade(true), wait);
    return () => clearTimeout(a);
  }, [ready, error]);
  useEffect(() => {
    if (!splashFade) return;
    const b = setTimeout(() => setSplashDone(true), 700);
    return () => clearTimeout(b);
  }, [splashFade]);

  // Zapis stanu przy każdej zmianie (żeby po ponownym otwarciu wszystko było jak przy zamknięciu)
  useEffect(() => {
    if (!ready) return;
    const code = (id: number) => translations.find((t) => t.id === id)?.code;
    saveSession({
      active: active.map(code).filter((c): c is string => !!c),
      primary: primaryId != null ? code(primaryId) ?? null : null,
      bookId,
      chapter,
      verse,
      mode,
      cols: colCodes,
      colN,
      apo: apoId != null ? code(apoId) ?? null : null,
    });
  }, [ready, translations, active, primaryId, bookId, chapter, verse, mode, apoId, colCodes, colN]);

  const psaId = books.find((b) => b.bw === PSA_BW)?.id ?? null;

  // Które przekłady numerują Psalmy po grecku/wulgatowemu: w nich Ps 9 ma ok. 39 wersetów (w hebrajskim 21)
  useEffect(() => {
    const db = dbRef.current;
    if (!ready || !db || psaId == null) return;
    db.select<{ translation_id: number; n: number }[]>(
      "SELECT translation_id, COUNT(*) AS n FROM verses WHERE book_id = $1 AND chapter = 9 GROUP BY translation_id", [psaId])
      .then((r) => setGIds(r.filter((x) => x.n > 30).map((x) => x.translation_id)))
      .catch(() => setGIds([]));
  }, [ready, translations, psaId]);

  // Przekłady, według których liczymy rozdziały i wersety (wybrane; w trybie apokryfu wszystkie)
  const navIds = (() => {
    const ids = [...new Set([...active, ...(primaryId != null ? [primaryId] : [])])].filter((id) => !apoTrIds.includes(id));
    return apoId != null || ids.length === 0 ? null : ids;
  })();
  const navKey = navIds ? navIds.join(",") : "";

  // 2. Zmiana księgi: ile ma rozdziałów (według wybranych przekładów; Psalmy: 150, a 151 tylko gdy ma go któryś z nich)
  useEffect(() => {
    const db = dbRef.current;
    if (!ready || !db) return;
    let stale = false;
    const inList = navIds ? `AND translation_id IN (${navKey})` : "";
    if (bookId === psaId) {
      db.select<{ x: number }[]>(`SELECT 1 AS x FROM verses WHERE book_id = $1 AND chapter = 151 ${inList} LIMIT 1`, [bookId])
        .then((r) => !stale && setChapterCount(r.length ? 151 : 150))
        .catch((e) => !stale && setError(String(e)));
      return () => { stale = true; };
    }
    db.select<{ m: number }[]>(`SELECT MAX(chapter) AS m FROM verses WHERE book_id = $1 ${inList}`, [bookId])
      .then((r) => !stale && setChapterCount(r[0]?.m ?? 1))
      .catch((e) => !stale && setError(String(e)));
    return () => { stale = true; };
  }, [ready, bookId, navKey, psaId]);

  // 3. Zmiana rozdziału: ile ma wersetów
  useEffect(() => {
    const db = dbRef.current;
    if (!ready || !db) return;
    let stale = false;
    const gset = new Set(gIds);
    const psa = bookId === psaId;
    const idsN = navIds && psa ? navIds.filter((id) => !gset.has(id)) : navIds;
    const idsG = navIds && psa ? navIds.filter((id) => gset.has(id)) : [];
    const jobs: Promise<number>[] = [];
    if (!(psa && navIds && idsN && idsN.length === 0)) {
      const inList = idsN ? `AND translation_id IN (${idsN.join(",")})` : "";
      jobs.push(db.select<{ m: number | null }[]>(
        `SELECT MAX(verse) AS m FROM verses WHERE book_id = $1 AND chapter = $2 ${inList}`, [bookId, chapter]).then((r) => r[0]?.m ?? 0));
    }
    if (psa && idsG.length) {
      const segs = mtSegments(chapter);
      jobs.push(db.select<{ chapter: number; m: number }[]>(
        `SELECT chapter, MAX(verse) AS m FROM verses WHERE book_id = $1 AND translation_id IN (${idsG.join(",")})
         AND (${segWhere(segs)}) GROUP BY chapter`, [bookId])
        .then((r) => Math.max(0, ...r.map((x) => gToMt(x.chapter, x.m)[1]))));
    }
    Promise.all(jobs)
      .then((v) => !stale && setVerseCount(Math.max(1, ...v)))
      .catch((e) => !stale && setError(String(e)));
    return () => { stale = true; };
  }, [ready, bookId, chapter, navKey, psaId, gIds]);

  // 4. Pobranie tekstu (i słów z analizą) do wyświetlenia
  useEffect(() => {
    const db = dbRef.current;
    if (!ready || !db) return;
    let stale = false;   // odpowiedź na wcześniejsze zapytanie nie może nadpisać nowszej (np. po zmianie księgi przy wyborze przekładu)
    // wybrane przekłady oraz przekład do widoku całego rozdziału (liczby z bazy, więc bezpieczne)
    const whole = apoId != null;     // apokryf: cały tekst dzieła naraz
    const wanted = whole ? [apoId as number] : primaryId != null ? [...new Set([...active, primaryId])] : active;
    const tokIds = translations
      .filter((t) => wanted.includes(t.id) && t.has_tokens)
      .map((t) => t.id)
      .join(",");
    const cont = mode === "continuous" && !whole;   // tekst ciągły: cała księga naraz
    const onlyVerse = mode === "verse" && !whole;
    // Psalmy: przekłady z numeracją grecko-wulgatową czytamy osobno i przeliczamy na numerację hebrajską
    const isPsa = bookId === psaId && !whole;
    const gset = new Set(isPsa ? gIds : []);
    const wantedG = wanted.filter((id) => gset.has(id));
    const idsG = wantedG.join(",");
    const idsN = wanted.filter((id) => !gset.has(id)).join(",") || "0";
    const tokIdsAll = tokIds ? tokIds.split(",").map(Number) : [];
    const tokG = tokIdsAll.filter((id) => gset.has(id)).join(",");
    const tokN = tokIdsAll.filter((id) => !gset.has(id)).join(",");
    const params = whole || cont ? [bookId] : onlyVerse ? [bookId, chapter, verse] : [bookId, chapter];
    const verseFilter = onlyVerse ? "AND verse = $3" : "";

    const rowsSql = whole || cont
      ? `SELECT translation_id, chapter, verse, text FROM verses
         WHERE book_id = $1 AND translation_id IN (${idsN}) ORDER BY chapter, verse`
      : `SELECT translation_id, chapter, verse, text FROM verses
         WHERE book_id = $1 AND chapter = $2 ${verseFilter}
         AND translation_id IN (${idsN}) ORDER BY verse`;
    const tokSql = cont
      ? `SELECT translation_id, chapter, verse, pos, text, lemma, strong, morph FROM tokens
         WHERE book_id = $1 AND translation_id IN (${gset.has(primaryId ?? 0) ? 0 : primaryId ?? 0}) ORDER BY chapter, verse, pos`
      : `SELECT translation_id, chapter, verse, pos, text, lemma, strong, morph FROM tokens
         WHERE book_id = $1 AND chapter = $2 ${verseFilter}
         AND translation_id IN (${tokN || 0}) ORDER BY translation_id, verse, pos`;

    // przekłady grecko-wulgatowe: wybór fragmentów odpowiadających rozdziałowi hebrajskiemu i przeliczenie numerów
    const segCond = cont ? "1=1" : segWhere(mtSegments(chapter));
    const gRowsSql = `SELECT translation_id, chapter, verse, text FROM verses
         WHERE book_id = $1 AND translation_id IN (${idsG || 0}) AND (${segCond})`;
    const gTokIds = cont ? (gset.has(primaryId ?? 0) ? String(primaryId) : "") : tokG;
    const gTokSql = `SELECT translation_id, chapter, verse, pos, text, lemma, strong, morph FROM tokens
         WHERE book_id = $1 AND translation_id IN (${gTokIds || 0}) AND (${segCond})`;
    const remap = <T extends { chapter: number; verse: number }>(list: T[]): T[] =>
      list.map((x) => { const [c, v] = gToMt(x.chapter, x.verse); return { ...x, chapter: c, verse: v }; })
        .filter((x) => cont || (x.chapter === chapter && (!onlyVerse || x.verse === verse)));

    Promise.all([
      db.select<Row[]>(rowsSql, params),
      tokN && !whole && !(cont && gset.has(primaryId ?? 0)) ? db.select<Token[]>(tokSql, params) : Promise.resolve([] as Token[]),
      idsG ? db.select<Row[]>(gRowsSql, [bookId]).then(remap) : Promise.resolve([] as Row[]),
      gTokIds && !whole ? db.select<Token[]>(gTokSql, [bookId]).then(remap) : Promise.resolve([] as Token[]),
    ])
      .then(async ([r0, t0, rg, tg]) => {
        const r = rg.length ? [...r0, ...rg.sort((a, b) => a.chapter - b.chapter || a.verse - b.verse)] : r0;
        const t = tg.length
          ? [...t0, ...tg.sort((a, b) => a.translation_id - b.translation_id || a.chapter - b.chapter || a.verse - b.verse || a.pos - b.pos)]
          : t0;
        // hasła słownikowe dla wyświetlanych słów (tylko te, których jeszcze nie mamy)
        const need = new Set<string>();
        for (const tok of t) {
          const tr = translations.find((x) => x.id === tok.translation_id);
          if (!tr) continue;
          for (const k of lexKeys(tr, tok)) {
            if (/^[HG]\d+[a-z]?$/.test(k) && !(k in lexCache.current)) need.add(k);
          }
        }
        if (need.size > 0) {
          const keys = [...need];
          const list = keys.map((k) => `'${k}'`).join(",");
          const got = await db.select<LexEntry[]>(
            `SELECT strong, lemma, translit, gloss_en, definition FROM lexicon WHERE strong IN (${list})`
          );
          for (const k of keys) lexCache.current[k] = null;
          for (const e of got) lexCache.current[e.strong] = e;
          if (!stale) setLexVer((v) => v + 1);
        }
        if (stale) return;
        setRows(r);
        setTokens(t);
        setError("");
      })
      .catch((e) => !stale && setError(String(e)));
    return () => { stale = true; };
  }, [ready, bookId, mode === "continuous" ? 0 : chapter, mode === "verse" ? verse : 0, mode, active, translations, primaryId, apoId, gIds, psaId]);

  // 4b. Hasła klikniętego słowa we wszystkich włączonych słownikach (ładowane na żądanie)
  useEffect(() => {
    const db = dbRef.current;
    if (!sel || !db || dicts.length === 0) {
      setDictEntries({});
      return;
    }
    const keys = lexKeys(sel.tr, sel.tok).filter((k) => /^[HG]\d+[a-z]?$/.test(k) || (k.startsWith("L:") && !k.includes("'")));
    const on = dicts.filter((d) => dictOn.includes(d.code)).map((d) => d.code);
    if (keys.length === 0 || on.length === 0) {
      setDictEntries({});
      return;
    }
    let cancelled = false;
    db.select<{ dict: string; strong: string; html: string }[]>(
      `SELECT dict, strong, html FROM dict_entries WHERE strong IN (${keys.map((k) => `'${k}'`).join(",")})
       AND dict IN (${on.map((c) => `'${c}'`).join(",")})`
    )
      .then((r) => {
        if (cancelled) return;
        const out: Record<string, string> = {};
        for (const code of on) {
          for (const k of keys) {
            const hit = r.find((x) => x.dict === code && x.strong === k);
            if (hit) { out[code] = hit.html; break; }
          }
        }
        setDictEntries(out);
      })
      .catch(() => !cancelled && setDictEntries({}));
    return () => {
      cancelled = true;
    };
  }, [sel, dicts, dictOn]);

  // 4c. Komentarze do bieżącego wersetu
  useEffect(() => {
    const db = dbRef.current;
    if (!ready || !db || apoId != null || commOn.length === 0 || commSets.length === 0) {
      setComments([]);
      return;
    }
    const sets = commOn.filter((c) => commSets.some((x) => x.code === c));
    if (sets.length === 0) {
      setComments([]);
      return;
    }
    const k = chapter * 1000 + verse;
    let cancelled = false;
    db.select<CommEntry[]>(
      `SELECT id, cset, k1, k2, author, work, url, text FROM comments
       WHERE book_id = $1 AND k1 <= $2 AND k2 >= $2 AND cset IN (${sets.map((c) => `'${c}'`).join(",")})
       ORDER BY cset, author, (k2 - k1), id LIMIT 400`,
      [bookId, k]
    )
      .then(async (r) => {
        if (cancelled) return;
        setComments(r);
        try {
          const pl = r.length ? await db.select<{ cid: number; pl: string }[]>(
            `SELECT cid, pl FROM comments_pl WHERE cid IN (${r.map((c) => c.id).join(",")})`) : [];
          if (!cancelled) setCommPl(Object.fromEntries(pl.map((x) => [x.cid, x.pl])));
        } catch { if (!cancelled) setCommPl({}); }
      })
      .catch(() => !cancelled && setComments([]));
    return () => {
      cancelled = true;
    };
  }, [ready, bookId, chapter, verse, commOn, commSets, apoId]);

  // Przypisy i śródtytuły czytanego apokryfu
  useEffect(() => {
    const db = dbRef.current;
    if (!ready || !db || apoId == null) {
      setApoNotes([]);
      return;
    }
    let cancelled = false;
    db.select<ApoNote[]>(
      "SELECT chapter, verse, kind, n, text FROM notes WHERE translation_id = $1 AND book_id = $2 ORDER BY chapter, verse, n",
      [apoId, bookId]
    )
      .then((r) => !cancelled && setApoNotes(r))
      .catch(() => !cancelled && setApoNotes([]));
    return () => {
      cancelled = true;
    };
  }, [ready, apoId, bookId]);

  // W apokryfie wybór rozdziału lub wersetu przewija tekst do tego miejsca
  useEffect(() => {
    if (apoId == null) return;
    const el = document.getElementById(verse > 1 ? `av-${chapter}-${verse}` : `ch-${chapter}`) ?? document.getElementById(`ch-${chapter}`);
    el?.scrollIntoView({ block: "start" });
  }, [apoId, chapter, verse, rows]);

  // Zamknięcie menu wyboru przekładu do rozdziału: kliknięcie poza nim albo Esc
  useEffect(() => {
    if (!pickMenu) return;
    const onDown = (e: globalThis.MouseEvent) => {
      if (pickRef.current && !pickRef.current.contains(e.target as Node)) setPickMenu(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPickMenu(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [pickMenu]);
  useEffect(() => {
    if (!histMenu) return;
    const onDown = (e: globalThis.MouseEvent) => {
      if (histMenuRef.current && !histMenuRef.current.contains(e.target as Node)) setHistMenu(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setHistMenu(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [histMenu]);


  // 5. W układzie równoległym przewiń do wybranego wersetu
  useEffect(() => {
    if (mode === "parallel" || mode === "columns") {
      document.getElementById(`v-${verse}`)?.scrollIntoView({ block: "center" });
    }
  }, [rows, mode, verse]);

  // Słowa pogrupowane: "przekład:werset" -> lista słów
  const tokMap = useMemo(() => {
    const m = new Map<string, Token[]>();
    for (const t of tokens) {
      const k = `${t.translation_id}:${t.chapter}:${t.verse}`;
      const arr = m.get(k);
      if (arr) arr.push(t);
      else m.set(k, [t]);
    }
    return m;
  }, [tokens]);

  // Wyszukiwanie po lemacie / numerze Stronga / początku kodu morfologii (przekłady ze znacznikami: OSHB, SBLGNT)
  async function runSearchLemat() {
    const db = dbRef.current;
    const trId = searchTr;
    const lem = lemQ.trim();
    const morf = morfQ.trim();
    if (!db || trId == null || (!lem && !morf)) return;
    if (!searchTrObj?.has_tokens) { setError("Wybrany przekład nie ma rozbioru słów. Wybierz OSHB (hebrajski) albo SBLGNT (grecki)."); return; }
    setBusy(true);
    setError("");
    try {
      const where: string[] = ["t.translation_id = $1"];
      const args: unknown[] = [trId];
      if (lem) {
        const m = lem.match(/^([HhGg]?)(\d+[a-z]?)$/);
        if (m) {
          const lit = m[1].toUpperCase() || (searchTrObj.lang === "he" ? "H" : "G");
          args.push(lit + m[2]);
          where.push(`(t.strong = $${args.length} OR t.strong GLOB $${args.length} || '[a-z]')`);
        } else {
          args.push(lem);
          where.push(`t.lemma = $${args.length}`);
        }
      }
      if (morf) {
        args.push(morf + "%");
        where.push(`t.morph LIKE $${args.length}`);
      }
      const from = `FROM tokens t
                    JOIN verses v ON v.translation_id = t.translation_id AND v.book_id = t.book_id AND v.chapter = t.chapter AND v.verse = t.verse
                    JOIN books b ON b.id = v.book_id
                    WHERE ${where.join(" AND ")}`;
      const count = await db.select<{ n: number }[]>(
        `SELECT COUNT(*) AS n FROM (SELECT 1 ${from} GROUP BY v.id)`, args);
      const list = await db.select<Hit[]>(
        `SELECT v.book_id, v.chapter, v.verse, v.text, GROUP_CONCAT(t.text, ' ') AS slowa ${from}
         GROUP BY v.id ORDER BY b.ord, v.chapter, v.verse LIMIT ${MAX_HITS}`, args);
      setHitPrefix(false);
      setTerms([]);
      setHitTotal(count[0]?.n ?? 0);
      setHits(list);
    } catch (e) {
      setError("Błąd wyszukiwania: " + String(e));
    } finally {
      setBusy(false);
    }
  }

  async function runSearch(q: string = query, trId: number | null = searchTr, usePrefix: boolean = prefix) {
    const db = dbRef.current;
    const t = searchNorm(q).split(" ").filter(Boolean);
    if (!db || trId == null || t.length === 0) return;
    setSuggOpen(false);
    setBusy(true);
    setError("");
    try {
      // Każde słowo w cudzysłowie; gwiazdka = dowolne zakończenie
      const match = t.map((w) => `"${w}"${usePrefix ? "*" : ""}`).join(" ");
      const from = `FROM verses_fts f
                    JOIN verses v ON v.id = f.rowid
                    JOIN books b ON b.id = v.book_id
                    WHERE verses_fts MATCH $1 AND v.translation_id = $2`;
      const count = await db.select<{ n: number }[]>(`SELECT COUNT(*) AS n ${from}`, [match, trId]);
      const list = await db.select<Hit[]>(
        `SELECT v.book_id, v.chapter, v.verse, v.text ${from}
         ORDER BY b.ord, v.chapter, v.verse LIMIT ${MAX_HITS}`,
        [match, trId]
      );
      setHitPrefix(usePrefix);
      setTerms(t);
      setHitTotal(count[0]?.n ?? 0);
      setHits(list);
    } catch (e) {
      setError("Błąd wyszukiwania: " + String(e));
    } finally {
      setBusy(false);
    }
  }

  // Podpowiedzi: słowa przekładu zaczynające się od wpisanego początku (najczęstsze najpierw)
  useEffect(() => {
    const db = dbRef.current;
    const last = query.endsWith(" ") ? "" : searchNorm(query).split(" ").pop() ?? "";
    if (!db || searchTr == null || last.length < 2) {
      setSugg([]);
      return;
    }
    const id = ++suggReq.current;
    db.select<{ word: string; shown: string; n: number }[]>(
      `SELECT word, shown, n FROM words
       WHERE translation_id = $1 AND word >= $2 AND word < $3
       ORDER BY n DESC, word LIMIT 15`,
      [searchTr, last, last + "\uffff"]
    )
      .then((r) => {
        if (id === suggReq.current) {
          setSugg(r);
          setSuggIdx(-1);
        }
      })
      .catch(() => id === suggReq.current && setSugg([])); // brak tabeli words: bez podpowiedzi
  }, [query, searchTr, ready]);

  function pickSuggestion(shown: string) {
    const q = query.replace(/\S+$/, shown);
    setQuery(q);
    setSuggOpen(false);
    runSearch(q, searchTr, false);
  }

  function onSearchKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown" && sugg.length) {
      e.preventDefault();
      setSuggOpen(true);
      setSuggIdx((i) => Math.min(i + 1, sugg.length - 1));
    } else if (e.key === "ArrowUp" && sugg.length) {
      e.preventDefault();
      setSuggIdx((i) => Math.max(i - 1, -1));
    } else if (e.key === "Escape") {
      setSuggOpen(false);
    } else if (e.key === "Enter") {
      if (suggOpen && suggIdx >= 0 && sugg[suggIdx]) pickSuggestion(sugg[suggIdx].shown);
      else runSearch();
    }
  }

  // Dwukrotne kliknięcie słowa w tekście: wstaw je do wyszukiwarki (w przekładzie, z którego pochodzi) i szukaj
  function onTextDblClick() {
    const selection = window.getSelection();
    const raw = selection?.toString() ?? "";
    const word = raw.split(/[\s\u05BE]+/).map((w) => w.replace(/^[^\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N}]+$/gu, "")).find(Boolean);
    if (!word) return;
    const node = selection?.anchorNode;
    const el = node instanceof Element ? node : node?.parentElement;
    const holder = el?.closest("[data-tr]") as HTMLElement | null;
    const trId = holder ? Number(holder.dataset.tr) : primary?.id ?? searchTr;
    if (trId == null) return;
    // nazwa geograficzna? -> okno z mapą (dane offline, wczytywane przy pierwszym użyciu)
    const vh = el?.closest("[data-v]") as HTMLElement | null;
    const ob = vh?.dataset.bw ? bwToOb(vh.dataset.bw) : undefined;
    if (/^\p{Lu}/u.test(word)) {
      // nazwa geograficzna -> mapa; w przeciwnym razie imię -> onomastykon (oba równolegle ze zwykłym wyszukiwaniem poniżej)
      const osis = vh && ob ? `${ob}.${vh.dataset.ch}.${vh.dataset.v}` : null;
      void otworzNazwe(word, osis);
    }
    searchRef.current?.expand();
    setSearchOpen(true);
    setQuery(word);
    setSearchTr(trId);
    runSearch(word, trId, false);
  }

  async function otworzNazwe(word: string, osis: string | null) {
    if (osis && (await otworzMape(word, osis))) return;
    try {
      const o = await wczytajOnomastykon();
      const h = znajdzImie(word, o);
      if (h) setOnomOpen({ imie: h });
    } catch { /* brak danych onomastykonu – samo wyszukiwanie działa niezależnie */ }
  }

  async function otworzMape(word: string, osis: string): Promise<boolean> {
    try {
      if (!miejscaRef.current) {
        const [l, p, n] = await Promise.all([
          fetch("/miejsca/miejsca.json").then((r) => r.json() as Promise<Miejsce[]>),
          fetch("/miejsca/podklad.json").then((r) => r.json() as Promise<Podklad>),
          fetch("/miejsca/nazwy_pl.json").then((r) => (r.ok ? (r.json() as Promise<NazwyPl>) : {})).catch(() => ({} as NazwyPl)),
        ]);
        miejscaRef.current = { lista: l, podklad: p, nazwy: n };
      }
      const w = znajdz(word, osis, miejscaRef.current.lista, miejscaRef.current.nazwy);
      if (w) { setMapaMiejsca({ slowo: word, w }); return true; }
    } catch { /* brak danych mapy – samo wyszukiwanie działa niezależnie */ }
    return false;
  }

  function openHit(h: Hit) {
    if (searchTr != null && apoTrIds.includes(searchTr)) {
      enterApo(searchTr, h.chapter, h.verse);
      return;
    }
    if (apoId != null) setApoId(null);
    // trafienie w przekładzie z numeracją grecko-wulgatową: przelicz Psalm na numerację hebrajską
    const [hc, hv] = h.book_id === psaId && searchTr != null && gIds.includes(searchTr) ? gToMt(h.chapter, h.verse) : [h.chapter, h.verse];
    setBookId(h.book_id);
    setChapter(hc);
    setVerse(hv);
    if (mode === "chapter") setMode("verse");
  }

  // Kliknięcie zielonego odnośnika w haśle słownika otwiera werset w oknie głównym
  function onLexClick(e: MouseEvent<HTMLDivElement>) {
    const a = (e.target as HTMLElement).closest("a.ref") as HTMLElement | null;
    const m = a?.dataset.ref?.match(/^(\w+)\.(\d+)\.(\d+)$/);
    if (!m) return;
    const b = books.find((x) => x.bw === m[1]);
    if (!b) return;
    if (apoId != null) setApoId(null);
    setBookId(b.id);
    setChapter(Number(m[2]));
    setVerse(Number(m[3]));
    if (mode === "chapter") setMode("verse");
  }

  function hoverToken(e: MouseEvent<HTMLSpanElement>, tr: Translation, tok: Token) {
    const r = e.currentTarget.getBoundingClientRect();
    setTip({ x: r.left + r.width / 2, y: r.bottom + 6, tr, tok });
  }

  function pickToken(tr: Translation, tok: Token) {
    setSel({ tr, tok, bookId });
    if (analysisRef.current?.isCollapsed()) analysisRef.current.expand();
  }

  // W trybie apokryfu pokazujemy tylko ten jeden tekst; wybór przekładów biblijnych czeka i wraca po wyjściu
  const apoMode = apoId != null;
  const viewActive = apoId != null ? [apoId] : active;
  // Kolejność jak w tablicy "active" (użytkownik może ją zmieniać w menu Przekłady)
  const activeTr = viewActive
    .map((id) => translations.find((t) => t.id === id))
    .filter((t): t is Translation => !!t);
  const bibleActive = active.map((id) => translations.find((t) => t.id === id)).filter((t): t is Translation => !!t && !apoTrIds.includes(t.id));
  // "Popularne": najczęściej włączane przekłady (a na początku używania – kolejność z bazy)
  const popular = translations
    .filter((t) => !apoTrIds.includes(t.id))
    .map((t, i) => ({ t, n: usage[t.code] ?? 0, i }))
    .sort((a, b) => b.n - a.n || a.i - b.i)
    .slice(0, 3)
    .map((x) => x.t);
  async function reloadDicts() {
    const db = dbRef.current;
    if (!db) return;
    try {
      setDicts(await db.select<DictInfo[]>("SELECT code, name, lang, scope, license, restricted, note FROM dicts ORDER BY ord"));
    } catch { setDicts([]); }
  }
  // Dodanie słownika z pliku .scrdict (np. BDB w skrócie dla własnego użytku); potem otwiera się okno O programie,
  // żeby od razu uzupełnić licencję i autorów
  async function addDictFlow() {
    const db = dbRef.current;
    if (!db || dictBusy) return;
    const path = await pickDictPackage();
    if (!path) return;
    setDictBusy(true);
    setDictMsg("Dodaję słownik…");
    try {
      const r = await installDictPackage(db, path, () => {});
      if (r.komentarz) {
        setCommSets(await db.select<CommSet[]>("SELECT code, name, descr, user, restricted FROM comm_sets ORDER BY ord"));
        setCommOn((cur) => { const nx = cur.includes(r.code) ? cur : [...cur, r.code]; saveList(COMM_KEY, nx); return nx; });
        setDictMsg(`Dodano komentarz „${r.name}” (${r.entries} wpisów). Jest włączony w zakładce Komentarze.`);
        return;
      }
      await reloadDicts();
      setDictOn((cur) => {
        const nx = cur.includes(r.code) ? cur : [...cur, r.code];
        saveList(DICT_KEY, nx);
        return nx;
      });
      setDictMsg(`Dodano słownik „${r.name}” (${r.entries} haseł).`);
      setAboutDict(r.code);
      setAboutOpen(true);
    } catch (e) {
      setDictMsg("Nie udało się dodać słownika: " + String(e));
    } finally {
      setDictBusy(false);
    }
  }
  // słowniki w kolejności wybranej przez użytkownika (nowe, bez zapisanej pozycji, na końcu)
  const dictsOrdered = [...dicts].sort((a, b) => {
    const ia = dictOrder.indexOf(a.code), ib = dictOrder.indexOf(b.code);
    return (ia < 0 ? 1e6 : ia) - (ib < 0 ? 1e6 : ib);
  });
  function moveDict(code: string, dir: -1 | 1) {
    const codes = dictsOrdered.map((d) => d.code);
    const i = codes.indexOf(code), j = i + dir;
    if (i < 0 || j < 0 || j >= codes.length) return;
    [codes[i], codes[j]] = [codes[j], codes[i]];
    setDictOrder(codes);
    saveList("biblia.dictOrder", codes);
  }

  function toggleDict(code: string) {
    setDictOn((cur) => {
      const nx = cur.includes(code) ? cur.filter((c) => c !== code) : [...cur, code];
      saveList(DICT_KEY, nx);
      return nx;
    });
  }
  async function usunKomentarz(c: CommSet) {
    const db = dbRef.current;
    if (!db || !window.confirm(`Usunąć z programu komentarz „${c.name}”? Możesz go później dodać z pliku.`)) return;
    await removeComm(db, c.code);
    setCommSets((cur) => cur.filter((x) => x.code !== c.code));
    setCommOn((cur) => { const nx = cur.filter((x) => x !== c.code); saveList(COMM_KEY, nx); return nx; });
  }
  function toggleComm(code: string) {
    setCommOn((cur) => {
      const nx = cur.includes(code) ? cur.filter((c) => c !== code) : [...cur, code];
      saveList(COMM_KEY, nx);
      return nx;
    });
    setCommOpen(true);
  }
  function pickRibbonTab(t: "home" | "tr" | "apo" | "pkg" | "dict") {
    if (ribbonTab === t) setRibbonOpen((o) => !o);
    else { setRibbonTab(t); setRibbonOpen(true); }
  }
  const bibleCount = translations.filter((t) => active.includes(t.id) && !apoTrIds.includes(t.id)).length;
  const apoList = apoTrIds.map((id) => translations.find((t) => t.id === id)).filter((t): t is Translation => !!t);

  function enterApo(id: number, ch = 1, vs = 1) {
    if (apoId == null) prevPos.current = { bookId, chapter, verse };
    setApoId(id);
    const b = apoTrBooks[id]?.[0];
    if (b != null) setBookId(b);
    setChapter(ch);
    setVerse(vs);
  }
  function exitApo() {
    setApoId(null);
    const p = prevPos.current;
    if (p) {
      setBookId(p.bookId);
      setChapter(p.chapter);
      setVerse(p.verse);
    }
  }
  const searchTrObj = translations.find((t) => t.id === searchTr);
  const find = (trId: number, v: number, ch: number = chapter) =>
    rows.find((r) => r.translation_id === trId && r.chapter === ch && r.verse === v)?.text;

  // Hasło słownikowe dla słowa (lexVer wymusza odświeżenie po dociągnięciu danych)
  const lexOf = (tr: Translation, tok: Token): LexEntry | undefined => {
    void lexVer;
    for (const k of lexKeys(tr, tok)) {
      const e = lexCache.current[k];
      if (e) return e;
    }
    return undefined;
  };

  // Tekst wersetu: z klikalnymi słowami (hebrajski, grecki) albo zwykły
  function renderVerse(tr: Translation, v: number, ch: number = chapter) {
    const text = find(tr.id, v, ch);
    if (text === undefined) return null;
    const toks = tokMap.get(`${tr.id}:${ch}:${v}`);
    const dir = tr.lang === "he" ? "rtl" : "ltr";
    return (
      <span dir={dir} data-tr={tr.id} data-bw={book?.bw} data-ch={ch} data-v={v} className={`txt txt-${tr.lang}`}>
        {toks && toks.length > 0 ? (
          <Tokens
            tr={tr}
            text={text}
            toks={toks}
            selId={sel ? tokId(sel.tok) : null}
            onHover={hoverToken}
            onLeave={() => setTip(null)}
            onPick={pickToken}
            showStrong={settings.showStrong}
            showMorph={settings.showMorph}
            glosy={settings.interlinear ? (tr.lang === "he" ? glosyHe : tr.lang === "grc" ? glosyGrc : null) : null}
          />
        ) : (
          text
        )}
      </span>
    );
  }

  const [multiOpen, setMultiOpen] = useState(false);
  const [multiFiles, setMultiFiles] = useState<{ path: string; size: number }[]>([]);
  async function startMulti() {
    if (pkgBusy) return;
    const f = await pickScrmodFolder();
    if (!f.length) return;
    setMultiFiles(f);
    setMultiOpen(true);
  }

  async function installPackageFlow() {
    const db = dbRef.current;
    if (!db || pkgBusy) return;
    try {
      const path = await pickPackage();
      if (!path) return;
      setPkgBusy(true);
      setPkgFrac(0.01);
      setPkgMsg("Wczytuję paczkę…");
      const res = await installPackage(db, path, (m, f) => { setPkgMsg(m); setPkgFrac(f); });
      const { tr, apoIds } = await loadCatalog(db);
      const t = tr.find((x) => x.code === res.code);
      if (t && !apoIds.includes(t.id)) setActive((a) => (a.includes(t.id) ? a : [...a, t.id]));
      setPkgMsg(`Zainstalowano: ${res.name} (${res.verses} wersetów).`);
    } catch (e) {
      setPkgMsg("Błąd instalacji: " + String(e));
    } finally {
      setPkgBusy(false);
      setPkgFrac(0);
    }
  }

  async function packageMade(code: string, name: string, verses: number) {
    const db = dbRef.current;
    if (!db) return;
    const { tr, apoIds } = await loadCatalog(db);
    const t = tr.find((x) => x.code === code);
    if (t && !apoIds.includes(t.id)) setActive((a) => (a.includes(t.id) ? a : [...a, t.id]));
    setPkgMsg(`Zainstalowano: ${name} (${verses} wersetów).`);
  }

  async function removePackageFlow(id: number) {
    const db = dbRef.current;
    if (!db) return;
    setDelId(null);
    try {
      if (apoId === id) exitApo();
      const kodU = translations.find((t) => t.id === id)?.code;
      if (kodU) oznaczUsuniety(kodU);
      await removeTranslation(db, id);
      if (primaryId === id) setPrimaryId(null);
      setActive((a) => (a.filter((x) => x !== id).length ? a.filter((x) => x !== id) : a));
      const { tr } = await loadCatalog(db);
      setSearchTr((cur) => (cur === id ? tr[0]?.id ?? null : cur));
      setPkgMsg("Przekład został usunięty.");
    } catch (e) {
      setPkgMsg("Błąd usuwania: " + String(e));
    }
  }

  async function removePackagesFlow(ids: number[]) {
    const db = dbRef.current;
    if (!db || ids.length === 0) return;
    setDelWielo(false);
    let usuniete = 0;
    try {
      for (const id of ids) {
        if (apoId === id) exitApo();
        const kodU = translations.find((t) => t.id === id)?.code;
        if (kodU) oznaczUsuniety(kodU);
        await removeTranslation(db, id);
        if (primaryId === id) setPrimaryId(null);
        usuniete++;
      }
      setActive((a) => (a.filter((x) => !ids.includes(x)).length ? a.filter((x) => !ids.includes(x)) : a));
      const { tr } = await loadCatalog(db);
      setSearchTr((cur) => (cur != null && ids.includes(cur) ? tr[0]?.id ?? null : cur));
      setPkgMsg(`Usunięto przekłady: ${usuniete}.`);
    } catch (e) {
      await loadCatalog(db);
      setPkgMsg(`Usunięto ${usuniete} z ${ids.length}. Błąd: ${String(e)}`);
    }
    setZazn([]);
    setWielo(false);
  }

  function bumpUsage(id: number) {
    const code = translations.find((t) => t.id === id)?.code;
    if (code) setUsage((u) => ({ ...u, [code]: (u[code] ?? 0) + 1 }));
  }

  function toggleTranslation(id: number) {
    if (apoId != null) exitApo();
    if (!active.includes(id)) bumpUsage(id);
    setActive((cur) =>
      cur.includes(id) ? (cur.length > 1 ? cur.filter((x) => x !== id) : cur) : [...cur, id]
    );
  }

  // Przekłady pogrupowane według języka
  const langGroups = useMemo(() => {
    const m = new Map<string, Translation[]>();
    for (const t of translations.filter((x) => !apoTrIds.includes(x.id))) {
      const arr = m.get(t.lang);
      if (arr) arr.push(t);
      else m.set(t.lang, [t]);
    }
    const rank = (l: string) => (LANG_ORDER.includes(l) ? LANG_ORDER.indexOf(l) : 999);
    return [...m.entries()].sort((a, b) => rank(a[0]) - rank(b[0]) || a[0].localeCompare(b[0]));
  }, [translations, apoTrIds]);

  // Zaznacz lub odznacz cały język (zawsze zostaje co najmniej jeden przekład)
  function toggleGroup(ids: number[]) {
    if (apoId != null) exitApo();
    setActive((cur) => {
      const allOn = ids.every((id) => cur.includes(id));
      if (allOn) {
        const next = cur.filter((id) => !ids.includes(id));
        return next.length > 0 ? next : cur;
      }
      return [...cur, ...ids.filter((id) => !cur.includes(id))];
    });
  }

  function selectBook(id: number) {
    setBookId(id);
    setChapter(1);
    setVerse(1);
  }

  async function prevChapter() {
    if (chapter > 1) {
      setChapter(chapter - 1);
      setVerse(1);
    } else if (dbRef.current) {
      // poprzednia księga z listy księg dostępnych w wybranym przekładzie
      const i = shownBooks.findIndex((b) => b.id === bookId);
      if (i > 0) {
        const pb = shownBooks[i - 1];
        const r = await dbRef.current.select<{ m: number }[]>(
          "SELECT MAX(chapter) AS m FROM verses WHERE book_id = $1",
          [pb.id]
        );
        setBookId(pb.id);
        setChapter(pb.id === psaId ? 150 : r[0]?.m ?? 1);
        setVerse(1);
      }
    }
  }

  // Strzałki ‹ › przeskakują o werset (poza układami "Rozdział" i "Ciągły"), « » o rozdział
  const byVerse = !apoMode && mode !== "chapter" && mode !== "continuous";
  function nextVerse() {
    if (verse < verseCount) setVerse(verse + 1);
    else nextChapter();
  }
  async function prevVerse() {
    if (verse > 1) { setVerse(verse - 1); return; }
    if (chapter > 1 && dbRef.current) {
      const r = await dbRef.current.select<{ m: number }[]>("SELECT MAX(verse) AS m FROM verses WHERE book_id = $1 AND chapter = $2", [bookId, chapter - 1]);
      setChapter(chapter - 1);
      setVerse(r[0]?.m ?? 1);
    } else prevChapter();
  }

  function nextChapter() {
    if (chapter < chapterCount) {
      setChapter(chapter + 1);
      setVerse(1);
    } else {
      const i = shownBooks.findIndex((b) => b.id === bookId);
      if (i >= 0 && i < shownBooks.length - 1) selectBook(shownBooks[i + 1].id);
    }
  }

  // Historia: nowy wpis powstaje przy zmianie księgi lub rozdziału (przesunięcie o werset tylko aktualizuje bieżący wpis)
  useEffect(() => {
    if (!ready || apoId != null) return;
    const h = histRef.current;
    const cur: Pozycja = { bookId, chapter, verse };
    if (h.skip) {
      h.skip = false;
      if (h.idx >= 0) h.stack[h.idx] = cur;
      return;
    }
    const top = h.stack[h.idx];
    if (top && top.bookId === cur.bookId && top.chapter === cur.chapter) {
      h.stack[h.idx] = cur;
    } else {
      h.stack = h.stack.slice(0, h.idx + 1);
      h.stack.push(cur);
      if (h.stack.length > 50) h.stack.shift();
      h.idx = h.stack.length - 1;
    }
    setOstatnie((l) => {
      const n = dodajOstatnie(l, cur);
      zapiszOstatnie(n);
      return n;
    });
    setHistTick((t) => t + 1);
  }, [ready, apoId, bookId, chapter, verse]);

  function goHist(delta: number) {
    const h = histRef.current;
    const i = h.idx + delta;
    if (i < 0 || i >= h.stack.length) return;
    const m = h.stack[i];
    h.idx = i;
    if (m.bookId !== bookId || m.chapter !== chapter || m.verse !== verse) h.skip = true;
    setBookId(m.bookId);
    setChapter(m.chapter);
    setVerse(m.verse);
    setHistTick((t) => t + 1);
  }
  function goMiejsce(m: Pozycja) {
    setBookId(m.bookId);
    setChapter(m.chapter);
    setVerse(m.verse);
    setHistMenu(false);
  }
  const canBack = histRef.current.idx > 0;
  const canFwd = histRef.current.idx >= 0 && histRef.current.idx < histRef.current.stack.length - 1;
  // Alt+← / Alt+→ jak w przeglądarce (nie w polach tekstowych)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey || apoId != null) return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      e.preventDefault();
      goHist(e.key === "ArrowLeft" ? -1 : 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // --- Notatki, zakładki i podkreślenia ---
  const curBw = books.find((b) => b.id === bookId)?.bw ?? "";
  useEffect(() => {
    setVmenu(null);
    setVnote(null);
  }, [bookId]);
  useEffect(() => {
    if (!ready || apoId != null || !curBw || !dbPathRef.current) return;
    let stale = false;
    otworzNotatki(dbPathRef.current)
      .then((db) => wpisyKsiegi(db, curBw))
      .then((l) => { if (!stale) setWpisy(Object.fromEntries(l.map((w) => [kluczW(w.chapter, w.verse), w]))); })
      .catch(() => { if (!stale) setWpisy({}); });
    return () => { stale = true; };
  }, [ready, apoId, curBw, notVer]);
  const wpisW = (ch: number, v: number): Wpis | undefined => wpisy[kluczW(ch, v)];
  const hlClass = (ch: number, v: number) => { const c = wpisy[kluczW(ch, v)]?.color; return c ? `hl-${c}` : ""; };
  async function zmienW(ch: number, v: number, patch: Partial<Pick<Wpis, "color" | "bookmark" | "note">>) {
    const base: Wpis = wpisW(ch, v) ?? { bw: curBw, chapter: ch, verse: v, color: "", bookmark: false, note: "", updated: "" };
    const w: Wpis = { ...base, ...patch, bw: curBw, updated: new Date().toISOString() };
    setWpisy((m) => {
      const n = { ...m };
      if (pustyWpis(w)) delete n[kluczW(ch, v)]; else n[kluczW(ch, v)] = w;
      return n;
    });
    try { await zapiszNotatke(await otworzNotatki(dbPathRef.current), w); }
    catch (e) { setError("Nie udało się zapisać notatki: " + String(e)); }
  }
  function otworzMenuW(e: React.MouseEvent, ch: number, v: number) {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setVmenu({ ch, v, x: r.left, y: r.bottom + 4 });
  }
  const numerW = (ch: number, v: number) => (
    <>
      <sup className="vnum clk" role="button" tabIndex={0} title="Kolor, zakładka, notatka"
        onClick={(e) => otworzMenuW(e, ch, v)}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); otworzMenuW(e as unknown as React.MouseEvent, ch, v); } }}>{v}</sup>
      <Znaczniki w={wpisW(ch, v)} />
    </>
  );
  const naglowekW = (ch: number, v: number) => (
    <div className="vhead">
      <button className="vref" onClick={(e) => otworzMenuW(e, ch, v)} title="Kolor, zakładka, notatka">{book?.short_pl} {ch}:{v}</button>
      <Znaczniki w={wpisW(ch, v)} />
    </div>
  );
  async function odswiezListeNotatek() {
    try { setNotList(await wszystkieNotatki(await otworzNotatki(dbPathRef.current))); } catch (e) { setNotMsg("Nie można wczytać notatek: " + String(e)); }
  }
  async function otworzNotatki_() {
    setNotMsg("");
    setNotOpen(true);
    await odswiezListeNotatek();
  }

  async function tekstMiejsca(m: MiejsceT): Promise<string> {
    const db = dbRef.current;
    if (!db || !primary) return "";
    const r = await db.select<{ verse: number; text: string }[]>(
      "SELECT verse, text FROM verses WHERE translation_id = $1 AND book_id = $2 AND chapter = $3 AND verse BETWEEN $4 AND $5 ORDER BY verse",
      [primary.id, m.bookId, m.chapter, m.v1, m.v2]);
    return r.map((x) => x.text).join(" ");
  }
  async function tekstyWersetow(klucze: number[]): Promise<Record<number, string>> {
    const db = dbRef.current;
    if (!db || !primary) return {};
    const uniq = [...new Set(klucze)];
    const cond = uniq.map((k) => `(book_id = ${Math.floor(k / 1000000)} AND chapter = ${Math.floor((k % 1000000) / 1000)} AND verse = ${k % 1000})`).join(" OR ");
    if (!cond) return {};
    const r = await db.select<{ book_id: number; chapter: number; verse: number; text: string }[]>(
      `SELECT book_id, chapter, verse, text FROM verses WHERE translation_id = $1 AND (${cond})`, [primary.id]);
    return Object.fromEntries(r.map((x) => [x.book_id * 1000000 + x.chapter * 1000 + x.verse, x.text]));
  }
  const book = books.find((b) => b.id === bookId);
  const range = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
  const verseNumbers = [...new Set(rows.map((r) => r.verse))].sort((a, b) => a - b);
  const primary = apoMode ? translations.find((t) => t.id === apoId) : translations.find((t) => t.id === primaryId) ?? activeTr[0];
  // W widoku wersetu i równoległym przekłady idą w kolejności ustawionej przez użytkownika;
  // przekład wiodący (pasek dolny) dotyczy widoku "Cały rozdział"
  const shownTr = activeTr;
  // Układ Kolumny: przekład w każdej kolumnie wybiera użytkownik (domyślnie kolejne z aktywnych)
  const colsSel: Translation[] = [];
  for (let i = 0; i < colN; i++) {
    const t = shownTr.find((x) => x.code === colCodes[i]) ?? shownTr.find((x) => !colsSel.includes(x));
    if (t) colsSel.push(t);
  }
  const setColTr = (i: number, code: string) =>
    setColCodes((c) => { const a = colsSel.map((t, k) => c[k] ?? t.code); a[i] = code; return a; });

  // Tekst ciągły: początek wyświetlania, przewijanie do wybranego miejsca i śledzenie rozdziału
  const continuous = mode === "continuous" && !apoMode;
  useEffect(() => {
    trackedCh.current = null;
    setContUpto(chapter + 2);
  }, [continuous, bookId]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!continuous || trackedCh.current === chapter) return;
    if (chapter > contUpto) { setContUpto(chapter + 2); return; }
    const el = document.getElementById(verse > 1 ? `cv-${chapter}-${verse}` : `cc-${chapter}`) ?? document.getElementById(`cc-${chapter}`);
    el?.scrollIntoView({ block: "start" });
  }, [continuous, chapter, verse, rows, contUpto]);
  // Który rozdział jest u góry okna: ustawiamy go w polu wyboru
  useEffect(() => {
    const root = bodyRef.current;
    if (!continuous || !root) return;
    const seen = new Set<number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const ch = Number((e.target as HTMLElement).dataset.ch);
          if (e.isIntersecting) seen.add(ch); else seen.delete(ch);
        }
        if (seen.size === 0) return;
        const top = Math.min(...seen);
        if (top !== chapter) { trackedCh.current = top; setChapter(top); setVerse(1); }
      },
      { root, rootMargin: "0px 0px -65% 0px" }
    );
    root.querySelectorAll("[data-ch]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [continuous, rows, contUpto]); // eslint-disable-line react-hooks/exhaustive-deps
  // Dociąganie kolejnych rozdziałów przy przewijaniu w dół
  useEffect(() => {
    const root = bodyRef.current, el = sentinelRef.current;
    if (!continuous || !root || !el) return;
    const io = new IntersectionObserver(
      (entries) => { if (entries.some((e) => e.isIntersecting)) setContUpto((u) => Math.min(u + 3, chapterCount)); },
      { root, rootMargin: "0px 0px 600px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [continuous, rows, contUpto, chapterCount]);
  const contRows = useMemo(() => {
    const m = new Map<number, Row[]>();
    if (!primary) return m;
    for (const r of rows) {
      if (r.translation_id !== primary.id) continue;
      const a = m.get(r.chapter);
      if (a) a.push(r); else m.set(r.chapter, [r]);
    }
    return m;
  }, [rows, primary?.id]); // eslint-disable-line react-hooks/exhaustive-deps


  // Dane do dymka i panelu analizy
  // Wyszukiwanie domyślnie dotyczy przekładu wybranego na dolnym pasku (można to zmienić listą w oknie wyszukiwania)
  useEffect(() => {
    if (primary) setSearchTr(primary.id);
  }, [primary?.id]);

  // Księgi dostępne w przekładzie wiodącym. Gdy ma tylko jedno dzieło (np. apokryf), nie pokazujemy wyboru księgi.
  const [primaryBooks, setPrimaryBooks] = useState<number[] | null>(null);
  useEffect(() => {
    const db = dbRef.current;
    if (!ready || !db || !primary) return;
    let cancelled = false;
    db.select<{ book_id: number }[]>("SELECT DISTINCT book_id FROM verses WHERE translation_id = $1", [primary.id])
      .then((r) => {
        if (cancelled) return;
        const ids = r.map((x) => x.book_id);
        setPrimaryBooks(ids);
        if (ids.length > 0 && !ids.includes(bookId)) {
          setBookId(books.find((b) => ids.includes(b.id))?.id ?? ids[0]);
          setChapter(1);
          setVerse(1);
        }
      })
      .catch((e) => !cancelled && setError(String(e)));
    return () => {
      cancelled = true;
    };
  }, [ready, primary?.id]);
  const shownBooks = primaryBooks ? books.filter((b) => primaryBooks.includes(b.id) || b.id === bookId) : books;
  const singleWork = primaryBooks != null && primaryBooks.length === 1 && primaryBooks[0] === bookId;

  const tipInfo = tip ? describeMorph(tip.tr.lang, tip.tok.morph) : null;
  const selInfo = sel ? describeMorph(sel.tr.lang, sel.tok.morph) : null;
  const tipLex = tip ? lexOf(tip.tr, tip.tok) : undefined;
  const selLex = sel ? lexOf(sel.tr, sel.tok) : undefined;
  const selScript = sel ? (sel.tr.lang === "he" ? "H" : "G") : "G";
  // Forma podstawowa: grecki z SBLGNT, hebrajski ze słownika
  const lemmaOf = (tr: Translation, tok: Token, lex?: LexEntry) =>
    tr.lang === "grc" ? tok.lemma : lex?.lemma ?? null;
  const showComm = commOpen && commOn.length > 0 && commSets.length > 0 && !apoMode;
  const commAuthors = [...new Set(comments.map((c) => c.author))];
  const commShown = commAuthor && commAuthors.includes(commAuthor) ? comments.filter((c) => c.author === commAuthor) : comments;
  const selBook = sel ? books.find((b) => b.id === sel.bookId) : undefined;
  const tipLeft = tip ? Math.min(Math.max(tip.x, 150), window.innerWidth - 150) : 0;

  // Błąd przy starcie (np. brak miejsca na dysku przy kopiowaniu bazy): wyraźny komunikat zamiast pustego okna
  if (mig && !ready) {
    return (
      <div className="fatal">
        <h2>Aktualizacja bazy danych</h2>
        <p>{mig.msg}</p>
        <progress value={mig.frac} max={1} style={{ width: "100%" }} />
        <p className="muted small">Program zawiera nowszą bazę tekstów i słowników. Przenoszę Twoje własne przekłady i słowniki — to dzieje się jednorazowo, nie zamykaj programu.</p>
      </div>
    );
  }
  if (error && !ready) {
    return (
      <div className="fatal">
        <h2>Nie można uruchomić programu</h2>
        <p>{error}</p>
        <p className="muted small">Po usunięciu przyczyny uruchom Scriptorium ponownie.</p>
      </div>
    );
  }

  return (
    <div className="app" style={appStyle}>
      {!psaNoteOff && bookId === psaId && apoId == null && gIds.some((id) => active.includes(id) || id === primaryId) && (
        <div className="psanote">
          Psalmy: numeracja według tekstu hebrajskiego (jak w BT). Przekłady oparte na Septuagincie i Wulgacie
          ({translations.filter((t) => gIds.includes(t.id) && (active.includes(t.id) || t.id === primaryId)).map((t) => t.code).join(", ")})
          są przeliczone automatycznie, np. LXX Ps 22 = Ps 23.
          <button
            className="psaclose"
            title="Zamknij i nie pokazuj więcej"
            aria-label="Zamknij"
            onClick={() => { setPsaNoteOff(true); try { localStorage.setItem("biblia.psanote", "off"); } catch { /* ignoruj */ } }}
          >×</button>
        </div>
      )}
      <UpdateBanner />
      {migError && (
        <div className="migbanner">
          {migError} <button className="linkbtn" onClick={() => setMigError(null)}>Zamknij</button>
        </div>
      )}

      <nav className="rail" aria-label="Główne menu">
        <button className={`railbtn ${!ribbonOpen && !apoMode ? "on" : ""}`} onClick={() => { if (apoMode) exitApo(); setRibbonOpen(false); }} title="Biblia"><Ico n="book" size={20} /><span>Biblia</span></button>
        <button className={`railbtn ${searchOpen ? "on" : ""}`} onClick={() => { togglePanel(searchRef); }} title="Panel wyszukiwania"><Ico n="search" size={20} /><span>Szukaj</span></button>
        <button className={`railbtn ${przOpen ? "on" : ""}`} onClick={() => setPrzOpen(true)} title={`Przekłady (${bibleCount}): ` + bibleActive.map((t) => t.name).join(", ")}><Ico n="check" size={20} /><span>Przekłady</span></button>
        <button className={`railbtn ${synOpen ? "on" : ""}`} onClick={() => toggleSyn(!synOpen)} aria-pressed={synOpen} title="Synopsa: cztery ewangelie obok siebie (Mt | Mk | Łk | J)"><Ico n="syn" size={20} /><span>Synopsa</span></button>
        <button className={`railbtn ${ribbonTab === "dict" && ribbonOpen ? "on" : ""}`} onClick={() => pickRibbonTab("dict")} title="Słowniki i komentarze"><Ico n="dict" size={20} /><span>Słowniki</span></button>
        <button className="railbtn" onClick={() => setOnomOpen({ imie: null })} title="Onomastykon: imiona i nazwy biblijne"><Ico n="user" size={20} /><span>Onomastykon</span></button>
        <button className={`railbtn ${planyOpen ? "on" : ""}`} onClick={otworzPlany} title="Plany czytania"><Ico n="plan" size={20} /><span>Plany</span></button>
        <button className={`railbtn ${statOpen ? "on" : ""}`} onClick={() => setStatOpen(true)} title="Statystyka słownictwa: słowo, Strong, lemat"><Ico n="chart" size={20} /><span>Statystyki</span></button>
        <button className={`railbtn ${odnOpen ? "on" : ""}`} onClick={() => setOdnOpen(true)} title="Odnośniki krzyżowe do bieżącego wersetu"><Ico n="link" size={20} /><span>Odnośniki</span></button>
        <button className={`railbtn ${teczkiOpen ? "on" : ""}`} onClick={() => setTeczkiOpen(true)} title="Teczki kazań i homilii"><Ico n="folder" size={20} /><span>Teczki</span></button>
        <button className={`railbtn ${notOpen ? "on" : ""}`} onClick={otworzNotatki_} title="Notatki i zakładki"><Ico n="note" size={20} /><span>Notatki</span></button>
        {apoList.length > 0 && (
          <button className={`railbtn ${apoMode ? "on" : ""}`} onClick={() => setBibOpen(true)} title="Biblioteka (apokryfy)"><Ico n="scroll" size={20} /><span>Biblioteka</span></button>
        )}
        <button className="railbtn" onClick={() => setPomoceOpen("mapy")} title="Mapy"><Ico n="map" size={20} /><span>Mapy</span></button>
        <button className={`railbtn ${pomoceOpen === "dodatki" ? "on" : ""}`} onClick={() => setPomoceOpen("dodatki")} title="Dodatki: modele 3D, tabele, kursy, paczki"><Ico n="grid" size={20} /><span>Dodatki</span></button>
        <span className="tabspacer" />
        <button className="railbtn" onClick={() => setSettingsOpen(true)} title="Ustawienia"><Ico n="gear" size={20} /><span>Ustawienia</span></button>
      </nav>
      <div className="ribbon">
        <div className="topbar">
          <form className="topsearch" role="search" onSubmit={(e) => {
            e.preventDefault();
            const q = topQ.trim();
            if (!q) return;
            if (searchRef.current?.isCollapsed()) searchRef.current.expand();
            runSearch(q);
          }}>
            <Ico n="search" size={15} />
            <input ref={topSearchRef} value={topQ} onChange={(e) => setTopQ(e.target.value)}
              placeholder="Szukaj w tekście (Ctrl K)" aria-label="Szukaj w tekście" />
          </form>
          {settings.slowoZycia
            ? <SlowoZycia db={dbRef.current} books={books} trId={(translations.find((t) => active.includes(t.id) && t.lang === "pl") ?? translations.find((t) => t.code === "BT"))?.id ?? null}
                onOpen={(b2, c2, v2) => { setBookId(b2); setChapter(c2); setVerse(v2); }} />
            : <span className="tabspacer" />}
          <button className={`topbtn ${analysisOpen ? "on" : ""}`} onClick={() => togglePanel(analysisRef)} aria-pressed={analysisOpen} title="Panel analizy słowa">Analiza</button>
          <button className={`topbtn ${showComm ? "on" : ""}`} onClick={() => setCommOpen((o) => !o)} aria-pressed={showComm}
            title={commOn.length === 0 ? "Najpierw włącz zestaw komentarzy w Słownikach" : "Komentarze"}>Komentarze</button>
          <span className="topsep" />
          <button className="topbtn" onClick={() => getVersion().then((v) => setNowosci({ wersja: v, wydania: CO_NOWEGO.slice(0, 3) })).catch(() => setNowosci({ wersja: "", wydania: CO_NOWEGO.slice(0, 3) }))}>Co nowego</button>
          <button className="topbtn" onClick={() => { setAboutDict(null); setAboutOpen(true); }}>O programie</button>
          <button
            className="themebtn"
            onClick={() => setSettings((st) => ({ ...st, theme: dark ? "light" : "dark" }))}
            title={dark ? "Przełącz na jasny motyw" : "Przełącz na ciemny motyw"}
            aria-label={dark ? "Przełącz na jasny motyw" : "Przełącz na ciemny motyw"}
          >
            {dark ? "☀" : "☾"}
          </button>
        </div>

        {ribbonOpen && ribbonTab === "home" && (
          <div className="belt belt-home">
            <div className="bgroup">
              <div className="bbody">
                <button
                  className={`bigbtn ${searchOpen ? "on" : ""}`}
                  onClick={() => { togglePanel(searchRef); }}
                  aria-pressed={searchOpen}
                >
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="6" /><path d="M16 16l4 4" /></svg>
                  <span className="biglabel">Wyszukiwanie</span>
                </button>
                <button
                  className={`bigbtn ${analysisOpen ? "on" : ""}`}
                  onClick={() => { togglePanel(analysisRef); }}
                  aria-pressed={analysisOpen}
                >
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M5 19V9M12 19V5M19 19v-7" /></svg>
                  <span className="biglabel">Analiza</span>
                </button>
                <button
                  className={`bigbtn ${showComm ? "on" : ""}`}
                  onClick={() => setCommOpen((o) => !o)}
                  aria-pressed={showComm}
                  title={commOn.length === 0 ? "Najpierw włącz zestaw komentarzy w zakładce Słowniki i komentarze" : ""}
                >
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 5h16v11H9l-5 4z" /><path d="M8 9h8M8 12h5" /></svg>
                  <span className="biglabel">Komentarze</span>
                </button>
              </div>
              <div className="bcaption">Panele</div>
            </div>
            <div className="bgroup">
              <div className="bbody">
                <button
                  className={`bigbtn ${synOpen ? "on" : ""}`}
                  onClick={() => toggleSyn(!synOpen)}
                  aria-pressed={synOpen}
                  title="Cztery ewangelie obok siebie, perykopa po perykopie (Mt | Mk | Łk | J)"
                >
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 5v14M9.5 5v14M14.5 5v14M20 5v14" /></svg>
                  <span className="biglabel">Synopsa</span>
                </button>
              </div>
              <div className="bcaption">Widok</div>
            </div>
          </div>
        )}

        {ribbonOpen && ribbonTab === "tr" && (
          <>
            <div className="belt belt-tr">
              <div className="bgroup">
                <div className="bgtitle"><Ico n="star" size={14} /> Popularne</div>
                <div className="poplist">
                  {popular.map((t) => {
                    const on = active.includes(t.id) && !apoMode;
                    return (
                      <button
                        key={t.id}
                        className={`popitem ${on ? "on" : ""}`}
                        onClick={() => toggleTranslation(t.id)}
                        aria-pressed={on}
                        title={t.name}
                      >
                        <span className="popcheck">{on ? <Ico n="check" size={13} /> : null}</span>
                        <span className="chipcode">{t.code}</span>
                        <span className="popname">{t.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="bgroup">
                <div className="bgtitle"><Ico n="check" size={14} /> Aktywne</div>
                <div className="bbody">
                  <button className="bigbtn" onClick={() => setPrzOpen(true)} title="Kolejność przekładów i zestawy">
                    <span className="biglabel">Kolejność i zestawy…</span>
                  </button>
                </div>
              </div>
              <div className="bgroup">
                <div className="bgtitle"><Ico n="globe" size={14} /> Języki</div>
                <div className="bbody langrow">
                  {langGroups.map(([lang, list]) => {
                    const on = list.filter((t) => active.includes(t.id)).length;
                    return (
                      <button
                        key={lang}
                        className={`bigbtn langbtn ${trLang === lang ? "on" : ""}`}
                        onClick={() => setTrLang((l) => (l === lang ? null : lang))}
                        aria-expanded={trLang === lang}
                        title={`Przekłady: ${LANG_NAMES[lang] ?? lang}`}
                      >
                        <span className="langico">{LANG_GLYPH[lang] ?? lang.slice(0, 1).toUpperCase()}</span>
                        <span className="biglabel">{LANG_NAMES[lang] ?? lang}</span>
                        <span className="langcount">{on > 0 ? `${on}/${list.length}` : list.length}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            {trLang && (() => {
              const entry = langGroups.find(([l]) => l === trLang);
              if (!entry) return null;
              const [lang, list] = entry;
              const ids = list.map((t) => t.id);
              const on = ids.filter((id) => active.includes(id)).length;
              return (
                <div className="belt subbelt">
                  <div className="rgroup">
                    <div className="rgtitle">
                      <strong>{LANG_NAMES[lang] ?? lang}</strong>
                      <span className="muted small">{on}/{ids.length}</span>
                      <button className="rgall" onClick={() => toggleGroup(ids)}>{on === ids.length ? "odznacz wszystkie" : "zaznacz wszystkie"}</button>
                      <button className="rgall" onClick={() => setTrLang(null)}>zamknij</button>
                    </div>
                    <div className="chips">
                      {list.map((t) => (
                        <button
                          key={t.id}
                          className={`chip ${active.includes(t.id) && !apoMode ? "on" : ""}`}
                          onClick={() => toggleTranslation(t.id)}
                          aria-pressed={active.includes(t.id)}
                          title={t.name}
                        >
                          <span className="chipcode">{t.code}</span>
                          <span className="chipname">{t.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })()}
          </>
        )}

        {multiOpen && (
          <MultiImport files={multiFiles}
            installedCodes={translations.map((t) => t.code)}
            install={async (path, cb) => {
              const db = dbRef.current;
              if (!db) throw new Error("Brak bazy danych");
              return installPackage(db, path, cb);
            }}
            onClose={() => setMultiOpen(false)}
            onDone={async () => { const db = dbRef.current; if (db) await loadCatalog(db); }}
          />
        )}

        {ribbonOpen && ribbonTab === "pkg" && (
          <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && setRibbonOpen(false)}>
            <div className="modal slowniki" role="dialog" aria-modal="true" aria-label="Paczki">
              <div className="modal-head"><strong>Paczki</strong><button className="btn" onClick={() => setRibbonOpen(false)} aria-label="Zamknij">✕</button></div>
              <div className="dlgbody">
            <div className="bgroup">
              <div className="bbody">
                <button className="bigbtn" onClick={installPackageFlow} disabled={pkgBusy}>
                  <Ico n="package" size={22} />
                  <span className="biglabel">Zainstaluj paczkę…</span>
                </button>
                <button className="bigbtn" onClick={startMulti} disabled={pkgBusy}>
                  <Ico n="package" size={22} />
                  <span className="biglabel">{"Zainstaluj wiele paczek\u2026"}</span>
                </button>
              </div>
              <div className="bcaption">plik .scrmod</div>
              {(pkgBusy || pkgMsg) && (
                <div className="pkgstatus">
                  {pkgBusy && <div className="pkgbar"><span style={{ width: `${Math.round(pkgFrac * 100)}%` }} /></div>}
                  <div className="small muted">{pkgMsg}</div>
                </div>
              )}
            </div>
            <div className="rgroup">
              <div className="rgtitle"><strong>Zainstalowane przekłady</strong><span className="muted small">{translations.length}</span>
                <button className="rgall" onClick={() => { setWielo((w) => !w); setZazn([]); setDelWielo(false); setDelId(null); }}>{wielo ? "Anuluj zaznaczanie" : "Zaznacz kilka"}</button>
                {wielo && <button className="rgall" onClick={() => setZazn(zazn.length === translations.length ? [] : translations.map((t) => t.id))}>{zazn.length === translations.length ? "Odznacz wszystkie" : "Zaznacz wszystkie"}</button>}
              </div>
              {wielo && (
                <div className="pkgmulti">
                  {delWielo ? (
                    <span className="pkgconfirm">Usunąć {zazn.length} {zazn.length === 1 ? "przekład" : "przekł."}? <button className="rgall" onClick={() => removePackagesFlow(zazn)}>tak</button> <button className="rgall" onClick={() => setDelWielo(false)}>nie</button></span>
                  ) : (
                    <button className="btn" disabled={zazn.length === 0 || pkgBusy} onClick={() => setDelWielo(true)}>Usuń zaznaczone ({zazn.length})</button>
                  )}
                </div>
              )}
              <div className="chips">
                {translations.map((t) => (
                  <span key={t.id} className="chip pkgchip" title={t.name}>
                    {wielo && <input type="checkbox" checked={zazn.includes(t.id)} aria-label={`Zaznacz ${t.code}`} onChange={() => setZazn((z) => (z.includes(t.id) ? z.filter((x) => x !== t.id) : [...z, t.id]))} />}
                    <span className="chipcode">{t.code}</span>
                    {wielo ? (
                      <span className="chipname">{t.name}</span>
                    ) : delId === t.id ? (
                      <span className="pkgconfirm">
                        usunąć?{" "}
                        <button className="rgall" onClick={() => removePackageFlow(t.id)}>tak</button>{" "}
                        <button className="rgall" onClick={() => setDelId(null)}>nie</button>
                      </span>
                    ) : (
                      <>
                        <span className="chipname">{t.name}</span>
                        <button className="pkgdel" onClick={() => setDelId(t.id)} aria-label={`Usuń ${t.code}`} title="Usuń przekład z programu">
                          <Ico n="trash" size={13} />
                        </button>
                      </>
                    )}
                  </span>
                ))}
              </div>
            </div>
            <div className="bgroup bgroup-right">
              <div className="bbody">
                <button className="bigbtn" onClick={() => setMakerOpen(true)} disabled={pkgBusy}>
                  <Ico n="package" size={22} />
                  <span className="biglabel">Stwórz paczkę…</span>
                </button>
              </div>
              <div className="bcaption">z pliku RTF</div>
            </div>
              </div>
            </div>
          </div>
        )}

        {ribbonOpen && ribbonTab === "dict" && (
          <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && setRibbonOpen(false)}>
            <div className="modal slowniki" role="dialog" aria-modal="true" aria-label="Słowniki i komentarze">
              <div className="modal-head"><strong>Słowniki i komentarze</strong><button className="btn" onClick={() => setRibbonOpen(false)} aria-label="Zamknij">✕</button></div>
              <div className="dlgbody">
            <div className="rgroup">
              <div className="rgtitle"><strong>Słowniki w analizie morfologicznej</strong></div>
              {dicts.length === 0 && (
                <p className="muted small">Brak słowników w bazie. Uruchom tools\build_dicts.py (instrukcja w opisie wersji).</p>
              )}
              <div className="dictlist">
                {dictsOrdered.map((d, di) => (
                  <label key={d.code} className="dictopt" title={`${d.license}${d.note ? "\n" + d.note : ""}`}>
                    <input type="checkbox" checked={dictOn.includes(d.code)} onChange={() => toggleDict(d.code)} />
                    <span>{d.name}</span>
                    <span className="dscope">{d.scope === "G" ? "grecki" : d.scope === "H" ? "hebrajski" : "grecki + hebrajski"}</span>
                    {d.restricted ? <span className="dwarn" title={d.note ?? ""}>⚠ użytek prywatny</span> : null}
                    <span className="dmove" onClick={(e) => e.preventDefault()}>
                      <button type="button" className="iconbtn" disabled={di === 0} onClick={() => moveDict(d.code, -1)} aria-label="Przesuń w górę" title="W górę (wyżej w Analizie słowa)">↑</button>
                      <button type="button" className="iconbtn" disabled={di === dictsOrdered.length - 1} onClick={() => moveDict(d.code, 1)} aria-label="Przesuń w dół" title="W dół">↓</button>
                    </span>
                  </label>
                ))}
              </div>
            </div>
            <div className="rgroup">
              <div className="rgtitle"><strong>Dodaj własny słownik lub komentarz</strong></div>
              <div className="dictadd">
                <button className="btn" onClick={addDictFlow} disabled={dictBusy}>Dodaj z pliku…</button>
                <span className="muted small">plik .scrdict (słownik) lub .scrcom (komentarz), np. o ograniczonej licencji, tylko dla siebie</span>
              </div>
              {dictMsg && <p className="small">{dictMsg}</p>}
            </div>
            <div className="rgroup">
              <div className="rgtitle"><strong>Komentarze biblijne</strong></div>
              {commSets.length === 0 && (
                <p className="muted small">Brak komentarzy w bazie. Uruchom tools\build_comments.py.</p>
              )}
              <div className="dictlist">
                {commSets.map((c) => (
                  <label key={c.code} className="dictopt" title={c.descr ?? ""}>
                    <input type="checkbox" checked={commOn.includes(c.code)} onChange={() => toggleComm(c.code)} />
                    <span>{c.name}{c.restricted ? " ⚠ użytek prywatny" : ""}</span>
                    {c.user ? <button type="button" className="dmove" title="Usuń ten komentarz z programu"
                      onClick={(e) => { e.preventDefault(); void usunKomentarz(c); }}>usuń</button> : null}
                  </label>
                ))}
              </div>
            </div>
              </div>
            </div>
          </div>
        )}

        {ribbonOpen && ribbonTab === "apo" && apoList.length > 0 && (
          <div className="belt belt-tr">
            <div className="rgroup">
              <div className="rgtitle"><strong>Apokryfy i pisma pozabiblijne</strong></div>
              <div className="chips">
                {apoList.map((t) => (
                  <button
                    key={t.id}
                    className={`chip ${apoId === t.id ? "on" : ""}`}
                    onClick={() => enterApo(t.id)}
                    aria-pressed={apoId === t.id}
                    title={t.name}
                  >
                    <span className="chipfull"><Ico n="scroll" size={14} /> {t.name}</span>
                  </button>
                ))}
                {apoMode && (
                  <button className="chip chipexit" onClick={exitApo}><Ico n="back" size={14} /> Wróć do tekstu biblijnego</button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
      <PanelGroup direction="vertical" autoSaveId="layout-vert" className="workspace-v">
      <Panel id="top" order={1} minSize={25}>
      <PanelGroup direction="horizontal" autoSaveId="layout-main" className="workspace">
        <Panel
          ref={searchRef}
          defaultSize={24}
          minSize={15}
          collapsible
          collapsedSize={0}
          onCollapse={() => setSearchOpen(false)}
          onExpand={() => setSearchOpen(true)}
        >
          <section className="panel p-search">
            <h2>Wyszukiwanie</h2>
            <div className="search-box">
              <div className="search-row">
                <select
                  className="btn grow"
                  value={searchTr ?? ""}
                  onChange={(e) => setSearchTr(Number(e.target.value))}
                  aria-label="Przekład do przeszukania"
                >
                  {translations.map((t) => (
                    <option key={t.id} value={t.id}>{t.code} – {t.name}</option>
                  ))}
                </select>
              </div>
              <div className="search-row">
                <button className={`btn ${szukTryb === "tekst" ? "on" : ""}`} onClick={() => setSzukTryb("tekst")}>Słowo</button>
                <button className={`btn ${szukTryb === "lemat" ? "on" : ""}`} onClick={() => setSzukTryb("lemat")} title="Strong, lemat i morfologia (OSHB, SBLGNT)">Strong / lemat / morfologia</button>
              </div>
              {szukTryb === "lemat" && (
                <div className="lemblok">
                  <input value={lemQ} placeholder="Strong (np. G3056, H430) lub lemat" aria-label="Strong lub lemat"
                    className={`txt-${searchTrObj?.lang ?? ""}`} dir={searchTrObj?.lang === "he" ? "rtl" : "ltr"}
                    onChange={(e) => setLemQ(/^[HhGg]?\d*[a-z]?$/.test(e.target.value) ? e.target.value : toScript(searchTrObj?.lang, e.target.value))}
                    onKeyDown={(e) => e.key === "Enter" && runSearchLemat()} />
                  <input value={morfQ} placeholder="Początek kodu morfologii (np. V-, HVq)" aria-label="Kod morfologii"
                    onChange={(e) => setMorfQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && runSearchLemat()} />
                  <button className="btn on" onClick={runSearchLemat} disabled={busy}>{busy ? "…" : "Szukaj"}</button>
                  <p className="muted small">Wystarczy jedno pole. Gdy wypełnisz oba, wyszukane zostaną słowa spełniające oba warunki naraz. Kody morfologii: SBLGNT (np. „V-” czasownik) i OSHB (np. „HVq” czasownik w Qal).</p>
                </div>
              )}
              <div className="search-row suggwrap" style={szukTryb === "lemat" ? { display: "none" } : undefined}>
                <input
                  className={`txt-${searchTrObj?.lang ?? ""}`}
                  value={query}
                  onChange={(e) => { setQuery(toScript(searchTrObj?.lang, e.target.value)); setSuggOpen(true); }}
                  onKeyDown={onSearchKey}
                  onFocus={() => setSuggOpen(true)}
                  onBlur={() => setTimeout(() => setSuggOpen(false), 150)}
                  placeholder="Wpisz słowo i naciśnij Enter"
                  aria-label="Szukane słowo"
                  autoComplete="off"
                  dir={searchTrObj?.lang === "he" ? "rtl" : "ltr"}
                />
                <button className="btn on" onClick={() => runSearch()} disabled={busy}>
                  {busy ? "…" : "Szukaj"}
                </button>
                {suggOpen && sugg.length > 0 && (
                  <div className="sugglist" role="listbox" dir={searchTrObj?.lang === "he" ? "rtl" : "ltr"}>
                    {sugg.map((w, i) => (
                      <button
                        key={w.word}
                        role="option"
                        aria-selected={i === suggIdx}
                        className={`suggitem txt-${searchTrObj?.lang ?? ""} ${i === suggIdx ? "on" : ""}`}
                        onMouseDown={(e) => { e.preventDefault(); pickSuggestion(w.shown); }}
                      >
                        <span>{w.shown}</span>
                        <span className="suggn">{w.n}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {(searchTrObj?.lang === "grc" || searchTrObj?.lang === "he") && (
                <details className="kbdhelp">
                  <summary>
                    Wpisuj literami łacińskimi – zamienią się na {searchTrObj.lang === "grc" ? "grecki" : "hebrajski"}
                  </summary>
                  <div className="kbdmap" dir="ltr">
                    {Object.entries(searchTrObj.lang === "grc" ? GREEK_MAP : HEBREW_MAP).map(([k, v]) => (
                      <span key={k}><b>{k}</b> → <span className={`txt-${searchTrObj.lang}`}>{v}</span></span>
                    ))}
                  </div>
                  <p className="muted small">Możesz też przełączyć klawiaturę Windows (Win + Spacja) na grecką lub hebrajską.
                    Akcenty i samogłoski nie są potrzebne. Hebrajskie litery końcowe (ך ם ן ף ץ) ustawiają się same.</p>
                </details>
              )}
              <label className="check">
                <input type="checkbox" checked={prefix} onChange={(e) => setPrefix(e.target.checked)} />
                Początek słowa (np. „Bo” znajdzie Bóg, Boga, Bogiem)
              </label>
              {hitTotal !== null && (
                <p className="muted small">
                  Trafienia: {hitTotal}
                  {hitTotal > MAX_HITS ? ` (pokazano pierwsze ${MAX_HITS})` : ""}
                </p>
              )}
            </div>
            {(() => {
              const bw = books.find((b) => b.id === bookId)?.bw ?? "";
              const per = synDane?.find((p) => perykZawiera(p, bw, chapter, verse));
              const inne = per ? per.r.filter((x) => x[0] !== bw) : [];
              if (!per || inne.length === 0) return null;
              return (
                <div className="paralele">
                  <div className="paralele-t">Paralele ewangeliczne: {per.t}</div>
                  {inne.map((x) => {
                    const b = books.find((y) => y.bw === x[0]);
                    if (!b) return null;
                    return (
                      <button key={`${x[0]}-${x[1]}-${x[2]}`} className="ntgo"
                        onClick={() => { setBookId(b.id); setChapter(x[1]); setVerse(x[2]); }}>
                        {b.short_pl} {perykFmt([x])}
                      </button>
                    );
                  })}
                </div>
              );
            })()}
            <div className="hits">
              {hits.map((h) => {
                const b = books.find((x) => x.id === h.book_id);
                const isSel = h.book_id === bookId && h.chapter === chapter && h.verse === verse;
                return (
                  <button
                    key={`${h.book_id}-${h.chapter}-${h.verse}`}
                    className={`hit ${isSel ? "on" : ""}`}
                    onClick={() => openHit(h)}
                  >
                    <strong>{b?.short_pl} {h.chapter}:{h.verse}</strong>
                    <div dir={searchTrObj?.lang === "he" ? "rtl" : "ltr"} className={`hit-text txt-${searchTrObj?.lang}`}>
                      {highlight(h.text, terms, hitPrefix)}
                    </div>
                    {h.slowa && <div className={`hit-slowa txt-${searchTrObj?.lang}`} dir={searchTrObj?.lang === "he" ? "rtl" : "ltr"}>{h.slowa}</div>}
                  </button>
                );
              })}
              {hitTotal === 0 && <p className="muted pad">Brak wyników.</p>}
            </div>
          </section>
        </Panel>

        <PanelResizeHandle className="handle" />

        <Panel defaultSize={50} minSize={30}>
          {synOpen ? (
            <div className="syn-wrap" style={{ "--zoom": settings.zoom } as React.CSSProperties}>
              <Synopsa
                db={dbRef.current}
                books={books}
                translations={bibleActive}
                primaryId={primary?.id ?? null}
                start={{ bw: book?.bw, ch: chapter, v: verse }}
                onOpenVerse={(bw, ch, v) => {
                  const b = books.find((x) => x.bw === bw);
                  if (!b) return;
                  setBookId(b.id); setChapter(ch); setVerse(v);
                  if (mode === "chapter") setMode("verse");
                  toggleSyn(false);
                }}
                onClose={() => toggleSyn(false)}
              />
            </div>
          ) : (
          <section className="panel" style={{ "--zoom": settings.zoom } as React.CSSProperties}>
            <h2 className="phead">
              {!apoMode && (
                <div className="pickwrap" ref={pickRef}>
                  <button
                    className={`iconbtn ${pickMenu ? "on" : ""}`}
                    onClick={() => setPickMenu((v) => !v)}
                    aria-expanded={pickMenu}
                    aria-haspopup="true"
                    aria-label="Wybierz przekład wiodący"
                    title={`Przekład wiodący: ${primary?.code ?? ""} (wyszukiwanie i widok całego rozdziału)`}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2z" />
                      <path d="M4 20a2 2 0 0 0 2 2h13v-4" />
                    </svg>
                    <span className="pickcode">{primary?.code}</span>
                    <span className="caret">▾</span>
                  </button>
                  {pickMenu && (
                    <div className="pickmenu" role="radiogroup" aria-label="Przekład w widoku rozdziału">
                      <div className="pickhead">Przekład wiodący</div>
                      {bibleActive.map((t) => (
                        <label className="pickitem" key={t.id} title={t.name}>
                          <input
                            type="radio"
                            name="chapter-translation"
                            checked={primary?.id === t.id}
                            onChange={() => {
                              setPrimaryId(t.id);
                              setPickMenu(false);
                            }}
                          />
                          <span className="trcode">{t.code}</span>
                          <span className="trname">{t.name}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              )}
              {!apoMode && (
                <span className="histbox" role="group" aria-label="Historia miejsc">
                  <button className="iconbtn" onClick={() => goHist(-1)} disabled={!canBack} aria-label="Wstecz" title="Wstecz (Alt+←)">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
                  </button>
                  <button className="iconbtn" onClick={() => goHist(1)} disabled={!canFwd} aria-label="Dalej" title="Dalej (Alt+→)">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                  </button>
                  <div className="pickwrap" ref={histMenuRef}>
                    <button
                      className={`iconbtn ${histMenu ? "on" : ""}`}
                      onClick={() => setHistMenu((v) => !v)}
                      aria-expanded={histMenu}
                      aria-haspopup="true"
                      aria-label="Ostatnio czytane"
                      title="Ostatnio czytane"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
                      <span className="caret">▾</span>
                    </button>
                    {histMenu && (
                      <div className="pickmenu histmenu" role="menu" aria-label="Ostatnio czytane">
                        <div className="pickhead">Ostatnio czytane</div>
                        {ostatnie.length === 0 ? (
                          <div className="pickitem muted">Brak historii</div>
                        ) : (
                          ostatnie.map((m) => (
                            <button key={`${m.bookId}-${m.chapter}`} className="pickitem histitem" role="menuitem" onClick={() => goMiejsce(m)}>
                              <span className="trcode">{books.find((b) => b.id === m.bookId)?.short_pl ?? m.bookId}</span>
                              <span className="trname">{m.chapter},{m.verse}</span>
                            </button>
                          ))
                        )}
                        {ostatnie.length > 0 && (
                          <button className="pickitem histitem histclear" onClick={() => { setOstatnie([]); zapiszOstatnie([]); setHistMenu(false); }}>Wyczyść listę</button>
                        )}
                      </div>
                    )}
                  </div>
                </span>
              )}
              <span className="navbox" role="group" aria-label="Nawigacja po tekście">
                <button className="iconbtn" onClick={prevChapter} aria-label="Poprzedni rozdział" title="Poprzedni rozdział">«</button>
                <button className="iconbtn" onClick={byVerse ? prevVerse : prevChapter} aria-label={byVerse ? "Poprzedni werset" : "Poprzedni rozdział"} title={byVerse ? "Poprzedni werset" : "Poprzedni rozdział"}>‹</button>
                {singleWork ? (
                  <span className="navname" title="Przekład zawiera jedno dzieło">{book?.name_pl}</span>
                ) : (
                  <span className="navpick3" role="group" aria-label="Wybór miejsca">
                    <button className="navpick" onClick={() => setWyborOpen("book")} title="Wybierz księgę"><b>{book?.short_pl}</b></button>
                    <button className="navpick" onClick={() => setWyborOpen("chapter")} title="Wybierz rozdział">{chapter}</button>
                    <span className="navcolon">:</span>
                    <button className="navpick" onClick={() => setWyborOpen("verse")} title="Wybierz werset">{verse}</button>
                  </span>
                )}
                {singleWork && (
                  <>
                <select
                  className="navsel"
                  value={chapter}
                  onChange={(e) => { setChapter(Number(e.target.value)); setVerse(1); }}
                  aria-label="Rozdział"
                  title="Rozdział"
                >
                  {range(chapterCount).map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
                <span className="navcolon">:</span>
                <select
                  className="navsel"
                  value={verse}
                  onChange={(e) => setVerse(Number(e.target.value))}
                  aria-label="Werset"
                  title="Werset"
                  disabled={(mode === "chapter" || mode === "continuous") && !apoMode}
                >
                  {range(verseCount).map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
                  </>
                )}
                <button className="iconbtn" onClick={byVerse ? nextVerse : nextChapter} aria-label={byVerse ? "Następny werset" : "Następny rozdział"} title={byVerse ? "Następny werset" : "Następny rozdział"}>›</button>
                <button className="iconbtn" onClick={nextChapter} aria-label="Następny rozdział" title="Następny rozdział">»</button>
              </span>
              {!apoMode && (
                <span className="modebox layoutbox" role="group" aria-label="Układ tekstu">
                  {([
                    ["parallel", "Pod sobą: werset pod wersetem we wszystkich przekładach", "Pod sobą",
                      <svg key="p" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="4" y="4" width="16" height="7" rx="1.5" /><rect x="4" y="13" width="16" height="7" rx="1.5" /></svg>],
                    ["columns", "Kolumny: 2–3 przekłady obok siebie (do porównania)", "Kolumny",
                      <svg key="k" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="4" width="5" height="16" rx="1" /><rect x="9.5" y="4" width="5" height="16" rx="1" /><rect x="16" y="4" width="5" height="16" rx="1" /></svg>],
                    ["continuous", "Tekst ciągły (przewijanie przez kolejne rozdziały)", "Ciągły",
                      <svg key="t" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M5 4h14M5 8h14M5 12h14M5 16h14M5 20h9" /></svg>],
                    ["chapter", "Cały rozdział jednym przekładem", "Rozdział",
                      <svg key="c" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M5 5h14M5 9h14M5 13h14M5 17h9" /></svg>],
                    ["verse", "Pojedynczy werset", "Werset",
                      <svg key="v" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M5 12h14" /></svg>],
                  ] as [Mode, string, string, ReactElement][]).map(([m, label, short, icon]) => (
                    <button
                      key={m}
                      className={`modeseg ${mode === m ? "on" : ""}`}
                      onClick={() => setMode(m)}
                      title={label}
                      aria-label={label}
                      aria-pressed={mode === m}
                    >
                      {icon}<span>{short}</span>
                    </button>
                  ))}
                </span>
              )}
              {!apoMode && mode === "columns" && (
                <span className="colpick" role="group" aria-label="Przekłady w kolumnach">
                  <span className="modebox">
                    {[2, 3].map((n) => (
                      <button key={n} className={`modeseg ${colN === n ? "on" : ""}`} aria-pressed={colN === n} onClick={() => setColN(n)} title={`${n} kolumny`}><span>{n} kol.</span></button>
                    ))}
                  </span>
                  {colsSel.map((t, i) => (
                    <select key={i} className="navsel colsel" value={t.code} onChange={(e) => setColTr(i, e.target.value)} aria-label={`Przekład w kolumnie ${i + 1}`} title={`Kolumna ${i + 1}: ${t.name}`}>
                      {shownTr.map((x) => <option key={x.id} value={x.code}>{x.code}</option>)}
                    </select>
                  ))}
                </span>
              )}
              {!apoMode && <span className="phead-br" aria-hidden="true" />}
              {!apoMode && (
                <span className="togbox" role="group" aria-label="Dodatkowe informacje pod słowami">
                  {([
                    ["showStrong", "Strong", "Numery Stronga pod słowami greckimi i hebrajskimi"],
                    ["showMorph", "Morfologia", "Kody morfologiczne pod słowami greckimi i hebrajskimi"],
                    ["interlinear", "Interlinear", "Widok interlinearny: pod słowem greckim lub hebrajskim polskie znaczenie i skrócony kod gramatyczny (pełny opis po najechaniu)"],
                  ] as const).map(([k, label, tip]) => (
                    <button key={k} type="button" role="switch" aria-checked={!!settings[k]} className={`tog ${settings[k] ? "on" : ""}`}
                      onClick={() => setSettings((st) => ({ ...st, [k]: !st[k] }))} title={tip}>
                      <span className="tog-sw" aria-hidden="true" /><span className="tog-l">{label}</span>
                    </button>
                  ))}
                </span>
              )}
              {apoMode && (
                <button
                  className={`iconbtn notesbtn ${showNotes ? "on" : ""}`}
                  onClick={() => setShowNotes((v) => !v)}
                  aria-pressed={showNotes}
                  title="Pokaż lub ukryj przypisy"
                >
                  Przypisy
                </button>
              )}
              <span className="zoombox" role="group" aria-label="Rozmiar czcionki tekstu">
                <button className="iconbtn" onClick={() => changeZoom(-0.1)} disabled={settings.zoom <= ZOOM_MIN}
                  title="Zmniejsz czcionkę" aria-label="Zmniejsz czcionkę">−</button>
                <span className="zoomval" title="Kliknij, aby przywrócić 100%" onClick={() => setSettings((st) => ({ ...st, zoom: 1 }))}>
                  {Math.round(settings.zoom * 100)}%
                </span>
                <button className="iconbtn" onClick={() => changeZoom(0.1)} disabled={settings.zoom >= ZOOM_MAX}
                  title="Zwiększ czcionkę" aria-label="Zwiększ czcionkę">+</button>
              </span>
            </h2>
            <div className="panel-body paper-bg" ref={bodyRef} onDoubleClick={onTextDblClick}>
              {error && <p className="error">{error}</p>}

              {apoMode && primary && (
                <div className="apowork">
                  {[...new Set(rows.map((r) => r.chapter))].map((ch) => {
                    const chRows = rows.filter((r) => r.chapter === ch && r.translation_id === primary.id);
                    const heads = apoNotes.filter((n) => n.kind === "heading" && n.chapter === ch);
                    const fns = apoNotes.filter((n) => n.kind === "fn" && n.chapter === ch);
                    return (
                      <section key={ch} id={`ch-${ch}`} className="aposec">
                        <h3 className="apoch">Rozdział {ch}</h3>
                        <p data-tr={primary.id} className={`chapter txt-${primary.lang}`}>
                          {chRows.map((r) => (
                            <span key={r.verse} id={`av-${ch}-${r.verse}`}>
                              {heads
                                .filter((h) => h.verse === r.verse)
                                .map((h, i) => (
                                  <span key={i} className="apohead">{h.text}</span>
                                ))}
                              <sup className="vnum">{r.verse}</sup>
                              {r.text}{" "}
                            </span>
                          ))}
                        </p>
                        {showNotes && fns.length > 0 && (
                          <ol className="apofn">
                            {fns.map((f) => (
                              <li key={f.n} value={f.n}>
                                <span className="fnv">{ch},{f.verse}</span> {f.text}
                              </li>
                            ))}
                          </ol>
                        )}
                      </section>
                    );
                  })}
                </div>
              )}

              {!apoMode && mode === "verse" && (
                <div className={`vblock ${hlClass(chapter, verse)}`}>
                  {naglowekW(chapter, verse)}
                  {shownTr.map((t) => (
                    <div className="line" key={t.id}>
                      <span className="tag">{t.code}</span>
                      {renderVerse(t, verse) ?? <span className="muted">— brak wersetu w tym przekładzie</span>}
                    </div>
                  ))}
                </div>
              )}

              {!apoMode && mode === "chapter" && primary && (
                <>
                  <p className="muted small">Przekład: {primary.name}</p>
                  <p dir={primary.lang === "he" ? "rtl" : "ltr"} data-tr={primary.id} className={`chapter txt-${primary.lang}`}>
                    {rows
                      .filter((r) => r.translation_id === primary.id)
                      .map((r) => (
                        <span key={r.verse} className={hlClass(chapter, r.verse)}>
                          {numerW(chapter, r.verse)}
                          {renderVerse(primary, r.verse)}{" "}
                        </span>
                      ))}
                  </p>
                </>
              )}

              {continuous && primary && (
                <div className="contwork">
                  <p className="muted small">Przekład: {primary.name}</p>
                  {range(Math.min(contUpto, chapterCount)).map((ch) => {
                    const chRows = contRows.get(ch);
                    if (!chRows) return null;
                    return (
                      <section key={ch} id={`cc-${ch}`} data-ch={ch} className="aposec contsec">
                        <h3 className="apoch">{book?.name_pl} {ch}</h3>
                        <p dir={primary.lang === "he" ? "rtl" : "ltr"} data-tr={primary.id} className={`chapter txt-${primary.lang}`}>
                          {chRows.map((r) => (
                            <span key={r.verse} id={`cv-${ch}-${r.verse}`} className={hlClass(ch, r.verse)}>
                              {numerW(ch, r.verse)}
                              {renderVerse(primary, r.verse, ch)}{" "}
                            </span>
                          ))}
                        </p>
                      </section>
                    );
                  })}
                  <div ref={sentinelRef} className="contend">
                    {contUpto >= chapterCount && shownBooks.findIndex((b) => b.id === bookId) < shownBooks.length - 1 && (
                      <button className="btn" onClick={nextChapter}>Następna księga →</button>
                    )}
                  </div>
                </div>
              )}

              {!apoMode && mode === "columns" && (() => {
                const cols = colsSel;
                const gt = { "--n": cols.length } as React.CSSProperties;
                return (
                  <div className="colsview">
                    {cols.length < 2 && <p className="muted small">Włącz co najmniej dwa przekłady, aby porównać je w kolumnach.</p>}
                    <div className="colgrid colhead" style={gt}>
                      {cols.map((t) => <div key={t.id} title={t.name}><b>{t.code}</b> <span className="muted">{t.name}</span></div>)}
                    </div>
                    {verseNumbers.map((n) => (
                      <div className={`vblock ${n === verse ? "sel" : ""} ${hlClass(chapter, n)}`} id={`v-${n}`} key={n}>
                        {naglowekW(chapter, n)}
                        <div className="colgrid" style={gt}>
                          {cols.map((t) => (
                            <div className="colcell" key={t.id}>{renderVerse(t, n) ?? <span className="muted">—</span>}</div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}

              {!apoMode && mode === "parallel" &&
                verseNumbers.map((n) => (
                  <div className={`vblock ${n === verse ? "sel" : ""} ${hlClass(chapter, n)}`} id={`v-${n}`} key={n}>
                    {naglowekW(chapter, n)}
                    {shownTr.map((t) => (
                      <div className="line" key={t.id}>
                        <span className="tag">{t.code}</span>
                        {renderVerse(t, n) ?? <span className="muted">—</span>}
                      </div>
                    ))}
                  </div>
                ))}
            </div>
          </section>
          )}
        </Panel>

        <PanelResizeHandle className="handle" />

        <Panel
          ref={analysisRef}
          defaultSize={26}
          minSize={15}
          collapsible
          collapsedSize={0}
          onCollapse={() => setAnalysisOpen(false)}
          onExpand={() => setAnalysisOpen(true)}
        >
          <section className="panel p-an">
            <h2>Analiza słowa</h2>
            <div className="panel-body">
              {vnote && (
                <EdytorNotatki key={`${curBw}-${vnote.ch}-${vnote.v}`} etykieta={`${book?.short_pl} ${vnote.ch},${vnote.v}`}
                  w={wpisW(vnote.ch, vnote.v)} onSave={(t) => zmienW(vnote.ch, vnote.v, { note: t.trim() ? t : "" })} onClose={() => setVnote(null)} />
              )}
              {!sel && (
                <p className="muted">
                  Kliknij słowo hebrajskie lub greckie (przekłady OSHB i SBLGNT), a pojawi się tu jego analiza.
                </p>
              )}
              {sel && (
                <>
                  <div
                    dir={sel.tr.lang === "he" ? "rtl" : "ltr"}
                    className={`big-word txt-${sel.tr.lang}`}
                  >
                    {lemmaOf(sel.tr, sel.tok, selLex) ?? sel.tok.text}
                  </div>
                  {selLex?.translit && <div className="translit">{selLex.translit}</div>}
                  <p className="muted small">
                    {sel.tr.code} · {selBook?.short_pl} {sel.tok.chapter}:{sel.tok.verse} · słowo {sel.tok.pos}
                  </p>
                  <table className="an">
                    <tbody>
                      <tr>
                        <th>Forma w tekście</th>
                        <td dir={sel.tr.lang === "he" ? "rtl" : "ltr"} className={`txt-${sel.tr.lang}`}>
                          {sel.tok.text}
                        </td>
                      </tr>
                      {sel.tok.strong && (
                        <tr><th>Strong</th><td>{sel.tok.strong}</td></tr>
                      )}
                      {selLex?.gloss_en && (
                        <tr><th>Znaczenie (ang.)</th><td>{selLex.gloss_en}</td></tr>
                      )}
                      {selInfo?.rows.map(([k, v], i) => (
                        <tr key={i}><th>{k}</th><td>{v}</td></tr>
                      ))}
                      <tr><th>Kod</th><td className="code">{sel.tok.morph}</td></tr>
                    </tbody>
                  </table>
                  {dictsOrdered
                    .filter((d) => dictOn.includes(d.code) && d.scope.includes(selScript))
                    .map((d) => (
                      <section key={d.code} className="lexfull dictsec">
                        <h3>{d.name}{d.restricted ? <span className="dwarn"> ⚠</span> : null}</h3>
                        {dictEntries[d.code] ? (
                          <div className="lexbody" onClick={onLexClick} dangerouslySetInnerHTML={{ __html: sanitizeHtml(dictEntries[d.code]) }} />
                        ) : (
                          <p className="muted small">brak hasła</p>
                        )}
                      </section>
                    ))}
                  {dicts.length === 0 && selLex?.definition && (
                    <details className="def">
                      <summary>Hasło Stronga (ang.)</summary>
                      <p>{selLex.definition}</p>
                    </details>
                  )}
                  {dicts.length > 0 && !dicts.some((d) => dictOn.includes(d.code) && d.scope.includes(selScript)) && (
                    <p className="muted small">Włącz słowniki w zakładce „Słowniki i komentarze”.</p>
                  )}
                </>
              )}
            </div>
          </section>
        </Panel>
      </PanelGroup>
      </Panel>
      {showComm && (
        <>
          <PanelResizeHandle className="handle-h" />
          <Panel id="comm" order={2} defaultSize={30} minSize={10}>
            <section className="panel p-comm">
              <h2>
                Komentarze – {books.find((b) => b.id === bookId)?.short_pl} {chapter}:{verse}
                <span className="commtools">
                  {commAuthors.length > 1 && (
                    <select value={commAuthor} onChange={(e) => setCommAuthor(e.target.value)} aria-label="Autor komentarza">
                      <option value="">wszyscy autorzy ({comments.length})</option>
                      {commAuthors.map((a) => <option key={a} value={a}>{a}</option>)}
                    </select>
                  )}
                  {Object.keys(commPl).length > 0 && (
                    <label className="commpl-toggle" title="Pokaż polskie tłumaczenie obok oryginału">
                      <input type="checkbox" checked={pokazPl} onChange={(e) => { setPokazPl(e.target.checked); try { localStorage.setItem("biblia.komentarzePl", e.target.checked ? "1" : "0"); } catch { /* */ } }} /> PL
                    </label>
                  )}
                  <button className="mini" onClick={() => setCommOpen(false)} title="Ukryj panel komentarzy">✕</button>
                </span>
              </h2>
              <div className="panel-body commbody">
                {comments.length === 0 && (
                  <p className="muted">Brak komentarzy do tego wersetu w wybranych zestawach.</p>
                )}
                {commShown.map((c) => (
                  <article key={c.id} className="comm">
                    <header>
                      <strong>{c.author}</strong>
                      {c.work ? <span className="commwork"> – {c.work}</span> : null}
                      {c.k1 !== c.k2 ? (
                        <span className="commrange"> ({Math.floor(c.k1 / 1000)}:{c.k1 % 1000}–{Math.floor(c.k2 / 1000) === Math.floor(c.k1 / 1000) ? "" : Math.floor(c.k2 / 1000) + ":"}{c.k2 % 1000})</span>
                      ) : null}
                    </header>
                    {pokazPl && commPl[c.id] ? (
                      <div className="comm-dwa">
                        <div className="comm-en" lang="en">
                          {c.text.split(/\n\s*\n/).map((para, i) => <p key={i}>{para.replace(/\s*\n\s*/g, " ")}</p>)}
                        </div>
                        <div className="comm-pl" lang="pl">
                          <div className="comm-maszyn">tłumaczenie maszynowe</div>
                          {commPl[c.id].split(/\n\s*\n/).map((para, i) => <p key={i}>{para.replace(/\s*\n\s*/g, " ")}</p>)}
                        </div>
                      </div>
                    ) : (
                      c.text.split(/\n\s*\n/).map((para, i) => <p key={i}>{para.replace(/\s*\n\s*/g, " ")}</p>)
                    )}
                  </article>
                ))}
              </div>
            </section>
          </Panel>
        </>
      )}
      </PanelGroup>

      <div className="statusbar" role="toolbar" aria-label="Uruchomione przekłady">
        {activeTr.map((t) => (
          <button
            key={t.id}
            className={`sbtn ${primary?.id === t.id ? "on" : ""}`}
            onClick={() => setPrimaryId(t.id)}
            title={`${t.name} – pokaż ten przekład`}
            aria-pressed={primary?.id === t.id}
          >
            {t.code}
          </button>
        ))}
        <button className="sbtn sbmanage" onClick={() => setPrzOpen(true)} title="Kolejność przekładów i zestawy">⚙ Kolejność i zestawy</button>
      </div>

      {tip && (
        <div className="tip" style={{ left: tipLeft, top: tip.y }}>
          <div className={`tip-head tip-${tip.tr.lang}`}>
            {lemmaOf(tip.tr, tip.tok, tipLex) ?? tip.tok.text}
            {tipLex?.translit ? <span className="tip-tr"> · {tipLex.translit}</span> : null}
          </div>
          {tipLex?.gloss_en && <div className="tip-gloss">{tipLex.gloss_en}</div>}
          {tipInfo && <div className="tip-morph">{tipInfo.short}</div>}
        </div>
      )}
      {!splashDone && (
        <Splash fading={splashFade} onSkip={() => (ready || error) && setSplashFade(true)} />
      )}
      {makerOpen && dbRef.current && (
        <PackageMaker db={dbRef.current} onClose={() => setMakerOpen(false)} onInstalled={packageMade} />
      )}
      {aboutOpen && dbRef.current && (
        <AboutDialog
          db={dbRef.current}
          focusDict={aboutDict}
          onClose={() => { setAboutOpen(false); setAboutDict(null); }}
          onDictsChanged={reloadDicts}
        />
      )}
      {nowosci && <CoNowego wersja={nowosci.wersja} wydania={nowosci.wydania} onClose={() => setNowosci(null)} />}
      {pomoceOpen && (
        <Pomoce onClose={() => setPomoceOpen(null)}
          grupy={pomoceOpen === "mapy" ? ["Mapy"] : ["Modele 3D", "Tabele", "Kursy"]}
          tytul={pomoceOpen === "mapy" ? "Mapy" : "Dodatki"}
          paczki={pomoceOpen === "dodatki" ? {
            install: () => { setRibbonTab("pkg"); setRibbonOpen(true); installPackageFlow(); },
            multi: () => { setRibbonTab("pkg"); setRibbonOpen(true); startMulti(); },
            manage: () => { setRibbonTab("pkg"); setRibbonOpen(true); },
            maker: () => setMakerOpen(true),
          } : undefined} />
      )}
      {bibOpen && (
        <Biblioteka list={apoList} currentId={apoId} langNames={LANG_NAMES}
          onOpen={(id) => enterApo(id)} onExit={exitApo} onClose={() => setBibOpen(false)} />
      )}
      {vmenu && (
        <MenuWersetu x={vmenu.x} y={vmenu.y} etykieta={`${book?.short_pl} ${vmenu.ch},${vmenu.v}`} w={wpisW(vmenu.ch, vmenu.v)}
          onColor={(c: Kolor | "") => zmienW(vmenu.ch, vmenu.v, { color: c })}
          onBookmark={() => zmienW(vmenu.ch, vmenu.v, { bookmark: !wpisW(vmenu.ch, vmenu.v)?.bookmark })}
          onNote={() => { setVnote({ ch: vmenu.ch, v: vmenu.v }); setVmenu(null); if (!analysisOpen) analysisRef.current?.expand(); }}
          onClose={() => setVmenu(null)} />
      )}
      {przyp.length > 0 && (
        <div className="plan-toast" role="status">
          <button className="mini" aria-label="Zamknij przypomnienie" onClick={() => setPrzyp([])}>✕</button>
          <b>Dziś w planach czytania</b>
          {przyp.map((x, i) => (
            <div key={i}>{x.plan}, dzień {x.dzien}:{" "}
              <button className="ntgo" onClick={() => { setBookId(x.ref[0].bookId); setChapter(x.ref[0].chapter); setVerse(1); setPrzyp([]); }}>
                {books.find((b) => b.id === x.ref[0].bookId)?.short_pl} {x.ref[0].chapter}{x.ref.length > 1 ? `–${x.ref[x.ref.length - 1].chapter}` : ""}
              </button>
            </div>
          ))}
        </div>
      )}
      {planyOpen && (
        <PlanyOkno books={books} rozdzialy={rozdzialy} onClose={() => setPlanyOpen(false)}
          onGo={(r) => { setBookId(r.bookId); setChapter(r.chapter); setVerse(1); }} />
      )}
      {statOpen && (
        <StatystykiOkno books={books} translations={translations} startTr={primary?.id ?? null}
          zapytaj={async <T,>(sql: string, args?: unknown[]) => (await dbRef.current?.select<T[]>(sql, args)) ?? []}
          onClose={() => setStatOpen(false)} onGo={(b, c, v) => { setBookId(b); setChapter(c); setVerse(v); }} />
      )}
      {odnOpen && (
        <OdnosnikiOkno books={books} biezace={{ bookId, chapter, verse }} teksty={tekstyWersetow} onClose={() => setOdnOpen(false)}
          onGo={(b, c, v) => { setBookId(b); setChapter(c); setVerse(v); }} />
      )}
      {teczkiOpen && (
        <TeczkiOkno books={books} biezace={{ bookId, chapter, verse }} tekst={tekstMiejsca} onClose={() => setTeczkiOpen(false)}
          onGo={(m) => { setBookId(m.bookId); setChapter(m.chapter); setVerse(m.v1); }} />
      )}
      {notOpen && (
        <NotatkiDialog wpisy={notList} books={books} msg={notMsg} onClose={() => setNotOpen(false)}
          onGo={(w) => {
            const b = books.find((x) => x.bw === w.bw);
            if (b) { setBookId(b.id); setChapter(w.chapter); setVerse(w.verse); }
            setNotOpen(false);
          }}
          onDelete={async (w) => {
            try { await zapiszNotatke(await otworzNotatki(dbPathRef.current), { ...w, color: "", bookmark: false, note: "" }); setNotVer((n) => n + 1); await odswiezListeNotatek(); }
            catch (e) { setNotMsg("Nie udało się usunąć: " + String(e)); }
          }}
          onExport={async () => {
            try { const pth = await eksportujNotatki(await otworzNotatki(dbPathRef.current)); if (pth) setNotMsg("Zapisano: " + pth); }
            catch (e) { setNotMsg("Błąd eksportu: " + String(e)); }
          }}
          onImport={async () => {
            try {
              const n = await importujNotatki(await otworzNotatki(dbPathRef.current));
              if (n != null) { setNotMsg(`Wczytano wpisów: ${n}.`); setNotVer((x) => x + 1); await odswiezListeNotatek(); }
            } catch (e) { setNotMsg(String(e instanceof Error ? e.message : e)); }
          }} />
      )}
      {wyborOpen && (
        <WyborMiejsca start={wyborOpen} db={dbRef.current} books={shownBooks} bookId={bookId} chapter={chapter} verse={verse} psaId={psaId}
          onClose={() => setWyborOpen(null)}
          onPick={(b2, c2, v2) => { setBookId(b2); setChapter(c2); setVerse(v2); setWyborOpen(null); }} />
      )}
      {przOpen && (
        <PrzekladyMenedzer translations={translations.filter((t) => !apoTrIds.includes(t.id))} privIds={privIds}
          active={active.filter((id) => !apoTrIds.includes(id))} langNames={LANG_NAMES}
          onClose={() => setPrzOpen(false)}
          onPaczka={() => { setPrzOpen(false); setRibbonTab("pkg"); setRibbonOpen(true); installPackageFlow(); }}
          onMaker={() => { setPrzOpen(false); setMakerOpen(true); }}
          wlasne={nazwyWl} onRename={zmienNazwe}
          onChange={(ids) => { if (apoId != null) exitApo(); ids.filter((id) => !active.includes(id)).forEach(bumpUsage); setActive(ids.length ? ids : active); }} />
      )}
      {onomOpen && (
        <Onomastykon
          poczatkowe={onomOpen.imie}
          onClose={() => setOnomOpen(null)}
          onOpenRef={(bw, ch, v) => {
            const b = books.find((x) => x.bw === bw);
            if (!b) return;
            if (apoId != null) setApoId(null);
            setBookId(b.id); setChapter(ch); setVerse(v);
            if (mode === "chapter") setMode("verse");
            setOnomOpen(null);
          }}
        />
      )}
      {mapaMiejsca && miejscaRef.current && (
        <Miejsca
          slowo={mapaMiejsca.slowo}
          miejsce={mapaMiejsca.w.miejsce}
          alternatywy={mapaMiejsca.w.alternatywy}
          podklad={miejscaRef.current.podklad}
          wszystkie={miejscaRef.current.lista}
          nazwy={miejscaRef.current.nazwy}
          onClose={() => setMapaMiejsca(null)}
          onOpenRef={(bw, ch, v) => {
            const b = books.find((x) => x.bw === bw);
            if (!b) return;
            setBookId(b.id); setChapter(ch); setVerse(v);
            if (mode === "chapter") setMode("verse");
            setMapaMiejsca(null);
          }}
        />
      )}
      {settingsOpen && (
        <SettingsDialog settings={settings} onChange={setSettings} onClose={() => setSettingsOpen(false)} cssFont={cssFont} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppInner />
    </ErrorBoundary>
  );
}
