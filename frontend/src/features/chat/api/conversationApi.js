import { clearCredentials, setCredentials } from "../../auth/state/authSlice.js";
import { meRequest, refreshRequest, getApiErrorMessage } from "../../auth/api/authApi.js";

const BASE_URL = "/api/v1/conversation";

// Replace the existing responseError function with this one
async function responseError(response) {
  let message = "The conversation service is unavailable. Please try again.";
  try {
    const body = await response.json();
    if (typeof body.message === "string") message = body.message;
  } catch {
    // Response was not JSON, so the default message above is used
  }
  const error = new Error(message);
  error.status = response.status; // Needed so the caller can detect 429 (limit reached)
  return error;
}

async function refreshSession(store) {
  try {
    const { accessToken } = await refreshRequest();
    const { user } = await meRequest(accessToken);
    store.dispatch(setCredentials({ user, accessToken }));
  } catch (error) {
    store.dispatch(clearCredentials());
    throw new Error(getApiErrorMessage(error), { cause: error });
  }
}

async function request(store, path, init = {}, retried = false) {
  const headers = new Headers(init.headers);
  if (!headers.has("Accept")) headers.set("Accept", "application/json");
  const token = store.getState().auth.accessToken;
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers,
    credentials: "include",
  });

  if (response.status === 401 && !retried) {
    await refreshSession(store);
    return request(store, path, init, true);
  }
  if (!response.ok) throw await responseError(response);
  return response;
}

function normalizeConversation(conversation) {
  const id = conversation.id ?? conversation._id;
  if (!id) throw new Error("The conversation service returned an invalid conversation.");
  return {
    id: String(id),
    title: conversation.title || "New conversation",
    createdAt: conversation.createdAt ?? null,
    lastUpdate: conversation.lastUpdate ?? conversation.updatedAt ?? conversation.createdAt ?? null,
  };
}

function normalizeMessage(message) {
  const id = message.id ?? message._id;
  if (!id || typeof message.content !== "string") {
    throw new Error("The conversation service returned an invalid message.");
  }
  return {
    id: String(id),
    role: message.role,
    content: message.content,
    createdAt: message.createdAt ?? null,
  };
}

function chunkText(chunk) {
  if (typeof chunk === "string") return chunk;
  if (Array.isArray(chunk)) {
    return chunk.map((part) => (typeof part === "string" ? part : part?.text ?? "")).join("");
  }
  return "";
}

async function* readServerSentEvents(body) {
  if (!body) throw new Error("The conversation service returned an empty response.");
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      buffer += decoder.decode(value, { stream: !done });
      const blocks = buffer.split(/\r?\n\r?\n/);
      buffer = done ? "" : blocks.pop();

      for (const block of blocks) {
        const data = block.split(/\r?\n/)
          .filter((line) => line.startsWith("data:"))
          .map((line) => line.slice(5).trimStart())
          .join("\n");
        if (data) yield JSON.parse(data);
      }

      if (done) return;
    }
  } finally {
    reader.releaseLock();
  }
}

export async function getConversations(store) {
  const response = await request(store, "/");
  const { data } = await response.json();
  const conversations = data.conversations ?? data.conversation;
  if (!Array.isArray(conversations)) {
    throw new Error("The conversation service returned an invalid conversation list.");
  }
  return conversations
    .map(normalizeConversation)
    .sort((a, b) => (Date.parse(b.lastUpdate) || 0) - (Date.parse(a.lastUpdate) || 0));
}

export async function getMessages(store, conversationId) {
  const response = await request(store, `/messages/${encodeURIComponent(conversationId)}`);
  const { data } = await response.json();
  if (!Array.isArray(data.messages)) {
    throw new Error("The conversation service returned an invalid message list.");
  }
  return data.messages
    .map(normalizeMessage)
    .filter((message) => message.role === "user" || message.role === "assistant");
}

export async function deleteConversation(store, conversationId) {
  const response = await request(store, `/${encodeURIComponent(conversationId)}`, {
    method: "DELETE",
  });
  await response.json();
}

export async function streamMessage({
  store,
  content,
  conversationId,
  signal,
  onConversation,
  onChunk,
  onUsage,
}) {
  const body = { content };
  if (conversationId) body.conversation = conversationId;
  const response = await request(store, "/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
    },
    body: JSON.stringify(body),
    signal,
  });

  for await (const event of readServerSentEvents(response.body)) {
    if (event.conversationId) {
      // First event: which conversation this reply belongs to
      onConversation({
        id: String(event.conversationId),
        title: event.title || "New conversation",
      });
    } else if (Object.hasOwn(event, "chunk")) {
      // Streamed pieces of the AI reply
      const text = chunkText(event.chunk);
      if (text) onChunk(text);
    } else if (event.limit) {
      // Final event: tokens used so far today and the daily limit
      onUsage?.({ used: event.used, limit: event.limit });
    }
  }
}