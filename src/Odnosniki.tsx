import { useEffect, useMemo, useState } from "react";

// Odnośniki krzyżowe do wersetów. Dane: OpenBible.info (CC BY 4.0), pary z co najmniej 3 głosami użytkowników.
type Ksiega = { id: number; short_pl: string };
export type Odn = { cel: number; koniec: number; glosy: number };
type Zbior = { z: Map<number, Odn[]>; do: Map<number, Odn[]> };

let cache: Promise<Zbior> | null = null;
function wczytaj(): Promise<Zbior> {
  if (!cache) {
    cache = fetch("/odnosniki/openbible.json").then((r) => r.json()).then((d: Record<string, number[]>) => {
      const z = new Map<number, Odn[]>(), doo = new Map<number, Odn[]>();
      for (const [k, v] of Object.entries(d)) {
        const zr = Number(k);
        const lista: Odn[] = [];
        for (let i = 0; i < v.length; i += 3) {
          const o = { cel: v[i], koniec: v[i + 1], glosy: v[i + 2] };
          lista.push(o);
          const koniec = o.koniec && o.koniec - o.cel < 40 && Math.floor(o.koniec / 1000) === Math.floor(o.cel / 1000) ? o.koniec : o.cel;
          for (let t = o.cel; t <= koniec; t++) {
            const l = doo.get(t) ?? [];
            l.push({ cel: zr, koniec: 0, glosy: o.glosy });
            doo.set(t, l);
          }
        }
        z.set(zr, lista.sort((a, b) => b.glosy - a.glosy));
      }
      for (const l of doo.values()) l.sort((a, b) => b.glosy - a.glosy);
      return { z, do: doo };
    }).catch((e) => { cache = null; throw e; });
  }
  return cache;
}

export const klucz = (b: number, c: number, v: number) => b * 1000000 + c * 1000 + v;
const rozbij = (k: number) => ({ b: Math.floor(k / 1000000), c: Math.floor((k % 1000000) / 1000), v: k % 1000 });

type Props = {
  books: Ksiega[];
  biezace: { bookId: number; chapter: number; verse: number };
  teksty: (klucze: number[]) => Promise<Record<number, string>>;
  onGo: (b: number, c: number, v: number) => void;
  onClose: () => void;
};

export default function OdnosnikiOkno({ books, biezace, teksty, onGo, onClose }: Props) {
  const [dane, setDane] = useState<Zbior | null>(null);
  const [blad, setBlad] = useState(false);
  const [tr, setTr] = useState<Record<number, string>>({});
  const [ile, setIle] = useState(40);
  const k = klucz(biezace.bookId, biezace.chapter, biezace.verse);
  useEffect(() => { wczytaj().then(setDane).catch(() => setBlad(true)); }, []);
  const ref = (o: Odn) => {
    const a = rozbij(o.cel);
    const nazwa = books.find((b) => b.id === a.b)?.short_pl ?? "?";
    let s = `${nazwa} ${a.c},${a.v}`;
    if (o.koniec) { const e = rozbij(o.koniec); s += e.c === a.c ? `-${e.v}` : `-${e.c},${e.v}`; }
    return s;
  };
  const z = useMemo(() => dane?.z.get(k) ?? [], [dane, k]);
  const doo = useMemo(() => dane?.do.get(k) ?? [], [dane, k]);
  useEffect(() => {
    const widoczne = [...z.slice(0, ile), ...doo.slice(0, ile)].map((o) => o.cel);
    if (widoczne.length) teksty(widoczne).then(setTr).catch(() => setTr({}));
  }, [z, doo, ile, teksty]);

  const Wiersz = ({ o }: { o: Odn }) => {
    const a = rozbij(o.cel);
    return (
      <div className="odn-wiersz">
        <button className="ntgo" onClick={() => { onGo(a.b, a.c, a.v); onClose(); }}>{ref(o)}</button>
        <span className="odn-glosy" title="Głosy użytkowników OpenBible.info">{o.glosy}</span>
        <span className="odn-tekst">{tr[o.cel] ?? ""}</span>
      </div>
    );
  };

  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal ntdlg" role="dialog" aria-modal="true" aria-label="Odnośniki krzyżowe">
        <div className="modal-head">
          <span>Odnośniki krzyżowe: {books.find((b) => b.id === biezace.bookId)?.short_pl} {biezace.chapter},{biezace.verse}</span>
          <button className="btn" onClick={onClose}>Zamknij</button>
        </div>
        <div className="ntbody ntpad">
          {blad && <p>Nie udało się wczytać odnośników.</p>}
          {!dane && !blad && <p className="muted">Wczytywanie odnośników…</p>}
          {dane && (
            <>
              <h3>Ten werset odsyła do ({z.length})</h3>
              {z.length === 0 && <p className="muted">Brak odnośników dla tego wersetu.</p>}
              {z.slice(0, ile).map((o, i) => <Wiersz key={"z" + i} o={o} />)}
              <h3>Do tego wersetu odsyłają ({doo.length})</h3>
              {doo.length === 0 && <p className="muted">Brak odnośników do tego wersetu.</p>}
              {doo.slice(0, ile).map((o, i) => <Wiersz key={"d" + i} o={o} />)}
              {(z.length > ile || doo.length > ile) && <button className="btn" onClick={() => setIle((n) => n + 40)}>Pokaż więcej</button>}
              <p className="muted small">Źródło: OpenBible.info (CC BY 4.0), odnośniki z co najmniej 3 głosami; liczba przy odnośniku to głosy. Numeracja wersetów jak w Biblii Króla Jakuba, więc w niektórych miejscach (np. Ml 3–4, Jl 2–4, Ps z tytułami) może się nieco różnić od przekładu polskiego.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
