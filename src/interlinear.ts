// Widok interlinearny: glosa (krótkie polskie znaczenie) i skrócony kod gramatyczny pod słowem oryginału.
import { describeMorph } from "./morph";

export type Glosy = Record<string, string>;
const cache: Record<string, Promise<Glosy>> = {};

// Plik glos: klucz = numer Stronga (bez H/G). Brak pliku = brak glos (widok działa, tylko bez znaczeń).
export function wczytajGlosy(lang: string): Promise<Glosy> {
  const f = lang === "he" ? "glosy_he.json" : "glosy_grc.json";
  return (cache[f] ??= fetch(`/interlinear/${f}`).then((r) => (r.ok ? r.json() : {})).catch(() => ({})));
}

// ---- skrót kodu gramatycznego: z pełnego opisu (morph.ts) robimy zapis w rodzaju „rz. cel. lp ż”
const SKROTY: [string, string][] = [
  ["rzeczownik pospolity", "rz."], ["rzeczownik etniczny", "rz. etn."], ["nazwa własna", "im. wł."], ["rzeczownik", "rz."],
  ["czasownik", "cz."], ["przymiotnik etniczny", "przym. etn."], ["przymiotnik", "przym."], ["liczebnik główny", "licz."], ["liczebnik porządkowy", "licz. por."],
  ["przyimek z rodzajnikiem", "przyim.+rodz."], ["przyimek", "przyim."], ["spójnik współrzędny", "spójn."], ["spójnik podrzędny", "spójn."], ["spójnik", "spójn."],
  ["rodzajnik określony", "rodz."], ["rodzajnik", "rodz."], ["przysłówek", "przysł."], ["wykrzyknik", "wykrz."],
  ["zaimek wskazujący", "zaim. wsk."], ["zaimek pytający lub nieokreślony", "zaim. pyt."], ["zaimek osobowy", "zaim. os."], ["zaimek względny", "zaim. wzgl."],
  ["zaimek zwrotny", "zaim. zwr."], ["zaimek nieokreślony", "zaim. nieokr."], ["zaimek pytający", "zaim. pyt."], ["zaimek wzmacniający", "zaim. wzm."], ["zaimek wzajemny", "zaim. wzaj."], ["zaimek dzierżawczy", "zaim. dzierż."], ["zaimek", "zaim."],
  ["znacznik dopełnienia", "zn. dop."], ["partykuła potwierdzająca", "part."], ["partykuła zachęcająca", "part."], ["partykuła pytająca", "part. pyt."],
  ["partykuła wskazująca", "part. wsk."], ["partykuła względna", "part. wzgl."], ["partykuła", "part."], ["przeczenie", "przecz."], ["wyraz obcy (transliteracja)", "obcy"],
  ["sufiks zaimkowy", "sufiks"], ["sufiks kierunkowe he", "sufiks kier."], ["sufiks paragogiczne he", "sufiks parag."], ["sufiks paragogiczne nun", "sufiks parag."],
  ["czas teraźniejszy", "praes."], ["imperfectum", "imperf."], ["futurum", "fut."], ["aoryst", "aor."], ["plusquamperfectum", "plusq."], ["perfectum", "perf."],
  ["strona czynna", "czyn."], ["strona średnia", "śr."], ["strona bierna", "bier."],
  ["tryb oznajmujący", "ozn."], ["tryb rozkazujący", "rozk."], ["tryb łączący", "łącz."], ["tryb życzący", "życz."], ["bezokolicznik absolutny", "bezok. abs."], ["bezokolicznik konstrukcyjny", "bezok. konstr."], ["bezokolicznik", "bezok."], ["imiesłów czynny", "imies. czyn."], ["imiesłów bierny", "imies. bier."], ["imiesłów", "imies."],
  ["mianownik", "M."], ["dopełniacz", "D."], ["celownik", "C."], ["biernik", "B."], ["wołacz", "W."],
  ["stopień wyższy", "wyż."], ["stopień najwyższy", "najwyż."],
  ["dokonany sekwencyjny", "dk. sekw."], ["niedokonany sekwencyjny (wayyiqtol)", "wayyiqtol"], ["niedokonany", "ndk."], ["dokonany", "dk."], ["rozkaźnik", "rozk."], ["kohortatyw", "kohort."], ["jussyw", "juss."],
  ["stan absolutny", "abs."], ["stan konstruktywny", "konstr."], ["stan określony", "okr."],
  ["l. podwójna", "ldw"], ["l.poj.", "lp"], ["l.mn.", "lm"], ["r. obojga", "m/ż"], ["r. wspólny", "wsp."], ["r.m.", "m"], ["r.ż.", "ż"], ["r.n.", "n"],
  [" os.", ""],
];

export function skrocMorph(lang: string, morph: string | null): string {
  const d = describeMorph(lang, morph);
  if (!d) return "";
  let s = d.short;
  for (const [a, b] of SKROTY) s = s.split(a).join(b);
  return s.replace(/,/g, "").replace(/\s+/g, " ").trim();
}

// ---- glosa hebrajska: przedrostki (z lematu OSHB, np. "c/d/776"), słowo, sufiks zaimkowy
const PRZEDROSTKI: Record<string, string> = { b: "w", l: "do", k: "jak", m: "z", c: "i", d: "(rodz.)", s: "który", i: "czy" };
const SUF_DOP: Record<string, string> = { "1s": "mój", "2s": "twój", "3sm": "jego", "3sf": "jej", "1p": "nasz", "2p": "wasz", "3p": "ich" };
const SUF_CZ: Record<string, string> = { "1s": "mnie", "2s": "cię", "3sm": "go", "3sf": "ją", "1p": "nas", "2p": "was", "3p": "ich" };
const SUF_PRZ: Record<string, string> = { "1s": "mnie", "2s": "ciebie", "3sm": "niego", "3sf": "niej", "1p": "nas", "2p": "was", "3p": "nich" };

function sufiks(morph: string): string {
  const segs = morph.slice(1).split("/");
  const sp = segs.find((s) => s.startsWith("Sp"));
  if (!sp) return "";
  const main = segs.find((s) => !s.startsWith("S") && s.length > 1 && !"CTR".includes(s[0]) ) ?? segs.find((s) => s[0] === "R") ?? "";
  const pers = sp[2], gen = sp[3], num = sp[4];
  const key = pers + num + (num === "s" && pers === "3" ? (gen === "f" ? "f" : "m") : "");
  const tab = main[0] === "V" ? SUF_CZ : main[0] === "N" || main[0] === "A" ? SUF_DOP : SUF_PRZ;
  return tab[key] ?? "";
}

export function glosa(lang: string, strong: string | null, lemma: string | null, morph: string | null, g: Glosy): string {
  const num = strong ? strong.replace(/\D/g, "") : "";
  const baza = num ? g[num] ?? "" : "";
  if (lang !== "he") return baza;
  const czesci: string[] = [];
  if (lemma) {
    const p = lemma.split("/");
    for (const x of p.slice(0, -1)) if (PRZEDROSTKI[x]) czesci.push(PRZEDROSTKI[x]);
  }
  if (baza) czesci.push(baza);
  const suf = morph ? sufiks(morph) : "";
  if (suf) czesci.push("+ " + suf);
  return czesci.join(" ");
}
