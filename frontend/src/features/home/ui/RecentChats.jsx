import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

/** Compact list of the latest conversations. */
export function RecentChats({ items }) {
  if (!items.length) return null;

  return (
    <section aria-labelledby="recent-title" className="mt-14">
      <h3 id="recent-title" className="mb-3 font-mono text-[11px] uppercase tracking-wider text-white/40">
        .recent conversations
      </h3>
      <ul className="grid gap-2 sm:grid-cols-3">
        {items.map((chat) => (
          <li key={chat.id}>
            <Link
              to={`/chat/${chat.id}`}
              className="group flex h-full items-start justify-between gap-3 rounded-xl border border-line bg-white/[0.03] p-4 text-sm text-white/80 transition hover:border-white/25 hover:bg-white/[0.06]"
            >
              <span className="line-clamp-2">{chat.title}</span>
              <ArrowUpRight size={15} className="mt-0.5 shrink-0 text-white/40 transition group-hover:text-white" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
