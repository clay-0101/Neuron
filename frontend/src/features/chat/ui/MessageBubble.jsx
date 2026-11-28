export function MessageBubble({ message }) {
  const isUser = message.role === "user";

  return (
    <li className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed ${
          isUser ? "bg-white text-black" : "border border-line bg-white/[0.04] text-white"
        }`}
      >
        {message.content}
      </div>
    </li>
  );
}
