import { useMemo } from "react";
import { useRouteLoaderData } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth.js";

/** Data the dashboard needs: greeting name, recent chats and sign out.
 * @returns {{firstName: string, recent: Array, lastChatPath: string, logout: Function, loggingOut: boolean}} Home state.
 * @throws {never} Does not throw.
 */
export function useHome() {
  const { user, logout, status } = useAuth();
  const { conversations } = useRouteLoaderData("app");

  const firstName = useMemo(() => user?.name?.trim().split(/\s+/)[0] || "there", [user?.name]);
  const recent = conversations.slice(0, 3);
  const lastChatPath = recent.length ? `/chat/${recent[0].id}` : "/chat";

  return { firstName, recent, lastChatPath, logout, loggingOut: status === "loading" };
}
