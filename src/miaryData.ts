// Miary, wagi i monety biblijne w przeliczeniu na jednostki współczesne.
// Wartości są PRZYBLIŻONE: zależą od epoki i regionu, a badacze podają różne liczby.

export type Cat = "dl" | "wa" | "su" | "pl" | "mo";
export type Unit = {
  id: string;
  cat: Cat;
  name: string;        // nazwa w mianowniku l. poj. (do wyświetlania)
  stems: string[];     // początki odmienionych form (bez polskich znaków, małe litery)
  also?: string[];     // słowa, które MUSZĄ paść w zapytaniu (np. "królewski")
  val: number;         // dl: metry, wa: gramy, su/pl: litry, mo: denary
  rel: string;         // relacja do innych jednostek
  ref: string;         // przykładowe miejsce w Biblii
  note?: string;
};

export const CAT_TITLE: Record<Cat, string> = {
  dl: "Miary długości", wa: "Wagi", su: "Miary objętości – ciała sypkie", pl: "Miary objętości – płyny", mo: "Monety",
};
// Przybliżona masa srebra w denarze (g)
export const SILVER_G = 3.9;

export const UNITS: Unit[] = [
  // ---- długość (metry)
  { id: "palec", cat: "dl", name: "palec", stems: ["palec", "palc"], val: 0.0185, rel: "1/4 dłoni", ref: "Jr 52,21" },
  { id: "dlon", cat: "dl", name: "dłoń (szerokość dłoni)", stems: ["dlon"], val: 0.074, rel: "4 palce", ref: "Wj 25,25" },
  { id: "piedz", cat: "dl", name: "piędź", stems: ["piedz"], val: 0.222, rel: "3 dłonie = 1/2 łokcia", ref: "Wj 28,16" },
  { id: "lokiec", cat: "dl", name: "łokieć", stems: ["lokie", "lokc"], val: 0.445, rel: "2 piędzie = 6 dłoni", ref: "Rdz 6,15", note: "zwykły łokieć; w różnych epokach 44–46 cm" },
  { id: "lokiecK", cat: "dl", name: "łokieć królewski", stems: ["lokie", "lokc"], also: ["krolew"], val: 0.525, rel: "7 dłoni", ref: "Ez 40,5", note: "dłuższy, używany m.in. w opisie Świątyni Ezechiela" },
  { id: "trzcina", cat: "dl", name: "trzcina", stems: ["trzcin"], val: 3.15, rel: "6 łokci królewskich", ref: "Ez 40,5" },
  { id: "sazen", cat: "dl", name: "sążeń", stems: ["sazen", "sazn"], val: 1.85, rel: "4 łokcie", ref: "Dz 27,28" },
  { id: "stadion", cat: "dl", name: "stadion", stems: ["stadi"], val: 185, rel: "ok. 400 łokci", ref: "Łk 24,13; J 6,19" },
  { id: "mila", cat: "dl", name: "mila rzymska", stems: ["mil"], val: 1480, rel: "8 stadionów", ref: "Mt 5,41" },
  { id: "szabat", cat: "dl", name: "droga szabatowa", stems: ["drog", "drod"], also: ["szabat"], val: 890, rel: "2000 łokci", ref: "Dz 1,12" },
  { id: "dzien", cat: "dl", name: "dzień drogi", stems: ["dzien", "dni"], also: ["drog", "drod"], val: 30000, rel: "ok. 25–35 km", ref: "Jon 3,3", note: "wartość orientacyjna, zależy od terenu" },

  // ---- wagi (gramy)
  { id: "gera", cat: "wa", name: "gera", stems: ["ger"], val: 0.57, rel: "1/20 szekla", ref: "Wj 30,13" },
  { id: "beka", cat: "wa", name: "beka", stems: ["bek"], val: 5.7, rel: "1/2 szekla (10 gerów)", ref: "Wj 38,26" },
  { id: "pim", cat: "wa", name: "pim", stems: ["pim"], val: 7.6, rel: "2/3 szekla", ref: "1 Sm 13,21" },
  { id: "szekel", cat: "wa", name: "szekel (sykl)", stems: ["szekel", "szekl", "sykl"], val: 11.4, rel: "20 gerów", ref: "Wj 30,13", note: "szekel „świątynny”; zależnie od epoki 10–14 g" },
  { id: "mina", cat: "wa", name: "mina (waga)", stems: ["min"], val: 570, rel: "50 szekli", ref: "1 Krl 10,17; Ez 45,12", note: "w Ez 45,12 mina liczy 60 szekli (ok. 680 g)" },
  { id: "talent", cat: "wa", name: "talent (waga)", stems: ["talent", "kikar", "kikkar"], val: 34200, rel: "60 min = 3000 szekli", ref: "Wj 38,25", note: "talent grecki bywa liczony na ok. 26 kg" },
  { id: "funt", cat: "wa", name: "funt rzymski (litra)", stems: ["funt", "litr"], val: 327, rel: "12 uncji", ref: "J 12,3; 19,39" },

  // ---- objętość: ciała sypkie (litry)
  { id: "kab", cat: "su", name: "kab", stems: ["kab"], val: 1.2, rel: "1/18 efy", ref: "2 Krl 6,25" },
  { id: "omer", cat: "su", name: "omer (gomer)", stems: ["omer", "gomer"], val: 2.2, rel: "1/10 efy", ref: "Wj 16,36" },
  { id: "seah", cat: "su", name: "sea (miara)", stems: ["sea", "seah", "seo"], val: 7.3, rel: "1/3 efy", ref: "Rdz 18,6" },
  { id: "efa", cat: "su", name: "efa", stems: ["efa", "efy", "efe", "ef"], val: 22, rel: "10 omerów", ref: "Wj 16,36", note: "wartości w literaturze: 22–40 l" },
  { id: "letek", cat: "su", name: "letek (półkor)", stems: ["letek", "letk", "lethek"], val: 110, rel: "5 ef", ref: "Oz 3,2" },
  { id: "kor", cat: "su", name: "kor / chomer", stems: ["kor", "chomer", "homer"], val: 220, rel: "10 ef", ref: "1 Krl 5,2; Iz 5,10" },
  { id: "choinix", cat: "su", name: "choinix", stems: ["choinik", "choiniks", "choinix"], val: 1.1, rel: "dzienna rację zboża", ref: "Ap 6,6" },
  { id: "modios", cat: "su", name: "modion (miarka)", stems: ["modi", "miark"], val: 8.7, rel: "—", ref: "Mt 5,15" },
  { id: "saton", cat: "su", name: "saton", stems: ["saton", "saty"], val: 13, rel: "1,5 modiona", ref: "Mt 13,33; Łk 13,21", note: "u Józefa Flawiusza 13 l; bywa utożsamiany z sea (7,3 l)" },

  // ---- objętość: płyny (litry)
  { id: "log", cat: "pl", name: "log", stems: ["log"], val: 0.31, rel: "1/12 hina", ref: "Kpł 14,10" },
  { id: "hin", cat: "pl", name: "hin", stems: ["hin"], val: 3.7, rel: "12 logów", ref: "Wj 29,40" },
  { id: "bat", cat: "pl", name: "bat", stems: ["bat"], val: 22, rel: "6 hinów = efa", ref: "1 Krl 7,26" },
  { id: "korP", cat: "pl", name: "kor (płyny)", stems: ["kor", "chomer", "homer"], val: 220, rel: "10 batów", ref: "Ez 45,14" },
  { id: "metreta", cat: "pl", name: "metreta", stems: ["metret"], val: 39, rel: "ok. 1,8 bata", ref: "J 2,6", note: "sześć stągwi w Kanie: ok. 80–120 l każda" },

  // ---- monety (wartość w denarach)
  { id: "lepton", cat: "mo", name: "lepton (wdowi grosz)", stems: ["lepton", "lept", "grosik", "grosz"], also: ["wdow"], val: 1 / 128, rel: "1/128 denara", ref: "Mk 12,42" },
  { id: "kwadrans", cat: "mo", name: "kwadrans", stems: ["kwadran", "kodrant"], val: 1 / 64, rel: "2 lepta", ref: "Mt 5,26" },
  { id: "asarion", cat: "mo", name: "grosz (assarion)", stems: ["asari", "grosz", "grosi"], val: 1 / 16, rel: "1/16 denara", ref: "Mt 10,29", note: "cena dwóch wróbli" },
  { id: "denar", cat: "mo", name: "denar", stems: ["denar"], val: 1, rel: "—", ref: "Mt 20,2", note: "zwykła dniówka robotnika" },
  { id: "drachma", cat: "mo", name: "drachma", stems: ["drachm"], val: 1, rel: "≈ 1 denar", ref: "Łk 15,8" },
  { id: "didrachma", cat: "mo", name: "didrachma", stems: ["didrachm", "dwudrachm"], val: 2, rel: "2 drachmy", ref: "Mt 17,24", note: "roczny podatek świątynny od osoby" },
  { id: "stater", cat: "mo", name: "stater (tetradrachma, szekel tyryjski)", stems: ["stater", "tetradrachm"], val: 4, rel: "4 drachmy", ref: "Mt 17,27", note: "ok. 14 g srebra" },
  { id: "srebrnik", cat: "mo", name: "srebrnik (cena zdrady)", stems: ["srebrnik"], val: 4, rel: "prawdopodobnie tetradrachma", ref: "Mt 26,15", note: "30 srebrników ≈ 120 dniówek; wykładnia niepewna" },
  { id: "minaM", cat: "mo", name: "mina (pieniądz)", stems: ["min"], val: 100, rel: "100 denarów", ref: "Łk 19,13" },
  { id: "talentM", cat: "mo", name: "talent (pieniądz)", stems: ["talent", "kikar", "kikkar"], val: 6000, rel: "60 min = 6000 denarów", ref: "Mt 18,24; 25,15", note: "ok. 20 lat pracy robotnika" },
];

