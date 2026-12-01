import { useLoaderData, useParams } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth.js";
import { useChat } from "../hooks/useChat.js";
import { ChatInput } from "./ChatInput.jsx";
import { EmptyState } from "./EmptyState.jsx";
import { MessageList } from "./MessageList.jsx";
import { LimitModal } from "./LimitModal.jsx"; // NEW

export function ChatPage() {
  const initialMessages = useLoaderData();
  const { conversationId } = useParams();
  const { user } = useAuth();
  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";
  const { messages, sending, error, send, usage, limitReached, closeLimit } =
    useChat(conversationId, initialMessages);

  // NEW: percentage of the daily limit used so far
  const percent = usage ? Math.min(100, (usage.used / usage.limit) * 100) : 0;

  return (
    <section className="panel flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl">
      {messages.length ? <MessageList messages={messages} /> : <EmptyState firstName={firstName} />}
      {error && <p role="alert" className="px-4 pb-2 text-center text-sm text-red-300 sm:px-8">{error}</p>}

      {/* NEW: warning banner once 90% of the limit is used */}
      {percent >= 90 && !limitReached && (
        <p className="px-4 pb-2 text-center text-sm text-yellow-300 sm:px-8">
          You have used {Math.round(percent)}% of your daily limit
        </p>
      )}

      <ChatInput onSend={send} sending={sending} />

      {/* NEW: popup shown when the limit is fully used */}
      {limitReached && <LimitModal onClose={closeLimit} />}
    </section>
  );
}