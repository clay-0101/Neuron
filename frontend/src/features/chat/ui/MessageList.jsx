import { MessageBubble } from "./MessageBubble.jsx";

export function MessageList({ messages }) {
  return (
    <div className="thin-scroll flex-1 overflow-y-auto px-4 py-6 sm:px-8">
      <ul className="mx-auto flex max-w-3xl flex-col gap-5">
        {messages.map((message, index) => (
          <MessageBubble key={index} message={message} />
        ))}
      </ul>
    </div>
  );
}
