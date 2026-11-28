import { Outlet, useRouteLoaderData } from "react-router-dom";
import { Menu } from "lucide-react";
import { Logo } from "../../../components/Logo.jsx";
import { useAuth } from "../../auth/hooks/useAuth.js";
import { useSidebar } from "../hooks/useSidebar.js";
import { Sidebar } from "./Sidebar.jsx";

export function ChatLayout() {
  const { user, logout, status } = useAuth();
  const { conversations } = useRouteLoaderData("app");
  const { open, openSidebar, closeSidebar } = useSidebar();

  return (
    <div className="flex h-full overflow-hidden bg-base p-3 sm:p-4">
      <Sidebar
        user={user}
        conversations={conversations}
        open={open}
        onClose={closeSidebar}
        onLogout={logout}
        loggingOut={status === "loading"}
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