export const norm = (s: string) =>
  s.toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[̀-ͯ]/g, "");

export type Parsed = { n: number; units: Unit[] } | { error: string };

export function parseQuery(q: string): Parsed {
  const t = norm(q).trim();
  if (!t) return { error: "Wpisz np. „2 talenty”, „300 łokci”, „5 efa”, „30 srebrników”." };
  const m = t.match(/^(\d+(?:[.,]\d+)?)?\s*(.*)$/);
  const n = m && m[1] ? parseFloat(m[1].replace(",", ".")) : 1;
  const rest = m ? m[2].trim() : t;
  if (!rest) return { error: "Dopisz nazwę jednostki, np. „2 talenty”." };
  const words = rest.split(/[^a-z0-9]+/).filter(Boolean);
  const scored: { u: Unit; s: number }[] = [];
  for (const u of UNITS) {
    let s = 0;
    for (const st of u.stems) {
      if (words.some((w) => w.startsWith(st) && (st.length >= 3 || w === st || w.length <= st.length + 2))) s = Math.max(s, st.length);
    }
    if (!s) continue;
    if (u.also) {
      if (!u.also.some((a) => words.some((w) => w.startsWith(a)))) continue;
      s += 100;
    }
    scored.push({ u, s });
  }
  if (!scored.length) return { error: `Nie znam jednostki „${rest}”. Spróbuj np. łokieć, talent, efa, denar.` };
  const max = Math.max(...scored.map((x) => x.s));
  return { n, units: scored.filter((x) => x.s === max).map((x) => x.u) };
}

