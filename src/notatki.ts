// Notatki, zakładki i podkreślenia wersetów. Zapisane w OSOBNYM pliku notatki.db obok bazy programu,
// żeby aktualizacja z nową bazą podstawową ich nie zgubiła i żeby nigdy nie trafiły do instalatora ani paczek.
import Database from "@tauri-apps/plugin-sql";
import { invoke } from "@tauri-apps/api/core";

export type Kolor = "y" | "g" | "b" | "p";
export const KOLORY: { id: Kolor; nazwa: string; tlo: string }[] = [
  { id: "y", nazwa: "Żółty", tlo: "#FBE5A0" },
  { id: "g", nazwa: "Zielony", tlo: "#CDE9C6" },
  { id: "b", nazwa: "Niebieski", tlo: "#CFE0F7" },
  { id: "p", nazwa: "Różowy", tlo: "#F6D3DE" },
];

/** Jeden wpis dotyczy jednego wersetu (księga w kodzie BibleWorks, żeby nie zależeć od numerów w bazie). */
export type Wpis = { bw: string; chapter: number; verse: number; color: Kolor | ""; bookmark: boolean; note: string; updated: string };

type Row = { bw: string; chapter: number; verse: number; color: string; bookmark: number; note: string; updated: string };

let polaczenie: Promise<Database> | null = null;

/** Otwiera (i w razie potrzeby tworzy) plik notatki.db w tym samym folderze co baza programu. */
export function otworz(dbPath: string): Promise<Database> {
  if (!polaczenie) {
    const dir = dbPath.replace(/\\/g, "/").replace(/[^/]*$/, "");
    polaczenie = (async () => {
      const db = await Database.load("sqlite:" + dir + "notatki.db");
      await db.execute(
        "CREATE TABLE IF NOT EXISTS notatki(bw TEXT NOT NULL, chapter INTEGER NOT NULL, verse INTEGER NOT NULL, " +
          "color TEXT NOT NULL DEFAULT '', bookmark INTEGER NOT NULL DEFAULT 0, note TEXT NOT NULL DEFAULT '', " +
          "updated TEXT NOT NULL DEFAULT '', PRIMARY KEY(bw, chapter, verse)) WITHOUT ROWID"
      );
      return db;
    })();
    polaczenie.catch(() => { polaczenie = null; });
  }
  return polaczenie;
}

const zWiersza = (r: Row): Wpis => ({
  bw: r.bw, chapter: r.chapter, verse: r.verse,
  color: (["y", "g", "b", "p"].includes(r.color) ? r.color : "") as Kolor | "",
  bookmark: !!r.bookmark, note: r.note ?? "", updated: r.updated ?? "",
});

export const pusty = (w: Pick<Wpis, "color" | "bookmark" | "note">) => !w.color && !w.bookmark && !w.note.trim();
export const klucz = (chapter: number, verse: number) => `${chapter}:${verse}`;

export async function wpisyKsiegi(db: Database, bw: string): Promise<Wpis[]> {
  const r = await db.select<Row[]>("SELECT * FROM notatki WHERE bw = $1", [bw]);
  return r.map(zWiersza);
}

export async function wszystkie(db: Database): Promise<Wpis[]> {
  const r = await db.select<Row[]>("SELECT * FROM notatki");
  return r.map(zWiersza);
}

/** Zapisuje wpis; wpis bez koloru, zakładki i treści jest usuwany. */
export async function zapisz(db: Database, w: Wpis): Promise<void> {
  if (pusty(w)) {
    await db.execute("DELETE FROM notatki WHERE bw = $1 AND chapter = $2 AND verse = $3", [w.bw, w.chapter, w.verse]);
    return;
  }
  await db.execute(
    "INSERT INTO notatki(bw, chapter, verse, color, bookmark, note, updated) VALUES($1,$2,$3,$4,$5,$6,$7) " +
      "ON CONFLICT(bw, chapter, verse) DO UPDATE SET color = excluded.color, bookmark = excluded.bookmark, " +
      "note = excluded.note, updated = excluded.updated",
    [w.bw, w.chapter, w.verse, w.color, w.bookmark ? 1 : 0, w.note, w.updated]
  );
}

const hex = (s: string) => Array.from(new TextEncoder().encode(s)).map((b) => b.toString(16).padStart(2, "0")).join("");

/** Zapisuje wszystkie notatki do pliku JSON wskazanego przez użytkownika. Zwraca ścieżkę albo null. */
export async function eksportuj(db: Database): Promise<string | null> {
  const path = await invoke<string | null>("pick_save_notatki", { name: "notatki-scriptorium.json" });
  if (!path) return null;
  const wpisy = await wszystkie(db);
  const json = JSON.stringify({ format: "scriptorium-notatki", wersja: 1, wpisy }, null, 1);
  await invoke("write_file", new TextEncoder().encode(json), { headers: { path: hex(path) } });
  return path;
}

/** Wczytuje notatki z pliku JSON. Przy konflikcie wygrywa nowszy wpis. Zwraca liczbę wczytanych wpisów albo null (anulowano). */
export async function importuj(db: Database): Promise<number | null> {
  const path = await invoke<string | null>("pick_notatki");
  if (!path) return null;
  const bytes = new Uint8Array(await invoke<ArrayBuffer>("read_bytes", { path }));
  let dane: { format?: string; wpisy?: Wpis[] };
  try { dane = JSON.parse(new TextDecoder().decode(bytes)); } catch { throw new Error("To nie jest plik z notatkami Scriptorium."); }
  if (dane.format !== "scriptorium-notatki" || !Array.isArray(dane.wpisy)) throw new Error("To nie jest plik z notatkami Scriptorium.");
  const obecne = new Map((await wszystkie(db)).map((w) => [`${w.bw}|${w.chapter}|${w.verse}`, w]));
  let n = 0;
  for (const raw of dane.wpisy) {
    if (typeof raw?.bw !== "string" || !Number.isFinite(raw.chapter) || !Number.isFinite(raw.verse)) continue;
    const w = zWiersza({ ...raw, bookmark: raw.bookmark ? 1 : 0 } as Row);
    if (pusty(w)) continue;
    const ist = obecne.get(`${w.bw}|${w.chapter}|${w.verse}`);
    if (ist && ist.updated >= w.updated) continue;
    await zapisz(db, w);
    n++;
  }
  return n;
}
