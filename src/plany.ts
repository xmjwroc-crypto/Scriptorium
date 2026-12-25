// Plany czytania: dni powstają z równego podziału listy rozdziałów wybranych ksiąg (bez treści dodanej od siebie).
export type KsiegaInfo = { id: number; short_pl: string; testament?: string };
export type Ref = { bookId: number; chapter: number };
export type Plan = { id: string; nazwa: string; opis: string; dni: number };
export type Postep = { start: string; done: number[] };

export const PLANY: Plan[] = [
  { id: "caly", nazwa: "Cała Biblia w roku", opis: "Wszystkie księgi (z deuterokanonicznymi, w kolejności z bazy) rozłożone na 365 dni.", dni: 365 },
  { id: "nt90", nazwa: "Nowy Testament w 90 dni", opis: "Cały Nowy Testament, kilka rozdziałów dziennie.", dni: 90 },
  { id: "ewang", nazwa: "Cztery Ewangelie w 30 dni", opis: "Mateusz, Marek, Łukasz i Jan.", dni: 30 },
  { id: "psalmy", nazwa: "Psalmy w 30 dni", opis: "Psalmy 1–150 w miesiąc.", dni: 30 },
  { id: "piec", nazwa: "Pięcioksiąg w 60 dni", opis: "Księgi od Rodzaju do Powtórzonego Prawa.", dni: 60 },
];

// rozdzialy: liczba rozdziałów każdej księgi (id księgi → liczba); ksiegi: księgi w kolejności kanonicznej
export function listaRozdzialow(planId: string, ksiegi: KsiegaInfo[], rozdzialy: Record<number, number>): Ref[] {
  let wybrane: KsiegaInfo[];
  const ot = ksiegi.filter((k) => k.testament === "OT");
  const nt = ksiegi.filter((k) => k.testament === "NT");
  if (planId === "caly") wybrane = ksiegi.filter((k) => k.testament === "OT" || k.testament === "DC" || k.testament === "NT");
  else if (planId === "nt90") wybrane = nt;
  else if (planId === "ewang") wybrane = nt.slice(0, 4);
  else if (planId === "piec") wybrane = ot.slice(0, 5);
  else if (planId === "psalmy") wybrane = ot.filter((k) => k.short_pl.toLowerCase().startsWith("ps")).slice(0, 1);
  else wybrane = [];
  const out: Ref[] = [];
  for (const k of wybrane) for (let c = 1; c <= (rozdzialy[k.id] ?? 0); c++) out.push({ bookId: k.id, chapter: c });
  return out;
}

export function podzielNaDni(l: Ref[], dni: number): Ref[][] {
  const out: Ref[][] = [];
  for (let i = 0; i < dni; i++) out.push(l.slice(Math.floor((i * l.length) / dni), Math.floor(((i + 1) * l.length) / dni)));
  return out.filter((d) => d.length > 0);
}

const KEY = "biblia.plany";
type Wszystkie = Record<string, Postep>;

export function wczytajPlany(): Wszystkie {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch { return {}; }
}

export function zapiszPlany(w: Wszystkie) {
  try { localStorage.setItem(KEY, JSON.stringify(w)); } catch { /* tylko w tej sesji */ }
}
