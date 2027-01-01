// „Słowo życia”: codziennie inny, krótki werset w górnym pasku.
// Pula to same odwołania (kod księgi BibleWorks, rozdział, werset); tekst pobieramy z bazy, z przekładu polskiego.
// Kolejność losowa, ale stała (ziarno), więc wersety nie powtarzają się, dopóki nie wyczerpie się cała pula.

export const POOL: string[] = [
  "Exo 14:14", "Exo 15:2", "Deu 6:5", "Deu 31:6", "Deu 31:8", "Jos 1:9", "1Sa 16:7", "1Ch 16:34", "Neh 8:10", "Job 19:25",
  "Pro 3:5", "Pro 3:6", "Pro 4:23", "Pro 15:1", "Pro 16:3", "Pro 17:17", "Pro 18:10", "Pro 27:17", "Ecc 3:1",
  "Isa 26:3", "Isa 40:8", "Isa 40:31", "Isa 41:10", "Isa 43:1", "Jer 29:11", "Jer 31:3", "Lam 3:22", "Mic 6:8", "Nah 1:7", "Hab 2:4", "Zep 3:17", "Zec 4:6",
  "Psa 23:1", "Psa 118:24", "Psa 119:105", "Psa 136:1",
  "Mat 5:9", "Mat 5:14", "Mat 5:16", "Mat 6:21", "Mat 6:33", "Mat 7:7", "Mat 7:12", "Mat 11:28", "Mat 19:26", "Mat 22:37", "Mat 22:39", "Mat 28:20",
  "Mar 9:23", "Mar 10:27", "Mar 12:30", "Mar 16:15",
  "Luk 1:37", "Luk 6:31", "Luk 6:36", "Luk 11:9", "Luk 12:34", "Luk 18:27",
  "Joh 1:14", "Joh 3:16", "Joh 8:12", "Joh 8:32", "Joh 10:10", "Joh 11:25", "Joh 13:34", "Joh 14:1", "Joh 14:6", "Joh 14:27", "Joh 15:5", "Joh 15:12", "Joh 15:13", "Joh 16:33",
  "Act 1:8", "Act 20:35",
  "Rom 5:8", "Rom 8:28", "Rom 8:31", "Rom 12:2", "Rom 12:12", "Rom 12:21", "Rom 13:10", "Rom 15:13",
  "1Co 13:13", "1Co 15:58", "1Co 16:14", "2Co 5:7", "2Co 5:17", "2Co 9:7", "2Co 12:9",
  "Gal 2:20", "Gal 6:2", "Gal 6:9", "Eph 2:8", "Eph 4:32", "Eph 6:10",
  "Phi 4:4", "Phi 4:6", "Phi 4:7", "Phi 4:13", "Col 3:23",
  "1Th 5:16", "1Th 5:17", "1Th 5:18", "2Th 3:3", "1Ti 4:12", "2Ti 1:7", "2Ti 4:7",
  "Heb 4:12", "Heb 11:1", "Heb 13:5", "Heb 13:8", "Jam 1:5", "Jam 1:22", "Jam 4:8", "Jam 5:16",
  "1Pe 5:7", "1Jo 1:9", "1Jo 3:18", "1Jo 4:8", "1Jo 4:18", "1Jo 4:19", "Rev 3:20", "Rev 21:4",
];

export const MAX_ZNAKOW = 190; // dłuższe wersety pomijamy: to ma być krótka myśl w jednej linii

export type Odniesienie = { bw: string; ch: number; v: number };
export const parseRef = (s: string): Odniesienie => {
  const [bw, cv] = s.split(" ");
  const [ch, v] = cv.split(":");
  return { bw, ch: Number(ch), v: Number(v) };
};

export function kluczDnia(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// deterministyczna tasowana kolejność puli
function tasuj(n: number): number[] {
  let a = 0x9e3779b9;
  const los = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const idx = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(los() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return idx;
}

// numer dnia (lokalnego) od 1970 r.
export function numerDnia(d = new Date()): number {
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
}

// kolejne kandydaty na dany dzień: pierwszy to „werset dnia”, dalsze na wypadek, gdy pierwszy jest za długi lub go nie ma w bazie
export function kandydaci(d = new Date()): Odniesienie[] {
  const kol = tasuj(POOL.length);
  const start = numerDnia(d) % POOL.length;
  return Array.from({ length: POOL.length }, (_, i) => parseRef(POOL[kol[(start + i) % POOL.length]]));
}
