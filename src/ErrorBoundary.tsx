import { Component, useEffect, useState, type ReactNode } from "react";

// Zamiast białego ekranu pokazuje treść błędu (przydatne przy zgłaszaniu problemów).
function Report({ msg }: { msg: string }) {
  return (
    <div className="fatal">
      <h2>Program napotkał błąd</h2>
      <p>Zrób zrzut ekranu tego okna i prześlij autorowi programu.</p>
      <pre style={{ whiteSpace: "pre-wrap", fontSize: 12 }}>{msg}</pre>
    </div>
  );
}

class Boundary extends Component<{ children: ReactNode }, { err: string | null }> {
  state = { err: null as string | null };
  static getDerivedStateFromError(e: unknown) {
    const x = e as Error;
    return { err: `${x?.name ?? "Error"}: ${x?.message ?? String(e)}\n${(x?.stack ?? "").split("\n").slice(0, 8).join("\n")}` };
  }
  render() { return this.state.err ? <Report msg={this.state.err} /> : this.props.children; }
}

export default function ErrorBoundary({ children }: { children: ReactNode }) {
  const [late, setLate] = useState<string | null>(null);
  useEffect(() => {
    const onErr = (e: ErrorEvent) => setLate(`${e.message}\n${e.filename}:${e.lineno}`);
    const onRej = (e: PromiseRejectionEvent) => setLate(`Nieobsłużony błąd: ${String(e.reason?.stack ?? e.reason)}`);
    window.addEventListener("error", onErr);
    window.addEventListener("unhandledrejection", onRej);
    return () => { window.removeEventListener("error", onErr); window.removeEventListener("unhandledrejection", onRej); };
  }, []);
  if (late) return <Report msg={late} />;
  return <Boundary>{children}</Boundary>;
}
