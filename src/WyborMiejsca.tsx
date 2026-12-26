import { useEffect, useMemo, useState } from "react";
import type Database from "@tauri-apps/plugin-sql";

type Book = { id: number; short_pl: string; name_pl: string; testament?: string };

type Props = {
  start?: "book" | "chapter" | "verse";
  db: Database | null;
  books: Book[];
  bookId: number;
  chapter: number;
  verse: number;
  psaId: number | null;
  onPick: (bookId: number, chapter: number, verse: number) => void;
  onClose: () => void;
};

const TEST: Record<string, string> = { OT: "Stary Testament", NT: "Nowy Testament", AP: "Apokryfy" };

// Okno "Wybór miejsca": księga, rozdział i werset w jednym widoku (siatki liczb)
export default function WyborMiejsca({ start = "book", db, books, bookId, chapter, verse, psaId, onPick, onClose }: Props) {
  const [step, setStep] = useState<"book" | "chapter" | "verse">(start);
  const [b, setB] = useState(bookId);
  const [ch, setCh] = useState(chapter);
  const [chCount, setChCount] = useState(0);
  const [vCount, setVCount] = useState(0);
  const [q, setQ] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    if (step === "book" || !db) return;
    if (b === psaId) { setChCount(150); return; }
    db.select<{ m: number }[]>("SELECT MAX(chapter) AS m FROM verses WHERE book_id = $1", [b])
      .then((r) => setChCount(r[0]?.m ?? 1)).catch(() => setChCount(1));
  }, [step, b, db, psaId]);

  useEffect(() => {
    if (step !== "verse" || !db) return;
    db.select<{ m: number }[]>("SELECT MAX(verse) AS m FROM verses WHERE book_id = $1 AND chapter = $2", [b, ch])
      .then((r) => setVCount(r[0]?.m ?? 1)).catch(() => setVCount(1));
  }, [step, b, ch, db]);

  const groups = useMemo(() => {
    const f = q.trim().toLowerCase();
    const list = f ? books.filter((x) => x.name_pl.toLowerCase().includes(f) || x.short_pl.toLowerCase().includes(f)) : books;
    // warianty i dodatki umieszczamy obok księgi, do której należą (jak w Biblii katolickiej)
    const KOTWICA: Record<string, [string, number]> = {
      "Tb (S)": ["Tb", 0.1], "Joz (A)": ["Joz", 0.1], "Sdz (A)": ["Sdz", 0.1],
      "Prolog Syr": ["Syr", -0.1], "Lst Jr": ["Ba", 0.1], "Zuz": ["Dn", 0.1], "Bel": ["Dn", 0.2],
    };
    const ordOf = (s: string) => books.findIndex((y) => y.short_pl === s);
    const klucz = (x: Book) => { const a = KOTWICA[x.short_pl]; const i = a ? ordOf(a[0]) : -1; return i >= 0 ? i + a[1] : books.indexOf(x); };
    const m = new Map<string, Book[]>();
    for (const x of [...list].sort((p, q) => klucz(p) - klucz(q))) {
      const tst = x.testament === "DC" ? "OT" : x.testament; // księgi deuterokanoniczne należą do ST (jak w Biblii katolickiej)
      const k = tst && TEST[tst] ? tst : "AP";
      m.set(k, [...(m.get(k) ?? []), x]);
    }
    return ["OT", "NT", "AP"].filter((k) => m.has(k)).map((k) => [k, m.get(k)!] as const);
  }, [books, q]);

  const cur = books.find((x) => x.id === b);
  const nums = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal wybor" role="dialog" aria-modal="true" aria-label="Wybór miejsca">
        <div className="modal-head">
          <span className="wybor-path">
            <button className={`crumb ${step === "book" ? "on" : ""}`} onClick={() => setStep("book")}>Księga</button>
            {step !== "book" && <>› <button className={`crumb ${step === "chapter" ? "on" : ""}`} onClick={() => setStep("chapter")}>{cur?.name_pl}</button></>}
            {step === "verse" && <>› <span className="crumb on">rozdział {ch}</span></>}
          </span>
          <button className="btn" onClick={onClose} aria-label="Zamknij">✕</button>
        </div>
        <div className="wybor-body">
          {step === "book" && (
            <>
              <input className="wybor-q" autoFocus placeholder="Szukaj księgi (np. Mt, Rdz, Psalmy)…" value={q} onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && groups.length && groups[0][1].length) { setB(groups[0][1][0].id); setStep("chapter"); } }} />
              {groups.map(([k, list]) => (
                <div key={k}>
                  <h4>{TEST[k]}</h4>
                  <div className="wgrid books">
                    {list.map((x) => (
                      <button key={x.id} className={`wcell ${x.id === bookId ? "on" : ""}`} title={x.name_pl}
                        onClick={() => { setB(x.id); setStep("chapter"); }}>
                        <b>{x.short_pl}</b><span>{x.name_pl}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </>
          )}
          {step === "chapter" && (
            <>
              <h4>Rozdział</h4>
              <div className="wgrid nums">
                {nums(chCount || 1).map((n) => (
                  <button key={n} className={`wcell num ${b === bookId && n === chapter ? "on" : ""}`}
                    onClick={() => { setCh(n); setStep("verse"); }}>{n}</button>
                ))}
              </div>
              <p className="muted small"><button className="linkbtn" onClick={() => onPick(b, 1, 1)}>Przejdź do początku księgi</button></p>
            </>
          )}
          {step === "verse" && (
            <>
              <h4>Werset</h4>
              <div className="wgrid nums">
                {nums(vCount || 1).map((n) => (
                  <button key={n} className={`wcell num ${b === bookId && ch === chapter && n === verse ? "on" : ""}`}
                    onClick={() => onPick(b, ch, n)}>{n}</button>
                ))}
              </div>
              <p className="muted small"><button className="linkbtn" onClick={() => onPick(b, ch, 1)}>Cały rozdział {ch}</button></p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
