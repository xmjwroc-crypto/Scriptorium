import { useEffect } from "react";
import type { Wydanie } from "./dziennikZmian";

type Props = { wydania: Wydanie[]; wersja: string; onClose: () => void };

export default function CoNowego({ wydania, wersja, onClose }: Props) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);
  return (
    <div className="modal-back" onClick={onClose} role="presentation">
      <div className="modal conowego" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Co nowego">
        <div className="modal-head">
          <strong>Co nowego w Scriptorium {wersja}</strong>
          <button className="btn" onClick={onClose}>Zamknij</button>
        </div>
        <div className="about-body">
          {wydania.length === 0 && <p className="muted">Brak opisu zmian dla tej wersji.</p>}
          {wydania.map((w) => (
            <section key={w.wersja}>
              <h3>Wersja {w.wersja} <span className="muted">· {w.data}</span></h3>
              <ul className="conowego-list">
                {w.punkty.map((p) => <li key={p}>{p}</li>)}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
