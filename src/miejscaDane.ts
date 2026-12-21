// Miejsca biblijne: dopasowanie klikniętego słowa do miejsca z bazy OpenBible (CC BY 4.0).
export type Miejsce = { i: string; n: string; t: string; x: number; y: number; u: number; v: string[] };
export type NazwyPl = Record<string, { n: string; s: string[]; q: string }>;
export type Podklad = {
  bbox: [number, number, number, number];
  land: number[][][][]; // wielokąty: [obrys, otwory…]
  landC?: number[][][][]; // wersja uproszczona (przy małym przybliżeniu)
  lakes: { n: string; p: number[][][][] }[];
  rivers: { n: string; r?: number; l: number[][][] }[]; // r: 1 wielka, 2 średnia, 3 mała
};

// kod BibleWorks -> OSIS użyty w danych OpenBible
const BW2OB: Record<string, string> = {
  Gen: "Gen", Exo: "Exod", Lev: "Lev", Num: "Num", Deu: "Deut", Jos: "Josh", Jdg: "Judg", Rut: "Ruth",
  "1Sa": "1Sam", "2Sa": "2Sam", "1Ki": "1Kgs", "2Ki": "2Kgs", "1Ch": "1Chr", "2Ch": "2Chr", Ezr: "Ezra", Neh: "Neh",
  Est: "Esth", Job: "Job", Psa: "Ps", Pro: "Prov", Ecc: "Eccl", Sol: "Song", Isa: "Isa", Jer: "Jer", Lam: "Lam",
  Eze: "Ezek", Dan: "Dan", Hos: "Hos", Joe: "Joel", Amo: "Amos", Oba: "Obad", Jon: "Jonah", Mic: "Mic", Nah: "Nah",
  Hab: "Hab", Zep: "Zeph", Hag: "Hag", Zec: "Zech", Mal: "Mal", Mat: "Matt", Mar: "Mark", Luk: "Luke", Joh: "John",
  Act: "Acts", Rom: "Rom", "1Co": "1Cor", "2Co": "2Cor", Gal: "Gal", Eph: "Eph", Phi: "Phil", Col: "Col",
  "1Th": "1Thess", "2Th": "2Thess", "1Ti": "1Tim", "2Ti": "2Tim", Tit: "Titus", Phm: "Phlm", Heb: "Heb", Jam: "Jas",
  "1Pe": "1Pet", "2Pe": "2Pet", "1Jo": "1John", "2Jo": "2John", "3Jo": "3John", Jud: "Jude", Rev: "Rev",
};
const OB2BW: Record<string, string> = Object.fromEntries(Object.entries(BW2OB).map(([a, b]) => [b, a]));
export const obToBw = (osis: string) => OB2BW[osis];
export const bwToOb = (bw: string) => BW2OB[bw];

