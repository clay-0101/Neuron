import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useRevalidator } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth.js";
import { streamMessage } from "../api/chatApi.js";

/** Chat state for one screen: messages, streaming and sending.
 * @param {string|undefined} conversationId Active conversation id from the route.
 * @param {Array<{role: string, content: string}>} initialMessages Messages from the route loader.
 * @returns {{messages: Array, sending: boolean, error: string|null, send: Function}} Chat API.
 * @throws {never} Errors are exposed through `error`.
 */
export function useChat(conversationId, initialMessages) {
  const { accessToken } = useAuth();
  const navigate = useNavigate();
  const { revalidate } = useRevalidator();
  const [messages, setMessages] = useState(initialMessages);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const activeId = useRef(conversationId);

  // Sync from the loader only when the user actually switched conversation.
  useEffect(() => {
    if (activeId.current === conversationId) return;
    activeId.current = conversationId;
    setMessages(initialMessages);
    setError(null);
  }, [conversationId, initialMessages]);

  const send = useCallback(
    async (content) => {
      const text = content.trim();
      if (!text || sending) return;
      setError(null);
      setSending(true);
      setMessages((prev) => [...prev, { role: "user", content: text }, { role: "assistant", content: "" }]);

      try {
        await streamMessage({
          token: accessToken,
          content: text,
          conversationId: activeId.current,
          onMeta: ({ conversationId: id }) => {
            if (activeId.current === id) return;
            activeId.current = id;
            navigate(`/c/${id}`, { replace: true });
          },
          onChunk: (chunk) =>
            setMessages((prev) => {
              const next = [...prev];
              const last = next[next.length - 1];
              next[next.length - 1] = { ...last, content: last.content + chunk };
              return next;
            }),
        });
        revalidate();
      } catch (err) {
        setError(err.message || "Something went wrong.");
        setMessages((prev) => prev.filter((m, i) => !(i === prev.length - 1 && m.content === "")));
      } finally {
        setSending(false);
      }
    },
    [accessToken, navigate, revalidate, sending],
  );

  return { messages, sending, error, send };
}
