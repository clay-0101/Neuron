import { Link } from "react-router-dom";
import { MessageSquarePlus } from "lucide-react";
import { useHome } from "../hooks/useHome.js";
import { HeroCard } from "./HeroCard.jsx";
import { HomeNav } from "./HomeNav.jsx";
import { RecentChats } from "./RecentChats.jsx";

export function HomePage() {
  const { firstName, recent, lastChatPath, logout, loggingOut } = useHome();

  return (
    <main className="min-h-full bg-base p-3 sm:p-5">
      <div className="relative grid min-h-[calc(100vh-1.5rem)] gap-3 overflow-hidden rounded-[32px] bg-black sm:min-h-[calc(100vh-2.5rem)] lg:grid-cols-[minmax(320px,400px)_1fr]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 -right-32 size-[560px] rounded-full bg-accent/40 blur-[140px]"
        />

        <HeroCard />

        <section className="relative flex flex-col px-3 py-6 sm:px-8 lg:py-8 lg:pr-10">
          <HomeNav onLogout={logout} busy={loggingOut} />

          <div className="my-auto max-w-2xl py-12">
            <h1 className="font-mono text-3xl uppercase leading-snug tracking-wide sm:text-[34px]">
              Welcome back, {firstName}. Let&apos;s think something through.
            </h1>
            <p className="mt-5 max-w-md text-sm leading-6 text-white/55">
              Ask questions, shape ideas and pick up where you left off, all in one calm workspace.
            </p>

            <div className="mt-8 flex flex-wrap gap-3 font-mono text-xs uppercase tracking-wide">
              <Link
                to="/chat"
                className="inline-flex items-center gap-2 bg-accent px-5 py-3 font-medium text-white transition hover:brightness-110"
              >
                <MessageSquarePlus size={15} /> .start new chat
              </Link>
              <Link
                to={lastChatPath}
                className="inline-flex items-center border border-white/10 bg-white/[0.04] px-5 py-3 text-white/80 transition hover:bg-white/[0.08]"
              >
                .continue last chat
              </Link>
            </div>

            <RecentChats items={recent} />
          </div>
        </section>
      </div>
    </main>
  );
}
