import { createBrowserRouter, redirect } from "react-router-dom";
import { store } from "../features/auth/state/store.js";
import { restoreSession } from "../features/auth/api/session.js";
import { staticConversations, staticMessages } from "../features/chat/data/staticChats.js";
import { LoginPage } from "../features/auth/ui/LoginPage.jsx";
import { RegisterPage } from "../features/auth/ui/RegisterPage.jsx";
import { ChatLayout } from "../features/chat/ui/ChatLayout.jsx";
import { HomePage } from "../features/home/ui/HomePage.jsx";
import { RequireAuth } from "../components/RequireAuth.jsx";
import { ChatPage } from "../features/chat/ui/ChatPage.jsx";
import { RouteError } from "../components/RouteError.jsx";

const NO_MESSAGES = [];

async function guestLoader() {
  if (await restoreSession(store)) return redirect("/");
  return null;
}

async function appLoader() {
  if (!(await restoreSession(store))) return redirect("/login");
  // TODO: replace with your conversations API call.
  return { conversations: staticConversations };
}

async function newChatLoader() {
  if (!(await restoreSession(store))) return redirect("/login");
  return NO_MESSAGES;
}

async function chatLoader({ params }) {
  if (!(await restoreSession(store))) return redirect("/login");
  // TODO: replace with your messages API call.
  return staticMessages[params.conversationId] ?? NO_MESSAGES;
}

export const router = createBrowserRouter([
  { path: "/login", loader: guestLoader, element: <LoginPage />, errorElement: <RouteError /> },
  { path: "/register", loader: guestLoader, element: <RegisterPage />, errorElement: <RouteError /> },
  {
    path: "/",
    id: "app",
    loader: appLoader,
    element: <RequireAuth />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <HomePage /> },
      {
        path: "chat",
        element: <ChatLayout />,
        children: [
          { index: true, loader: newChatLoader, element: <ChatPage /> },
          { path: ":conversationId", loader: chatLoader, element: <ChatPage /> },
        ],
      },
    ],
  },
  { path: "*", loader: () => redirect("/") },
]);