const nf = (x: number, d = 4) => x.toLocaleString("pl-PL", { maximumSignificantDigits: d });

export function fmtLen(m: number): string {
  if (m < 1) return `${nf(m * 100)} cm`;
  if (m < 1000) return `${nf(m)} m`;
  return `${nf(m / 1000)} km`;
}
export function fmtWt(g: number): string {
  if (g < 1000) return `${nf(g)} g`;
  return `${nf(g / 1000)} kg`;
}
export const fmtVol = (l: number) => `${nf(l)} l`;

const plural = (n: number, one: string, few: string, many: string, frac: string) => {
  if (!Number.isInteger(n)) return frac;
  if (n === 1) return one;
  const a = n % 10, b = n % 100;
  return a >= 2 && a <= 4 && !(b >= 12 && b <= 14) ? few : many;
};

export function fmtUnit(u: Unit, n: number): string {
  const v = u.val * n;
  if (u.cat === "dl") return fmtLen(v);
  if (u.cat === "wa") return fmtWt(v);
  if (u.cat === "mo") return `${nf(v)} ${plural(v, "denar", "denary", "denarów", "denara")}`;
  return fmtVol(v);
}

export function moneyLines(u: Unit, n: number, wage: number): string[] {
  const d = u.val * n;
  const out = [
    fmtUnit(u, n),
    `≈ ${nf(d)} ${plural(d, "dniówka", "dniówki", "dniówek", "dniówki")} robotnika`,
  ];
  if (d >= 300) {
    const y = d / 300;
    out.push(`≈ ${nf(y, 3)} ${plural(Math.round(y) === y ? y : 0.5, "rok", "lata", "lat", "roku")} pracy (300 dni w roku)`);
  }
  out.push(`≈ ${fmtWt(d * SILVER_G)} srebra`);
  if (wage > 0) out.push(`≈ ${nf(d * wage, 3)} zł (przy dniówce ${nf(wage)} zł)`);
  return out;
}
