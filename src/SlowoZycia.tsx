import { useEffect, useState } from "react";
import { kandydaci, kluczDnia, MAX_ZNAKOW } from "./slowoZyciaPula";

type Db = { select: <T,>(sql: string, args?: unknown[]) => Promise<T> };
type Book = { id: number; bw: string; short_pl: string };

type Props = {
  db: Db | null;
  books: Book[];
  trId: number | null; // przekład polski, z którego bierzemy tekst
  onOpen: (bookId: number, chapter: number, verse: number) => void;
};

type Wynik = { dzien: string; trId: number; bookId: number; ch: number; v: number; text: string; skrot: string };
const KLUCZ = "biblia.slowoZycia";

export default function SlowoZycia({ db, books, trId, onOpen }: Props) {
  const [w, setW] = useState<Wynik | null>(null);

  useEffect(() => {
    if (!db || !books.length || trId == null) return;
    const dzien = kluczDnia();
    let anulowano = false;
    (async () => {
      // to samo odniesienie przez cały dzień (zapamiętane), z tekstem w bieżącym przekładzie
      let zapis: { d: string; bw: string; ch: number; v: number } | null = null;
      try { zapis = JSON.parse(localStorage.getItem(KLUCZ) ?? "null"); } catch { /* brak */ }
      const lista = zapis && zapis.d === dzien ? [{ bw: zapis.bw, ch: zapis.ch, v: zapis.v }] : kandydaci();
      for (const o of lista.slice(0, 40)) {
        const b = books.find((x) => x.bw === o.bw);
        if (!b) continue;
        const r = await db.select<{ text: string }[]>(
          "SELECT text FROM verses WHERE translation_id = $1 AND book_id = $2 AND chapter = $3 AND verse = $4", [trId, b.id, o.ch, o.v]);
        const t = r[0]?.text?.trim();
        if (!t || (t.length > MAX_ZNAKOW && !(zapis && zapis.d === dzien))) continue;
        if (anulowano) return;
        try { localStorage.setItem(KLUCZ, JSON.stringify({ d: dzien, bw: o.bw, ch: o.ch, v: o.v })); } catch { /* pamięć niedostępna */ }
        setW({ dzien, trId, bookId: b.id, ch: o.ch, v: o.v, text: t, skrot: `${b.short_pl} ${o.ch},${o.v}` });
        return;
      }
    })().catch(() => { /* brak słowa dnia nie może psuć paska */ });
    return () => { anulowano = true; };
  }, [db, books, trId]);

  if (!w) return <span className="tabspacer" />;
  return (
    <button type="button" className="slowozycia" onClick={() => onOpen(w.bookId, w.ch, w.v)}
      title={`Słowo życia na dziś: ${w.skrot}\n\n${w.text}\n\nKliknij, aby przejść do wersetu`}>
      <span className="sz-etykieta">Słowo życia</span>
      <span className="sz-tekst">„{w.text}”</span>
      <span className="sz-odn">{w.skrot}</span>
    </button>
  );
}
