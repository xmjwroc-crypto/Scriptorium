// Plany czytania: dni powstają z równego podziału listy rozdziałów wybranych ksiąg (bez treści dodanej od siebie).
export type KsiegaInfo = { id: number; short_pl: string; testament?: string };
export type Ref = { bookId: number; chapter: number };
export type Plan = { id: string; nazwa: string; opis: string; dni: number };
export type Postep = { start: string; done: number[]; przypomnij?: boolean };
// Plan własny: zakres ksiąg (od–do, według kolejności w bazie) i liczba dni.
export type PlanWlasny = Plan & { od: number; do: number };

export const PLANY: Plan[] = [
  { id: "caly", nazwa: "Cała Biblia w roku", opis: "Wszystkie księgi (z deuterokanonicznymi, w kolejności z bazy) rozłożone na 365 dni.", dni: 365 },
  { id: "nt90", nazwa: "Nowy Testament w 90 dni", opis: "Cały Nowy Testament, kilka rozdziałów dziennie.", dni: 90 },
  { id: "ewang", nazwa: "Cztery Ewangelie w 30 dni", opis: "Mateusz, Marek, Łukasz i Jan.", dni: 30 },
  { id: "psalmy", nazwa: "Psalmy w 30 dni", opis: "Psalmy 1–150 w miesiąc.", dni: 30 },
  { id: "piec", nazwa: "Pięcioksiąg w 60 dni", opis: "Księgi od Rodzaju do Powtórzonego Prawa.", dni: 60 },
];

// rozdzialy: liczba rozdziałów każdej księgi (id księgi → liczba); ksiegi: księgi w kolejności kanonicznej
export function listaRozdzialow(planId: string, ksiegi: KsiegaInfo[], rozdzialy: Record<number, number>, wlasne: PlanWlasny[] = []): Ref[] {
  let wybrane: KsiegaInfo[];
  const w = wlasne.find((x) => x.id === planId);
  const ot = ksiegi.filter((k) => k.testament === "OT");
  const nt = ksiegi.filter((k) => k.testament === "NT");
  if (w) {
    const a = ksiegi.findIndex((k) => k.id === w.od), b = ksiegi.findIndex((k) => k.id === w.do);
    wybrane = a >= 0 && b >= a ? ksiegi.slice(a, b + 1) : [];
  } else if (planId === "caly") wybrane = ksiegi.filter((k) => k.testament === "OT" || k.testament === "DC" || k.testament === "NT");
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

const KEY_W = "biblia.planyWlasne";
export function wczytajWlasne(): PlanWlasny[] {
  try { const v = JSON.parse(localStorage.getItem(KEY_W) ?? "[]"); return Array.isArray(v) ? v : []; } catch { return []; }
}
export function zapiszWlasne(l: PlanWlasny[]) {
  try { localStorage.setItem(KEY_W, JSON.stringify(l)); } catch { /* tylko w tej sesji */ }
}

/** Dzisiejsze czytanie planów z włączonym przypomnieniem (do wyświetlenia przy starcie programu). */
export function dzisiejszeCzytania(ksiegi: KsiegaInfo[], rozdzialy: Record<number, number>): { plan: string; dzien: number; ref: Ref[] }[] {
  const wlasne = wczytajWlasne();
  const wsz = wczytajPlany();
  const dzis = new Date().toISOString().slice(0, 10);
  const out: { plan: string; dzien: number; ref: Ref[] }[] = [];
  for (const [id, p] of Object.entries(wsz)) {
    if (!p.przypomnij) continue;
    const def = [...PLANY, ...wlasne].find((x) => x.id === id);
    if (!def) continue;
    const dni = podzielNaDni(listaRozdzialow(id, ksiegi, rozdzialy, wlasne), def.dni);
    const nr = Math.floor((Date.parse(dzis) - Date.parse(p.start)) / 86400000);
    if (nr < 0 || nr >= dni.length || p.done.includes(nr)) continue;
    out.push({ plan: def.nazwa, dzien: nr + 1, ref: dni[nr] });
  }
  return out;
}
