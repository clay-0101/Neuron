import { NavLink, Link } from "react-router-dom";
import { LogOut, MessageSquare, Plus, Trash2, X } from "lucide-react";
import { Logo } from "../../../components/Logo.jsx";
const getId = (item) => item.id;

function Avatar({ name }) {
  const initials =
    name?.trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join("").toUpperCase() || "N";
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/10 text-xs font-semibold">
      {initials}
    </span>
  );
}

function HistoryItem({ conversation, onDelete, deleting }) {
  return (
    <div className="group flex items-center gap-1">
      <NavLink
        end
        to={`/chat/${getId(conversation)}`}
        title={conversation.title}
        className={({ isActive }) =>
          `flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors ${
            isActive ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/5 hover:text-white"
          }`
        }
      >
        <MessageSquare size={15} className="shrink-0" />
        <span className="truncate">{conversation.title}</span>
      </NavLink>
      {onDelete && (
        <button
          type="button"
          onClick={() => onDelete(conversation)}
          disabled={deleting}
          aria-label={`Delete ${conversation.title}`}
          title="Delete chat"
          className="grid size-8 shrink-0 place-items-center rounded-lg text-dim opacity-100 transition hover:bg-red-500/15 hover:text-red-300 disabled:opacity-40 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
        >
          <Trash2 size={15} />
        </button>
      )}
    </div>
  );
}

export function Sidebar({
  user,
  conversations,
  open,
  onClose,
  onLogout,
  loggingOut,
  onDeleteConversation,
  deletingConversationId,
  deleteError,
}) {
  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
        />
      )}
      <aside
        className={`panel fixed inset-y-3 left-3 z-40 flex w-72 flex-col rounded-3xl p-4 transition-transform duration-200 sm:inset-y-4 sm:left-4 lg:static lg:z-10 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-[110%]"
        }`}
      >
        <div className="mb-4 flex items-center justify-between px-1">
          <Link to="/" aria-label="Home"><Logo className="text-base" /></Link>
          <button type="button" onClick={onClose} aria-label="Close menu" className="text-dim hover:text-white lg:hidden">
            <X size={18} />
          </button>
        </div>

        <Link
          to="/chat"
          className="mb-5 flex items-center gap-2 rounded-xl bg-white px-3 py-2.5 text-sm font-medium text-black transition hover:bg-white/90"
        >
          <Plus size={16} /> New chat
        </Link>

        <p className="mb-2 px-3 text-[11px] font-medium uppercase tracking-wider text-dim">History</p>
        <nav className="thin-scroll -mx-1 flex-1 space-y-0.5 overflow-y-auto px-1" aria-label="Chat history">
          {conversations.length ? (
            conversations.map((c) => (
              <HistoryItem
                key={getId(c)}
                conversation={c}
                onDelete={onDeleteConversation}
                deleting={Boolean(deletingConversationId)}
              />
            ))
          ) : (
            <p className="px-3 text-sm text-dim">No conversations yet.</p>
          )}
          {deleteError && <p role="alert" className="px-3 py-2 text-xs text-red-300">{deleteError}</p>}
        </nav>

        <div className="mt-4 flex items-center gap-3 border-t border-line pt-4">
          <Avatar name={user.name} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs text-dim">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            disabled={loggingOut}
            aria-label="Sign out"
            title="Sign out"
            className="grid size-9 place-items-center rounded-full text-dim transition hover:bg-white/10 hover:text-white disabled:opacity-50"
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>
    </>
  );
}
