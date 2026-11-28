import { Link } from "react-router-dom";
import { LogOut } from "lucide-react";

/** Small mono nav on the left, sign out on the right. */
export function HomeNav({ onLogout, busy }) {
  return (
    <header className="flex items-start justify-between font-mono text-[11px] uppercase tracking-wider">
      <nav className="flex flex-col gap-1.5" aria-label="Main">
        <Link to="/" className="text-accent">.home</Link>
        <Link to="/chat" className="text-white/80 hover:text-white">.chat</Link>
      </nav>
      <button
        type="button"
        onClick={onLogout}
        disabled={busy}
        className="flex items-center gap-2 text-white/60 transition hover:text-white disabled:opacity-50"
      >
        <LogOut size={14} /> sign out
      </button>
    </header>
  );
}
