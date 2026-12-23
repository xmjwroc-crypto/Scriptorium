// Budowanie zawartości schowka przy kopiowaniu tekstu z programu:
// czcionki i rozmiary z Ustawień ("Czcionki do eksportu") oraz opcjonalny odnośnik, np. (Mt 1,3-5).
export type FontEksportu = { family: string; size: number };
export type Pisma = "lat" | "grc" | "he";
export type KopiujOpcje = {
  fonty: Record<Pisma, FontEksportu>;
  odnosnik: boolean;
  skrot: (bw: string) => string | undefined; // kod księgi BibleWorks -> polski skrót
  rodzina: (sc: Pisma, family: string) => string; // lista czcionek w CSS z rezerwą
};

// Styl inline. Word dla pism pisanych od prawej (hebrajski, arabski) czyta rozmiar i krój z osobnych właściwości
// "dla złożonych pism" (mso-bidi-*), więc podajemy je obok zwykłych.
export const stylCss = (family: string, size: number) => {
  const first = family.split(",")[0].trim(); // Word czyta w mso-* tylko jedną nazwę czcionki
  return `font-family:${family};font-size:${size}pt;mso-ascii-font-family:${first};mso-hansi-font-family:${first};mso-bidi-font-family:${first};mso-bidi-font-size:${size}pt;mso-ansi-font-size:${size}pt`;
};
const stylDla = (o: KopiujOpcje, sc: Pisma) => stylCss(o.rodzina(sc, o.fonty[sc].family).replace(/"/g, "'"), o.fonty[sc].size);

export function odnosnikZZakresu(root: ParentNode, range: Range, o: KopiujOpcje): string {
  const els = Array.from(root.querySelectorAll<HTMLElement>("[data-bw][data-ch][data-v]")).filter((el) => range.intersectsNode(el));
  const bw = els[0]?.dataset.bw;
  const skrot = bw ? o.skrot(bw) : undefined;
  if (!bw || !skrot) return "";
  const pts = els.filter((el) => el.dataset.bw === bw).map((el) => [Number(el.dataset.ch), Number(el.dataset.v)] as const);
  pts.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  const [c1, v1] = pts[0];
  const [c2, v2] = pts[pts.length - 1];
  return c1 === c2 ? (v1 === v2 ? `${skrot} ${c1},${v1}` : `${skrot} ${c1},${v1}-${v2}`) : `${skrot} ${c1},${v1}-${c2},${v2}`;
}

export function zawartoscSchowka(root: ParentNode, range: Range, plain: string, o: KopiujOpcje): { text: string; html: string } {
  const ref = o.odnosnik ? odnosnikZZakresu(root, range, o) : "";
  const doc = range.commonAncestorContainer.ownerDocument ?? document;
  const box = doc.createElement("div");
  box.appendChild(range.cloneContents());
  box.querySelectorAll<HTMLElement>('[class*="txt-"], .vnum, .vhead, .tag').forEach((el) => {
    const c = String(el.getAttribute("class") ?? "");
    const sc: Pisma = c.includes("txt-grc") ? "grc" : c.includes("txt-he") ? "he" : "lat";
    el.setAttribute("style", stylDla(o, sc));
    el.removeAttribute("class");
  });
  // Zaznaczenie wewnątrz jednego wersetu nie zawiera opakowania z klasą pisma: bierzemy je z otoczenia zaznaczenia
  const anc = range.commonAncestorContainer;
  const host = ((anc.nodeType === 1 ? anc : anc.parentElement) as HTMLElement | null)?.closest<HTMLElement>('[class*="txt-"]');
  let inner = box.innerHTML;
  if (host) {
    const c = String(host.getAttribute("class") ?? "");
    const sc: Pisma = c.includes("txt-grc") ? "grc" : c.includes("txt-he") ? "he" : "lat";
    inner = `<span${sc === "he" ? ' dir="rtl"' : ""} style="${stylDla(o, sc)}">${inner}</span>`;
  }
  const text = plain.replace(/\s+$/, "");
  return {
    text: ref ? `${text} (${ref})` : text,
    html: `<meta charset="utf-8"><div style="${stylDla(o, "lat")}">${inner}${ref ? ` (${ref})` : ""}</div>`,
  };
}
