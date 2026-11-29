import { useAutoScroll } from "../hooks/useAutoScroll.js";
import { MessageBubble } from "./MessageBubble.jsx";

export function MessageList({ messages }) {
  const endRef = useAutoScroll(messages);

  return (
    <div ref={endRef} className="thin-scroll min-h-0 flex-1 overflow-y-auto px-4 py-6 pb-8 sm:px-8">
      <ul className="mx-auto flex max-w-3xl flex-col gap-5">
        {messages.map((message, index) => (
          <MessageBubble key={index} message={message} />
        ))}
      </ul>
    </div>
  );
}
