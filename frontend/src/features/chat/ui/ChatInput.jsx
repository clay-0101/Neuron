import { ArrowUp } from "lucide-react";

/** UI only. Add your own state and send handler here later. */
export function ChatInput() {
  return (
    <div className="px-4 pb-4 sm:px-8 sm:pb-6">
      <div className="mx-auto flex max-w-3xl items-end gap-2 rounded-3xl border border-line bg-white/[0.03] p-2 pl-5 focus-within:border-white/30">
        <textarea
          rows={1}
          placeholder="Message Neuron…"
          aria-label="Message"
          className="thin-scroll max-h-[200px] flex-1 resize-none bg-transparent py-2.5 text-[15px] text-white outline-none placeholder:text-white/35"
        />
        <button
          type="button"
          aria-label="Send message"
          className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-black"
        >
          <ArrowUp size={18} />
        </button>
      </div>
    </div>
  );
}
