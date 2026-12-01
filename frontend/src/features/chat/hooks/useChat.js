import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useRevalidator } from "react-router-dom";
import { store } from "../../auth/state/store.js";
import { streamMessage } from "../api/conversationApi.js";

export function useChat(conversationId, initialMessages) {
  const navigate = useNavigate();
  const { revalidate } = useRevalidator();
  const [messages, setMessages] = useState(initialMessages);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [usage, setUsage] = useState(null); // NEW: { used, limit } from the server
  const [limitReached, setLimitReached] = useState(false); // NEW: controls the popup
  const activeId = useRef(conversationId);
  const streamConversationId = useRef(conversationId);
  const sendingRef = useRef(false);

  // Avoid replacing streamed messages mid-request; refresh from the loader afterward.
  useEffect(() => {
    if (activeId.current === conversationId) {
      if (!sendingRef.current) setMessages(initialMessages);
      return;
    }
    activeId.current = conversationId;
    setMessages(initialMessages);
    setError(null);
  }, [conversationId, initialMessages]);

  const send = useCallback(
    async (content) => {
      const text = content.trim();
      if (!text || sendingRef.current) return;
      sendingRef.current = true;
      setError(null);
      setSending(true);
      streamConversationId.current = activeId.current;
      setMessages((prev) => [...prev, { role: "user", content: text }, { role: "assistant", content: "" }]);

      try {
        await streamMessage({
          store,
          content: text,
          conversationId: activeId.current,
          onUsage: setUsage, // NEW: save usage whenever the server sends it
          onConversation: ({ id }) => {
            streamConversationId.current = id;
            activeId.current = id;
            navigate(`/chat/${id}`, { replace: true });
          },
          onChunk: (chunk) => {
            setMessages((prev) => {
              if (activeId.current !== streamConversationId.current) return prev;
              const next = [...prev];
              const last = next[next.length - 1];
              if (last?.role === "assistant") {
                next[next.length - 1] = { ...last, content: last.content + chunk };
              }
              return next;
            });
          },
        });
        revalidate();
      } catch (err) {
        if (err.status === 429) {
          // NEW: daily limit reached, so show the popup
          setLimitReached(true);
          // NEW: remove the user message and the empty assistant bubble we added
          setMessages((prev) => prev.slice(0, -2));
        } else if (activeId.current === streamConversationId.current) {
          setError(err.message || "Something went wrong.");
          setMessages((prev) => prev.filter((m, i) => !(i === prev.length - 1 && m.content === "")));
        }
      } finally {
        sendingRef.current = false;
        setSending(false);
      }
    },
    [conversationId, navigate, revalidate],
  );

  return {
    messages,
    sending,
    error,
    send,
    usage, // NEW
    limitReached, // NEW
    closeLimit: () => setLimitReached(false), // NEW: closes the popup
  };
}