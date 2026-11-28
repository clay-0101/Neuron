import { useLoaderData } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth.js";
import { ChatInput } from "./ChatInput.jsx";
import { EmptyState } from "./EmptyState.jsx";
import { MessageList } from "./MessageList.jsx";

export function ChatPage() {
  const messages = useLoaderData();
  const { user } = useAuth();
  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";

  return (
    <section className="panel flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl">
      {messages.length ? <MessageList messages={messages} /> : <EmptyState firstName={firstName} />}
      <ChatInput />
    </section>
  );
}