// Polskie rdzenie nazw (Biblia Tysiąclecia i zbliżone) -> nazwa w bazie OpenBible. Dopasowanie po początku słowa.
const ALIASY: [string, string][] = [
  ["jerozolim", "Jerusalem"], ["egipt", "Egypt"], ["babilon", "Babylon"], ["jordan", "Jordan"], ["moab", "Moab"],
  ["syjon", "Zion"], ["asyri", "Assyria"], ["samari", "Samaria"], ["edom", "Edom"], ["ammon", "Ammon"], ["kanaan", "Canaan"],
  ["syri", "Syria"], ["gilead", "Gilead"], ["galile", "Galilee"], ["betel", "Bethel"], ["tyr", "Tyre"], ["tyru", "Tyre"],
  ["jerych", "Jericho"], ["hebron", "Hebron"], ["damaszk", "Damascus"], ["liban", "Lebanon"], ["baszan", "Bashan"],
  ["betlejem", "Bethlehem"], ["judei", "Judea"], ["judzk", "Judea"], ["madian", "Midian"], ["sodom", "Sodom"], ["gomor", "Gomorrah"],
  ["gibea", "Gibeah"], ["nil", "Nile"], ["sychem", "Shechem"], ["eufrat", "Euphrates"], ["negeb", "Negeb"], ["negew", "Negeb"],
  ["gibeon", "Gibeon"], ["gat", "Gath"], ["chesbon", "Heshbon"], ["heszbon", "Heshbon"], ["szilo", "Shiloh"], ["sydon", "Sidon"],
  ["seir", "Mount Seir"], ["gilgal", "Gilgal"], ["mispa", "Mizpah"], ["nazaret", "Nazareth"], ["synaj", "Mount Sinai"],
  ["niniw", "Nineveh"], ["jizreel", "Jezreel"], ["jezreel", "Jezreel"], ["amalek", "Amalek"], ["persj", "Persia"],
  ["arab", "Arabah"], ["dan", "Dan"], ["kades", "Kadesh-barnea"], ["macedon", "Macedonia"], ["bersab", "Beersheba"],
  ["beer-szeb", "Beersheba"], ["gaz", "Gaza"], ["lakisz", "Lachish"], ["filist", "Philistia"], ["aszdod", "Ashdod"],
  ["azj", "Asia"], ["chaldej", "Chaldea"], ["chamat", "Hamath"], ["ekron", "Ekron"], ["efez", "Ephesus"], ["susa", "Susa"],
  ["kusz", "Cush"], ["kiriat-jearim", "Kiriath-jearim"], ["anatot", "Anathoth"], ["antiochi", "Antioch"], ["cezarej", "Caesarea"],
  ["kafarnaum", "Capernaum"], ["karmel", "Mount Carmel"], ["oliwn", "Mount of Olives"], ["saba", "Sheba"], ["horeb", "Mount Horeb"],
  ["rabb", "Rabbah"], ["elam", "Elam"], ["rzym", "Rome"], ["hermon", "Mount Hermon"], ["tarszysz", "Tarshish"], ["gezer", "Gezer"],
  ["jaf", "Joppa"], ["cedron", "Kidron"], ["koryn", "Corinth"], ["cypr", "Cyprus"], ["charan", "Haran"], ["haran", "Haran"],
  ["megiddo", "Megiddo"], ["ateny", "Athens"], ["aten", "Athens"], ["troad", "Troas"], ["tesalonik", "Thessalonica"],
  ["efraim", "Ephraim"], ["betsaid", "Bethsaida"], ["betania", "Bethany"], ["betanii", "Bethany"], ["emaus", "Emmaus"],
  ["filipi", "Philippi"], ["galacj", "Galatia"], ["kreta", "Crete"], ["krety", "Crete"], ["grecj", "Greece"], ["achaj", "Achaia"],
  ["cylicj", "Cilicia"], ["tars", "Tarsus"], ["listr", "Lystra"], ["ikoni", "Iconium"], ["laodyce", "Laodicea"], ["berei", "Berea"],
  ["ur", "Ur"], ["ofir", "Ophir"], ["pisg", "Pisgah"], ["nebo", "Nebo"], ["tabor", "Mount Tabor"], ["gilboa", "Mount Gilboa"],
  ["ebal", "Mount Ebal"], ["garyzym", "Mount Gerizim"], ["hinnom", "Valley of Hinnom"], ["ginnom", "Valley of Hinnom"],
  ["engedi", "Engedi"], ["en-gedi", "Engedi"], ["mamre", "Mamre"], ["machpela", "Machpelah"], ["makpela", "Machpelah"],
  ["bozra", "Bozrah"], ["sarepta", "Zarephath"], ["cezare", "Caesarea"], ["tiber", "Tiberias"], ["genezaret", "Gennesaret"],
  ["gerazen", "Gerasenes"], ["gadar", "Gadara"], ["dekapol", "Decapolis"], ["sychar", "Sychar"], ["jafa", "Joppa"], ["lyd", "Lod"],
  ["kana", "Cana"], ["naim", "Nain"], ["bet-szemesz", "Beth-shemesh"], ["betszemesz", "Beth-shemesh"], ["bet-el", "Bethel"],
  ["ai", "Ai"], ["aj", "Ai"], ["hazor", "Hazor"], ["asor", "Hazor"], ["gerar", "Gerar"], ["arad", "Arad"], ["moria", "Moriah"],
  ["goszen", "Goshen"], ["gosen", "Goshen"], ["memfis", "Memphis"], ["tebach", "Thebes"], ["teby", "Thebes"], ["sin", "Sin"],
  ["pelusi", "Pelusium"], ["kedar", "Kedar"], ["tekoa", "Tekoa"], ["tekoj", "Tekoa"], ["szunem", "Shunem"], ["siklag", "Ziklag"],
  ["sykl", "Ziklag"], ["rama", "Ramah"], ["ramot", "Ramoth-gilead"], ["jabes", "Jabesh-gilead"], ["mahanaim", "Mahanaim"],
  ["penuel", "Penuel"], ["sukkot", "Succoth"], ["tirsa", "Tirzah"], ["kejl", "Keilah"], ["adullam", "Adullam"], ["zoar", "Zoar"],
  ["soar", "Zoar"], ["paran", "Paran"], ["sur", "Shur"], ["etiopi", "Ethiopia"], ["libi", "Put"], ["medi", "Media"], ["mezopotam", "Mesopotamia"],
  ["aram", "Aram"], ["tarsis", "Tarshish"], ["tadmor", "Tadmor"], ["palmir", "Tadmor"], ["ofel", "Ophel"], ["milo", "Millo"],
  ["gichon", "Gihon"], ["gihon", "Gihon"], ["siloam", "Siloam"], ["betesd", "Bethesda"], ["getsemani", "Gethsemane"], ["golgot", "Golgotha"],
];

