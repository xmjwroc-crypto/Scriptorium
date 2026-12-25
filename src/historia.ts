// Historia czytania: lista ostatnio odwiedzonych rozdziałów (zapamiętywana między uruchomieniami).
export type Pozycja = { bookId: number; chapter: number; verse: number };

const KEY = "biblia.historia";
const MAX = 15;

export function wczytajOstatnie(): Pozycja[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(v)) return [];
    return v
      .filter((m) => m && Number.isFinite(m.bookId) && Number.isFinite(m.chapter) && Number.isFinite(m.verse))
      .slice(0, MAX);
  } catch {
    return [];
  }
}

export function zapiszOstatnie(l: Pozycja[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(l.slice(0, MAX)));
  } catch { /* brak dostępu do pamięci lokalnej: historia tylko w tej sesji */ }
}

// Nowe miejsce ląduje na górze; ten sam rozdział nie powtarza się (zostaje najnowszy werset).
export function dodajOstatnie(l: Pozycja[], m: Pozycja): Pozycja[] {
  return [m, ...l.filter((x) => !(x.bookId === m.bookId && x.chapter === m.chapter))].slice(0, MAX);
}
