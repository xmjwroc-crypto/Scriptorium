import { useEffect, useState } from "react";
import FontPicker from "./FontPicker";
import { stylCss } from "./kopiuj";
import {
  cssFamily, DEFAULTS, FONT_SUGGESTIONS, PANEL_LABELS, PAPER_LABELS, SCRIPT_LABELS, THEME_LABELS,
  type PanelKey, type Paper, type Script, type Settings, type Theme,
} from "./settings";

const SCRIPTS: Script[] = ["lat", "grc", "he"];
const PANELS: PanelKey[] = ["search", "analysis"];
const SAMPLE: Record<Script, string> = {
  lat: "Na początku Bóg stworzył niebo i ziemię.",
  grc: "Ἐν ἀρχῇ ἦν ὁ λόγος, καὶ ὁ λόγος ἦν πρὸς τὸν θεόν.",
  he: "בְּרֵאשִׁית בָּרָא אֱלֹהִים אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ",
};

type Props = {
  settings: Settings;
  onChange: (s: Settings) => void;
  onClose: () => void;
  cssFont: (s: Script, family: string) => string;
};

export default function SettingsDialog({ settings, onChange, onClose, cssFont }: Props) {
  const [testMsg, setTestMsg] = useState("");
  const [section, setSection] = useState<"look">("look");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const setDisplay = (sc: Script, patch: Partial<Settings["display"][Script]>) =>
    onChange({ ...settings, display: { ...settings.display, [sc]: { ...settings.display[sc], ...patch } } });
  const setExport = (sc: Script, patch: Partial<Settings["exportFonts"][Script]>) =>
    onChange({ ...settings, exportFonts: { ...settings.exportFonts, [sc]: { ...settings.exportFonts[sc], ...patch } } });

  const setPanel = (k: PanelKey, patch: Partial<Settings["panels"][PanelKey]>) =>
    onChange({ ...settings, panels: { ...settings.panels, [k]: { ...settings.panels[k], ...patch } } });

  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="Ustawienia">
        <div className="modal-head">
          <strong>Ustawienia</strong>
          <button className="btn" onClick={onClose} aria-label="Zamknij">✕</button>
        </div>
        <div className="modal-body">
          <nav className="modal-nav">
            <button className={`navitem ${section === "look" ? "on" : ""}`} onClick={() => setSection("look")}>Wygląd</button>
          </nav>
          <div className="modal-content">
            <h3>Motyw</h3>
            <p>
              <select
                className="btn"
                value={settings.theme}
                onChange={(e) => onChange({ ...settings, theme: e.target.value as Theme })}
                aria-label="Motyw programu"
              >
                {(Object.keys(THEME_LABELS) as Theme[]).map((k) => (
                  <option key={k} value={k}>{THEME_LABELS[k]}</option>
                ))}
              </select>
            </p>
            <h3>Tło okna tekstu</h3>
            <p>
              <select
                className="btn"
                value={settings.paper}
                onChange={(e) => onChange({ ...settings, paper: e.target.value as Paper })}
                aria-label="Tło okna tekstu"
              >
                {(Object.keys(PAPER_LABELS) as Paper[]).map((k) => (
                  <option key={k} value={k}>{PAPER_LABELS[k]}</option>
                ))}
              </select>
            </p>
            <p className="muted small">Tło działa w jasnym motywie; w ciemnym okno tekstu zostaje ciemne.</p>
            <h3>Słowo życia</h3>
            <p>
              <label>
                <input
                  type="checkbox"
                  checked={settings.slowoZycia}
                  onChange={(e) => onChange({ ...settings, slowoZycia: e.target.checked })}
                />{" "}
                Pokazuj w górnym pasku werset dnia (codziennie inny)
              </label>
            </p>
            <h3>Kopiowanie</h3>
            <p>
              <label>
                <input
                  type="checkbox"
                  checked={settings.copyRefs}
                  onChange={(e) => onChange({ ...settings, copyRefs: e.target.checked })}
                />{" "}
                Kopiuj z referencjami
              </label>
            </p>
            <p className="muted small">
              Po zaznaczeniu werset lub fragment skopiowany z okna tekstu dostanie na końcu odnośnik w formacie polskim,
              np. „(Mt 1,3-5)”.
            </p>
            <h3>Czcionki w oknie tekstu</h3>
            <table className="settings-table">
              <thead><tr><th>Pismo</th><th>Czcionka</th><th>Rozmiar</th><th>Kolor</th></tr></thead>
              <tbody>
                {SCRIPTS.map((sc) => (
                  <tr key={sc}>
                    <td>{SCRIPT_LABELS[sc]}</td>
                    <td>
                      <FontPicker value={settings.display[sc].family} preferred={FONT_SUGGESTIONS[sc]}
                        onChange={(v) => setDisplay(sc, { family: v })} />
                    </td>
                    <td>
                      <input type="number" min={8} max={72} value={settings.display[sc].size}
                        onChange={(e) => setDisplay(sc, { size: Math.max(8, Math.min(72, Number(e.target.value) || 8)) })} />
                    </td>
                    <td>
                      <input type="color" value={settings.display[sc].color}
                        onChange={(e) => setDisplay(sc, { color: e.target.value })} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="muted small">
              Nazwę czcionki wybierzesz z listy (przycisk ▾) albo wpiszesz ręcznie
              (kilka nazw oddziel przecinkami – użyta zostanie pierwsza dostępna).
            </p>

            <div className="preview">
              {SCRIPTS.map((sc) => (
                <div
                  key={sc}
                  dir={sc === "he" ? "rtl" : "ltr"}
                  style={{
                    fontFamily: cssFont(sc, settings.display[sc].family),
                    fontSize: settings.display[sc].size,
                    color: settings.display[sc].color,
                  }}
                >
                  {SAMPLE[sc]}
                </div>
              ))}
            </div>

            <h3>Okna wyszukiwania i analizy</h3>
            <table className="settings-table">
              <thead><tr><th>Okno</th><th>Czcionka</th><th>Rozmiar</th></tr></thead>
              <tbody>
                {PANELS.map((k) => (
                  <tr key={k}>
                    <td>{PANEL_LABELS[k]}</td>
                    <td>
                      <FontPicker value={settings.panels[k].family} preferred={FONT_SUGGESTIONS.lat}
                        onChange={(v) => setPanel(k, { family: v })} />
                    </td>
                    <td>
                      <input type="number" min={9} max={40} value={settings.panels[k].size}
                        onChange={(e) => setPanel(k, { size: Math.max(9, Math.min(40, Number(e.target.value) || 9)) })} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="muted small">
              Rozmiar dotyczy tekstu opisowego (znaczenia, morfologia, lista trafień). Hebrajski i grecki w tych oknach
              używają czcionek wybranych wyżej i skalują się razem z rozmiarem okna.
            </p>

            <h3>Czcionki do eksportu</h3>
            <p className="muted small">
              Jeśli Word po wklejeniu ignoruje czcionkę lub rozmiar, ustaw w nim: Plik → Opcje → Zaawansowane →
              Wycinanie, kopiowanie i wklejanie → „Wklejanie z innych programów”: Zachowaj formatowanie źródłowe
              (w „Ustawieniach…” odznacz „Dopasuj formatowanie wklejanych fragmentów i punktorów do dokumentu”).
            </p>
            <table className="settings-table">
              <thead><tr><th>Pismo</th><th>Czcionka</th><th>Rozmiar (pt)</th></tr></thead>
              <tbody>
                {SCRIPTS.map((sc) => (
                  <tr key={sc}>
                    <td>{SCRIPT_LABELS[sc]}</td>
                    <td>
                      <FontPicker value={settings.exportFonts[sc].family} preferred={FONT_SUGGESTIONS[sc]}
                        onChange={(v) => setExport(sc, { family: v })} />
                    </td>
                    <td>
                      <input type="number" min={6} max={72} value={settings.exportFonts[sc].size}
                        onChange={(e) => setExport(sc, { size: Math.max(6, Math.min(72, Number(e.target.value) || 6)) })} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              <button className="btn" onClick={async () => {
                const fam = (sc: Script, f: string) => cssFamily(f, sc === "he" ? '"Scriptorium Hebrew", serif' : sc === "grc" ? '"Scriptorium Greek", serif' : "serif").replace(/"/g, "'");
                const st = (sc: Script) => stylCss(fam(sc, settings.exportFonts[sc].family), settings.exportFonts[sc].size);
                const html = `<meta charset="utf-8"><p><span style="${st("lat")}">Na początku było Słowo. </span><span style="${st("grc")}">Ἐν ἀρχῇ ἦν ὁ λόγος. </span><span dir="rtl" style="${st("he")}">בְּרֵאשִׁית בָּרָא אֱלֹהִים</span></p>`;
                const text = "Na początku było Słowo. Ἐν ἀρχῇ ἦν ὁ λόγος. בְּרֵאשִׁית בָּרָא אֱלֹהִים";
                try {
                  await navigator.clipboard.write([new ClipboardItem({ "text/html": new Blob([html], { type: "text/html" }), "text/plain": new Blob([text], { type: "text/plain" }) })]);
                  setTestMsg("Skopiowano próbkę. Wklej ją do Worda (Ctrl+V).");
                } catch (e) { setTestMsg("Nie udało się skopiować próbki: " + String(e)); }
              }}>Skopiuj próbkę do schowka</button>{" "}
              <span className="muted small">{testMsg}</span>
            </p>
            <p className="muted small">
              Te czcionki i rozmiary są używane przy kopiowaniu tekstu z okna czytania (np. do Worda): grecki, hebrajski
              i polski mogą mieć różne kroje. Tekst jest zawsze w standardzie <strong>Unicode (UTF-8)</strong>, bez dawnych
              czcionek z własnym kodowaniem (typu Bwhebb). Wklejony do Notatnika tekst nie ma formatowania, tylko do
              programów, które je obsługują.
            </p>

            <div className="modal-foot">
              <button className="btn" onClick={() => onChange(DEFAULTS)}>Przywróć domyślne</button>
              <button className="btn on" onClick={onClose}>Gotowe</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
