// Własne nazwy przekładów (wyświetlane zamiast długich nazw z paczki). Klucz: skrót przekładu.
const KEY = "biblia.nazwy";

export function wczytajNazwy(): Record<string, string> {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    if (!v || typeof v !== "object" || Array.isArray(v)) return {};
    return Object.fromEntries(Object.entries(v as Record<string, unknown>).filter(([, n]) => typeof n === "string" && n.trim())) as Record<string, string>;
  } catch { return {}; }
}

export function zapiszNazwy(n: Record<string, string>) {
  try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* tylko w tej sesji */ }
}
