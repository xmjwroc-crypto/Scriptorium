// Onomastykon: dane (public/onomastykon/onomastykon.json) i rozpoznawanie polskich imion w tekście, także odmienionych.

export type Nosiciel = { o: string; t: string; r: string };   // o: opis, t: odnośnik po polsku (Wj 4,14), r: kod BibleWorks (Exo.4.14)
export type Imie = {
  id: string;
  t: "o" | "m";                 // osoba / miejscowość
  pl: string;
  en: string;                   // nazwa angielska (do wyszukiwania)
  k?: 1;                        // klikalne w tekście: tylko najważniejsze osoby, nigdy miejscowości (te otwierają mapę)
  p?: 1;                        // polska forma przybliżona (transliteracja)
  d?: string;                   // rozróżnik, gdy kilka haseł ma tę samą polską nazwę
  heb: string[];
  gr: string[];
  strong: string[];
  zn: string;
  nos: Nosiciel[];
  wiecej: number;
};

export type Onomastykon = { lista: Imie[]; formy: Map<string, Imie> };

/** małe litery bez znaków diakrytycznych: do wyszukiwania ("jozef" znajdzie "Józef") */
export const prosty = (s: string) =>
  s.toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const NIEREGULARNE: Record<string, string[]> = {
  Jezus: ["Jezu", "Jezusowi", "Jezusem", "Jezusa"],
  Paweł: ["Pawle"],
  Marek: ["Marka", "Markowi", "Markiem", "Marku"],
  Noe: ["Noego", "Noemu", "Noem"],
  Heli: ["Heliego", "Heliemu", "Heliem"],
  Szaweł: ["Szawle"],
  Piłat: ["Piłacie"],
  Józef: ["Józefie"],
  Rachela: ["Rachel", "Racheli"],
};

/** Formy odmiany polskiego imienia (przypadki), generowane regułami; wystarcza do rozpoznawania w tekście. */
export function odmiany(imie: string): string[] {
  const out = new Set<string>([imie, ...(NIEREGULARNE[imie] ?? [])]);
  const l = imie.toLowerCase();
  if (l.endsWith("a")) {                       // Maria, Estera, Juda, Barnaba, Rebeka...
    const t = imie.slice(0, -1);
    ["y", "i", "ie", "ę", "ą", "o", "ze", "zie"].forEach((e) => out.add(t + e));
    if (t.endsWith("k")) out.add(t.slice(0, -1) + "ce");          // Rebeka -> Rebece
    if (t.endsWith("g")) out.add(t.slice(0, -1) + "dze");
    if (t.endsWith("d")) out.add(t + "zie");                      // Juda -> Judzie
    return [...out];
  }
  // imiona zakończone na spółgłoskę: Mojżesz, Dawid, Piotr, Józef...
  ["a", "owi", "em", "u", "ie", "owie", "ów", "om", "ami", "ach"].forEach((e) => out.add(imie + e));
  const ost = l.slice(-1);
  if (ost === "d") out.add(imie + "zie");
  if (ost === "t") out.add(imie.slice(0, -1) + "cie");
  if (ost === "r") out.add(imie + "ze");
  if (l.endsWith("eł")) {                                          // Paweł -> Pawła, Pawłem, Pawle
    const t = imie.slice(0, -2);
    ["ła", "łem", "łowi", "le", "łu"].forEach((e) => out.add(t + e));
  }
  if (l.endsWith("ek")) { const t = imie.slice(0, -2); ["ka", "kowi", "kiem", "ku"].forEach((e) => out.add(t + e)); }
  if (ost === "y" || ost === "i") ["ego", "emu", "m"].forEach((e) => out.add(imie + e));
  return [...out];
}

let cache: Promise<Onomastykon> | null = null;

export function wczytajOnomastykon(): Promise<Onomastykon> {
  if (!cache) {
    cache = fetch("/onomastykon/onomastykon.json")
      .then((r) => {
        if (!r.ok) throw new Error("brak danych onomastykonu");
        return r.json() as Promise<Imie[]>;
      })
      .then((lista) => {
        const formy = new Map<string, Imie>();
        for (const h of lista) if (h.k) for (const f of odmiany(h.pl)) if (!formy.has(f.toLowerCase())) formy.set(f.toLowerCase(), h);
        return { lista, formy };
      });
    cache.catch(() => { cache = null; });
  }
  return cache;
}

/** Imię z onomastykonu (tylko najważniejsze osoby, k=1) odpowiadające słowu z tekstu (z uwzględnieniem odmiany); słowo musi zaczynać się wielką literą. */
export function znajdzImie(slowo: string, o: Onomastykon): Imie | null {
  if (!/^\p{Lu}/u.test(slowo)) return null;
  return o.formy.get(slowo.toLowerCase()) ?? null;
}

/** Wyszukiwanie: najpierw początek nazwy (bez polskich znaków), potem fragment nazwy, potem znaczenie imienia. */
export function szukajImion(q: string, lista: Imie[]): Imie[] {
  const p = prosty(q.trim());
  if (!p) return lista;
  const a: Imie[] = [], b: Imie[] = [], c: Imie[] = [];
  for (const h of lista) {
    const n = prosty(h.pl);
    if (n.startsWith(p)) a.push(h);
    else if (n.includes(p)) b.push(h);
    else if (prosty(h.en).startsWith(p) || prosty(h.zn).includes(p) || h.heb.some((x) => x.includes(q)) || h.gr.some((x) => x.includes(q))) c.push(h);
  }
  return [...a, ...b, ...c];
}