const PRZEKSZTALCENIA: [RegExp, string][] = [
  [/th/g, "t"], [/ph/g, "f"], [/sh/g, "sz"], [/ch/g, "h"], [/c(?=[eiy])/g, "k"], [/c/g, "k"], [/w/g, "v"], [/y/g, "i"], [/j/g, "i"], [/ee/g, "e"], [/oo/g, "o"], [/ae/g, "e"], [/z/g, "s"], [/x/g, "ks"], [/h/g, ""], [/(.)\1/g, "$1"], [/[^a-z]/g, ""],
];
export const norm = (s: string) => {
  let t = s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/ł/g, "l");
  for (const [re, to] of PRZEKSZTALCENIA) t = t.replace(re, to);
  return t;
};
const baseName = (n: string) => n.replace(/\s+\d+$/, "");
const surowa = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/ł/g, "l").replace(/[^a-z-]/g, "");

export type Wynik = { miejsce: Miejsce; alternatywy: Miejsce[] };

export function znajdz(slowo: string, osis: string, miejsca: Miejsce[], nazwy: NazwyPl = {}): Wynik | null {
  if (!slowo || !/^\p{Lu}/u.test(slowo)) return null; // nazwy własne zaczynają się wielką literą
  const raw = surowa(slowo);
  if (raw.length < 2) return null;
  const wWersecie = miejsca.filter((m) => m.v.includes(osis));
  const wynik = (kand: Miejsce[]): Wynik | null => (kand.length ? { miejsce: kand[0], alternatywy: kand.slice(1) } : null);

  // 0) polskie nazwy wyznaczone z tekstu (tools/polskie_nazwy_miejsc.py)
  const pasujeRdzen = (m: Miejsce) => (nazwy[m.i]?.s ?? []).some((st) => raw.startsWith(surowa(st)) && raw.length <= surowa(st).length + 5);
  // w wersecie wystarczy zgodność z początkiem któregokolwiek słowa nazwy złożonej (np. „Cezarei” z „Cezarea Filipowa”)
  const pasujeSlowoNazwy = (m: Miejsce) =>
    (nazwy[m.i]?.n ?? "").split(/\s+/).some((w) => surowa(w).length >= 5 && raw.startsWith(surowa(w).slice(0, 5)) && raw.length <= surowa(w).length + 5);
  const zNazw = wWersecie.filter((m) => pasujeRdzen(m) || pasujeSlowoNazwy(m));
  if (zNazw.length) return wynik(zNazw);
  const zNazwOgol = miejsca.filter((m) => nazwy[m.i]?.q !== "s" && pasujeRdzen(m)).sort((a, b) => b.v.length - a.v.length);
  if (zNazwOgol.length && zNazwOgol[0].v.length >= 3) return wynik(zNazwOgol);

  // 1) alias polski (po początku słowa; najdłuższy pasujący rdzeń)
  let alias: string | null = null, najdl = 0;
  for (const [stem, en] of ALIASY) {
    if (raw.startsWith(stem) && stem.length > najdl && raw.length <= stem.length + 5) { alias = en; najdl = stem.length; }
  }
  if (alias) {
    const nazwa = (m: Miejsce) => baseName(m.n);
    const pasuje = (m: Miejsce) => nazwa(m) === alias || m.n === alias;
    const pasujeCzesc = (m: Miejsce) => nazwa(m).startsWith(alias + " ");
    const wV = wWersecie.filter(pasuje);
    if (wV.length) return wynik(wV);
    const wVc = wWersecie.filter(pasujeCzesc); // np. „Cezarea” -> „Caesarea Philippi” występujące w tym wersecie
    if (wVc.length) return wynik(wVc);
    const ogol = miejsca.filter(pasuje).sort((a, b) => b.v.length - a.v.length);
    if (ogol.length) return wynik(ogol);
  }
  // 2) podobieństwo brzmienia do angielskiej nazwy – tylko wśród miejsc z tego wersetu
  const n = norm(slowo);
  if (n.length >= 3) {
    const skor = wWersecie
      .map((m) => {
        const nm = norm(baseName(m.n).split(/[\s-]/)[0]);
        let k = 0;
        while (k < n.length && k < nm.length && n[k] === nm[k]) k++;
        return { m, k, nm };
      })
      .filter((x) => x.k >= Math.min(4, x.nm.length) && x.k >= n.length - 3)
      .sort((a, b) => b.k - a.k);
    if (skor.length) return wynik(skor.map((x) => x.m));
  }
  return null;
}

export const nazwaPokaz = (m: Miejsce, nazwy: NazwyPl = {}) => nazwy[m.i]?.n ?? baseName(m.n);
