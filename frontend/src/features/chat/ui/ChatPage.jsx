import { useLoaderData, useParams } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth.js";
import { useChat } from "../hooks/useChat.js";
import { ChatInput } from "./ChatInput.jsx";
import { EmptyState } from "./EmptyState.jsx";
import { MessageList } from "./MessageList.jsx";

export function ChatPage() {
  const initialMessages = useLoaderData();
  const { conversationId } = useParams();
  const { user } = useAuth();
  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";
  const { messages, sending, error, send } = useChat(conversationId, initialMessages);

  return (
    <section className="panel flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl">
      {messages.length ? <MessageList messages={messages} /> : <EmptyState firstName={firstName} />}
      {error && <p role="alert" className="px-4 pb-2 text-center text-sm text-red-300 sm:px-8">{error}</p>}
      <ChatInput onSend={send} sending={sending} />
    </section>
  );
}
