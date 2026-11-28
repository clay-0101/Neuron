import { Link, Navigate } from "react-router-dom";
import { Logo, LogoMark } from "../../../components/Logo.jsx";
import { useAuth } from "../hooks/useAuth.js";

/** Split screen: brand artwork on the left, form card on the right. */
export function AuthLayout({ title, switchLabel, switchTo, children }) {
  const { user } = useAuth();
  if (user) return <Navigate to="/" replace />;

  return (
    <main className="grid min-h-full bg-black lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden overflow-hidden lg:block">
        <Logo className="absolute left-10 top-9 z-10 text-lg" />
        <div className="absolute inset-y-0 left-1/2 w-px bg-white/10" />
        <div className="absolute inset-x-0 top-1/2 h-px bg-white/10" />
        <svg className="absolute inset-0 h-full w-full text-white/10" preserveAspectRatio="none" aria-hidden="true">
          <line x1="0" y1="0" x2="100%" y2="100%" stroke="currentColor" />
          <line x1="0" y1="100%" x2="100%" y2="0" stroke="currentColor" />
        </svg>
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white">
          <LogoMark size={120} />
        </div>
        <p className="absolute bottom-8 left-10 text-xs text-dim">© Neuron {new Date().getFullYear()}</p>
      </section>

      <section className="flex min-h-full flex-col p-4 lg:p-6">
        <div className="relative flex flex-1 flex-col justify-center rounded-3xl border border-line bg-gradient-to-b from-white/[0.06] to-white/[0.02] px-7 py-10 sm:px-12">
          <Link to={switchTo} className="absolute right-7 top-7 text-xs text-white/80 hover:text-white">
            {switchLabel}
          </Link>
          <Logo className="absolute left-7 top-7 lg:hidden" />
          <div className="mx-auto w-full max-w-md">
            <h1 className="mb-12 text-6xl font-normal tracking-tight">{title}</h1>
            {children}
          </div>
        </div>
      </section>
    </main>
  );
}
