import { useState } from "react";
import { ArrowUp } from "lucide-react";

export function ChatInput({ onSend, sending }) {
  const [content, setContent] = useState("");

  function submit(event) {
    event.preventDefault();
    if (!content.trim() || sending) return;
    onSend(content);
    setContent("");
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      submit(event);
    }
  }

  return (
    <form onSubmit={submit} className="px-4 pb-4 sm:px-8 sm:pb-6">
      <div className="mx-auto flex max-w-3xl items-end gap-2 rounded-3xl border border-line bg-white/[0.03] p-2 pl-5 focus-within:border-white/30">
        <textarea
          rows={1}
          value={content}
          onChange={(event) => setContent(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message Neuron…"
          aria-label="Message"
          className="thin-scroll max-h-[200px] flex-1 resize-none bg-transparent py-2.5 text-[15px] text-white outline-none placeholder:text-white/35"
        />
        <button
          type="submit"
          aria-label="Send message"
          disabled={!content.trim() || sending}
          className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-black disabled:opacity-50"
        >
          <ArrowUp size={18} />
        </button>
      </div>
    </form>
  );
}
