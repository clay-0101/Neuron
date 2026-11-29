import { useState } from "react";
import { Outlet, useNavigate, useParams, useRevalidator, useRouteLoaderData } from "react-router-dom";
import { Menu } from "lucide-react";
import { Logo } from "../../../components/Logo.jsx";
import { store } from "../../auth/state/store.js";
import { useAuth } from "../../auth/hooks/useAuth.js";
import { deleteConversation } from "../api/conversationApi.js";
import { useSidebar } from "../hooks/useSidebar.js";
import { Sidebar } from "./Sidebar.jsx";

export function ChatLayout() {
  const { user, logout, status } = useAuth();
  const { conversations } = useRouteLoaderData("app");
  const { open, openSidebar, closeSidebar } = useSidebar();
  const navigate = useNavigate();
  const { conversationId } = useParams();
  const { revalidate } = useRevalidator();
  const [deletingConversationId, setDeletingConversationId] = useState(null);
  const [deleteError, setDeleteError] = useState(null);

  async function handleDeleteConversation(conversation) {
    if (deletingConversationId) return;
    const confirmed = window.confirm(`Delete "${conversation.title}" and all its messages?`);
    if (!confirmed) return;

    setDeletingConversationId(conversation.id);
    setDeleteError(null);
    try {
      await deleteConversation(store, conversation.id);
      if (conversationId === conversation.id) {
        await navigate("/chat", { replace: true });
      }
      revalidate();
    } catch (error) {
      setDeleteError(error.message || "Could not delete this conversation. Please try again.");
    } finally {
      setDeletingConversationId(null);
    }
  }

  return (
    <div className="flex h-full overflow-hidden bg-base p-3 sm:p-4">
      <Sidebar
        user={user}
        conversations={conversations}
        open={open}
        onClose={closeSidebar}
        onLogout={logout}
        loggingOut={status === "loading"}
        onDeleteConversation={handleDeleteConversation}
        deletingConversationId={deletingConversationId}
        deleteError={deleteError}
      />

      <div className="flex min-w-0 flex-1 flex-col lg:pl-4">
        <header className="mb-3 flex items-center gap-3 lg:hidden">
          <button
            type="button"
            onClick={openSidebar}
            aria-label="Open menu"
            className="panel grid size-10 place-items-center rounded-full"
          >
            <Menu size={18} />
          </button>
          <Logo />
        </header>
        <Outlet />
      </div>
    </div>
  );
}
