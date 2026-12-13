import { useState } from "react";
import { CAT_TITLE, UNITS, fmtUnit, moneyLines, parseQuery, type Cat } from "./miaryData";

const CATS: Cat[] = ["dl", "wa", "su", "pl", "mo"];
const WAGE_KEY = "biblia.dniowka";

export default function Miary() {
  const [q, setQ] = useState("2 talenty");
  const [wage, setWage] = useState<number>(() => {
    try { const v = parseFloat(localStorage.getItem(WAGE_KEY) ?? ""); return v > 0 ? v : 200; } catch { return 200; }
  });
  const res = parseQuery(q);

  return (
    <div className="miary">
      <div className="miary-calc">
        <label className="miary-q">
          <span>Przelicz (wpisz liczbę i jednostkę):</span>
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="np. 2 talenty, 300 łokci, 5 efa, 30 srebrników"
            list="miary-list"
            autoFocus
            spellCheck={false}
          />
          <datalist id="miary-list">
            {UNITS.map((u) => <option key={u.id} value={`1 ${u.name.replace(/ \(.*$/, "")}`} />)}
          </datalist>
        </label>
        <label className="miary-wage">
          <span>Dniówka (zł):</span>
          <input
            type="number" min={0} value={wage}
            onChange={(e) => {
              const v = parseFloat(e.target.value) || 0;
              setWage(v);
              try { localStorage.setItem(WAGE_KEY, String(v)); } catch { /* ignoruj */ }
            }}
          />
        </label>
      </div>

      <div className="miary-res">
        {"error" in res ? (
          <p className="muted">{res.error}</p>
        ) : (
          res.units.map((u) => (
            <div key={u.id} className="miary-card">
              <div className="muted small">{res.n.toLocaleString("pl-PL")} × {u.name} <span>({u.ref})</span></div>
              {u.cat === "mo" ? (
                <>
                  <div className="miary-big">{moneyLines(u, res.n, wage)[0]}</div>
                  <ul>{moneyLines(u, res.n, wage).slice(1).map((l, i) => <li key={i}>{l}</li>)}</ul>
                </>
              ) : (
                <div className="miary-big">≈ {fmtUnit(u, res.n)}</div>
              )}
              {u.note && <div className="muted small">{u.note}</div>}
            </div>
          ))
        )}
      </div>

      <p className="muted small">
        Wartości są przybliżone. Zależą od epoki i regionu, a źródła podają różne liczby. Przeliczenie monet na złotówki
        to tylko orientacyjne porównanie siły nabywczej (denar = dniówka robotnika, Mt 20,2); dniówkę możesz zmienić.
        Kliknij wiersz tabeli, aby wstawić jednostkę do pola.
      </p>

      {CATS.map((c) => (
        <section key={c}>
          <h3>{CAT_TITLE[c]}</h3>
          <table className="miary-table">
            <thead>
              <tr>
                <th>Jednostka</th>
                <th>Dziś (ok.)</th>
                <th>Relacja</th>
                <th>Przykład</th>
              </tr>
            </thead>
            <tbody>
              {UNITS.filter((u) => u.cat === c).map((u) => (
                <tr key={u.id} onClick={() => setQ(`1 ${u.name.replace(/ \(.*$/, "").replace(/ \/.*$/, "")}`)} title={u.note ?? ""}>
                  <td><strong>{u.name}</strong></td>
                  <td>{c === "mo" ? `${fmtUnit(u, 1)} (≈ ${(u.val * 3.9).toLocaleString("pl-PL", { maximumSignificantDigits: 3 })} g Ag)` : fmtUnit(u, 1)}</td>
                  <td>{u.rel}</td>
                  <td>{u.ref}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </div>
  );
}
