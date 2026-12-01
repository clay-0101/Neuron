import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { LogoMark } from "../../../components/Logo.jsx"; // NEW

const markdownComponents = {
  h1: ({ children }) => <h1 className="mb-3 text-xl font-semibold text-white">{children}</h1>,
  h2: ({ children }) => <h2 className="mb-2 text-lg font-semibold text-white">{children}</h2>,
  h3: ({ children }) => <h3 className="mb-2 text-base font-semibold text-white">{children}</h3>,
  h4: ({ children }) => <h4 className="mb-2 font-semibold text-white">{children}</h4>,
  h5: ({ children }) => <h5 className="mb-2 font-semibold text-white">{children}</h5>,
  h6: ({ children }) => <h6 className="mb-2 font-semibold text-white">{children}</h6>,
  p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
  ul: ({ children }) => <ul className="mb-3 list-disc space-y-1 pl-5 last:mb-0">{children}</ul>,
  ol: ({ children }) => <ol className="mb-3 list-decimal space-y-1 pl-5 last:mb-0">{children}</ol>,
  li: ({ children }) => <li>{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-3 border-l-2 border-white/30 pl-3 text-white/70">{children}</blockquote>
  ),
  pre: ({ children }) => (
    <pre className="my-3 overflow-x-auto rounded-lg bg-black/30 p-3 font-mono text-sm">{children}</pre>
  ),
  code: ({ className, children }) => (
    <code className={className ? "font-mono" : "rounded bg-black/20 px-1 py-0.5 font-mono text-[0.9em]"}>
      {children}
    </code>
  ),
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noreferrer" className="underline underline-offset-2">
      {children}
    </a>
  ),
  table: ({ children }) => (
    <div className="my-3 max-w-full overflow-x-auto">
      <table className="border-collapse text-left">{children}</table>
    </div>
  ),
  th: ({ children }) => <th className="border border-white/20 px-3 py-2 font-semibold">{children}</th>,
  td: ({ children }) => <td className="border border-white/20 px-3 py-2">{children}</td>,
  hr: () => <hr className="my-3 border-white/20" />,
};

export function MessageBubble({ message }) {
  const isUser = message.role === "user";
  // animated Neuron logo 
  if (!isUser && !message.content) {
    return (
      <li className="flex justify-start" aria-label="Neuron is thinking">
        <LogoMark size={28} className="neuron-loading text-white" />
      </li>
    );
  }
  return (
    <li className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] break-words rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed ${isUser ? "whitespace-pre-wrap bg-white text-black" : "border border-line bg-white/[0.04] text-white"
          }`}
      >
        {isUser ? (
          message.content
        ) : (
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
            {message.content}
          </ReactMarkdown>
        )}
      </div>
    </li>
  );
}
