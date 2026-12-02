<div align="center">

# Neuron

**An AI chat workspace that remembers you, searches the web, and keeps your usage in check.**

[**Live demo → neuron-pied.vercel.app**](https://neuron-pied.vercel.app/)

![Status](https://img.shields.io/badge/status-in%20development-orange)
![Node](https://img.shields.io/badge/node-20%2B-339933?logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/react-18-61DAFB?logo=react&logoColor=black)
![MongoDB](https://img.shields.io/badge/mongodb-atlas-47A248?logo=mongodb&logoColor=white)

</div>

---

## What is Neuron?

Neuron is a full-stack, ChatGPT-style assistant. You sign in, chat with an AI model, and get answers that **stream in live**. Every conversation is saved, the AI **remembers important things about you** across chats, it can **search the internet** for fresh information, and each user has a **daily token limit** with a visible warning before it runs out.

> **Project status:** Neuron is under active development. The core is working and deployed, and the [roadmap](#roadmap) lists what is coming next.

## Features

| | Feature | What it means |
|---|---|---|
| 💬 | **Streaming chat** | Replies appear word by word, like ChatGPT, using Server-Sent Events (SSE). |
| 🗂️ | **Saved conversations** | Every chat and message is stored in MongoDB. Open, continue, or delete any chat from the sidebar. |
| 🏷️ | **Auto titles** | A short title is generated for each new chat from your first message. |
| 🧠 | **Long-term memory (context)** | The AI uses tools to **read and update** a per-user context (your name, role, preferences) and uses it in later chats. |
| 🌐 | **Live web search** | Connected to **Tavily** through MCP, so the AI can look things up online instead of guessing. |
| 🪙 | **Token-based usage limits** | Real token usage (reported by the model provider) is counted per user, per day. |
| 🔔 | **Limit indicator** | A warning banner appears at **90%** of the daily limit, and a popup appears when the limit is reached. |
| 🔐 | **Secure authentication** | JWT access tokens, rotating refresh tokens in an httpOnly cookie, bcrypt password hashing. |
| ⏳ | **Loading animation** | An animated Neuron logo is shown while the AI is thinking. |
| 📝 | **Markdown replies** | Headings, lists, tables, and code blocks are rendered properly. |
| 🔎 | **Observability** | Optional **LangSmith** tracing to see every model call, tool call, and token count. |
| 🌍 | **One-project deploy** | Frontend and backend deploy together on **Vercel** using Services. |

## Tech stack

**Frontend:** React 18, Vite 6, Tailwind CSS v4, React Router (data router), Redux Toolkit, Axios (auth), `fetch` + SSE (chat), react-markdown

**Backend:** Node.js, Express, MongoDB with Mongoose, JWT, bcryptjs, express-validator, Zod

**AI:** LangChain (`createAgent`), Cohere (Command A+) through an OpenAI-compatible API, Groq (title generation), Tavily (web search via MCP), LangSmith (tracing)

**Hosting:** Vercel (frontend + backend), MongoDB Atlas (database)

## How it works

```mermaid
flowchart LR
    U[User] --> F[React app]
    F -- POST /api/v1/conversation --> B[Express API]
    B --> L{Daily token<br/>limit reached?}
    L -- yes --> E[429 → popup in UI]
    L -- no --> A[LangChain agent]
    A <--> M[(Cohere model)]
    A <--> T[Tavily web search]
    A <--> C[(User context tools)]
    A -- streamed chunks --> F
    B --> D[(MongoDB)]
```

**One message, step by step**

1. The user sends a message. The backend checks today's token usage for that user.
2. If the limit is already used up, the API returns `429` and the UI shows a popup. The model is not called, so no tokens are spent.
3. Otherwise the saved chat history is loaded and sent to the agent together with a system prompt.
4. The agent can call tools: **getUserContext** and **setUserContext** (memory) and **Tavily** (web search).
5. The reply is streamed back chunk by chunk and displayed live.
6. When it finishes, the reply is saved, the real token count (`usage_metadata.total_tokens`) is added to the user's daily total, and the new usage is sent to the UI for the banner.

**Memory.** Instead of stuffing everything into the prompt, the AI decides when to read or save information about the user, using two tools. Context is stored in its own MongoDB collection, one document per user.

**Token limits.** Each user has `usage.day` and `usage.tokens`. The counter resets automatically on a new day (Indian time, `Asia/Kolkata`). The limit is checked *before* a request and tokens are added *after* the reply, so the last message of the day can slightly exceed the limit. This is normal for token-based limits.

## Project structure

```
Neuron/
├── backend/
│   └── src/
│       ├── app.js                 # Express app (also the Vercel entrypoint)
│       ├── server.js              # Local server (app.listen)
│       ├── config/                # env validation, database connection
│       ├── routes/                # auth + conversation routes
│       ├── controller/            # request handlers (chat streaming lives here)
│       ├── DAO/                   # database access (user, conversation, message, context)
│       ├── models/                # Mongoose schemas
│       ├── middleware/            # auth, validation, errors, 404
│       ├── validators/            # request validation rules
│       └── services/Ai/           # model setup, title generator, memory tools
├── frontend/
│   └── src/
│       ├── app/router.jsx         # routes + data loaders
│       ├── components/            # shared UI (Logo, guards, error page)
│       └── features/
│           ├── auth/              # login, register (api, hooks, state, ui)
│           ├── chat/              # chat page, sidebar, streaming hook, limit popup
│           └── home/              # landing dashboard
└── vercel.json                    # one-project deployment (frontend + backend)
```

## Getting started (run it on your computer)

### Requirements

- Node.js 20 or newer
- A MongoDB database ([MongoDB Atlas](https://www.mongodb.com/atlas) free tier works)
- API keys: Cohere, Groq, and a Tavily MCP URL (see below)

### 1. Clone and install

```bash
git clone https://github.com/clay-0101/Neuron.git
cd Neuron

cd backend && npm install
cd ../frontend && npm install
```

### 2. Create `backend/.env`

```env
# Database
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/neuron

# Auth (use two different random strings, at least 32 characters each)
ACCESS_TOKEN_SECRET=replace-with-a-long-random-string-1
REFRESH_TOKEN_SECRET=replace-with-a-long-random-string-2

# AI providers
COHERE_API_KEY=your-cohere-key          # main chat model
GROQ_API_KEY=your-groq-key              # used for generating chat titles
TAVILY_URL=https://mcp.tavily.com/mcp/?tavilyApiKey=your-tavily-key

# Optional
PORT=5000
NODE_ENV=development

# Optional: LangSmith tracing (see "Monitoring with LangSmith")
LANGSMITH_TRACING=true
LANGSMITH_API_KEY=your-langsmith-key
LANGSMITH_PROJECT=neuron
```

Generate strong secrets with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

> Never commit `.env` files. Keep them in `.gitignore`.

### 3. Run

Open two terminals.

```bash
# Terminal 1: API on http://localhost:5000
cd backend
npm run dev
```

```bash
# Terminal 2: app on http://localhost:5173
cd frontend
npm run dev
```

Vite proxies `/api` to `localhost:5000`, so no CORS setup is needed in development.

### Troubleshooting

| Problem | Fix |
|---|---|
| `querySrv ECONNREFUSED` when connecting to MongoDB | Your DNS is refusing the SRV lookup. The app already sets public DNS servers in `app.js`. If it still fails, try another network, turn off VPN, or use the non-SRV `mongodb://` connection string from Atlas. |
| `Missing required environment variable` | A key is missing in `backend/.env`. The error names the key. |
| Atlas connection timeout | In Atlas, open **Network Access** and allow your IP (or `0.0.0.0/0` for Vercel). |
| Chat sends but no reply | Check the backend terminal for the provider error. Confirm the API key and model name. |

## Using the app

1. Open the [live demo](https://neuron-pied.vercel.app/) (or `http://localhost:5173`) and **register** an account.
2. Click **New chat** and send a message. Watch the reply stream in.
3. Tell Neuron something about yourself (for example, "I am a final-year CS student learning React"). In later chats it will remember and use it.
4. Ask something current ("latest news about…"). Neuron will use web search.
5. Keep an eye on the usage warning. At 90% of your daily limit a banner appears, and at 100% a popup tells you to come back tomorrow.
6. Use the sidebar to reopen or delete old chats.

## Use a different AI model

The model is configured in one file: `backend/src/services/Ai/main.service.js`. Neuron currently uses Cohere through the OpenAI-compatible interface:

```js
import { ChatOpenAI } from "@langchain/openai";
import { config } from "../../config/env.js";

const model = new ChatOpenAI({
  model: "command-a-plus-05-2026",
  apiKey: config.cohereApiKey,
  configuration: { baseURL: "https://api.cohere.ai/compatibility/v1" },
});

export default model;
```

Replace that block with any option below.

**OpenAI**

```js
const model = new ChatOpenAI({
  model: "gpt-4o-mini",
  apiKey: process.env.OPENAI_API_KEY,
});
```

**Groq**

```js
import { ChatGroq } from "@langchain/groq";

const model = new ChatGroq({
  model: "openai/gpt-oss-120b",
  apiKey: config.groqApiKey,
});
```

**Google Gemini** (package already installed)

```js
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

const model = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-flash",
  apiKey: process.env.GEMINI_API_KEY,
});
```

**Local model with Ollama (free, runs on your machine)**

```bash
ollama pull llama3.1
```

```js
const model = new ChatOpenAI({
  model: "llama3.1",
  apiKey: "ollama", // any non-empty value
  configuration: { baseURL: "http://localhost:11434/v1" },
});
```

**Things to remember when switching**

- Add the new key to `backend/.env`, and to `config/env.js` if you want it validated at startup. Remove `COHERE_API_KEY` from the `required` list if you no longer use Cohere, otherwise the server will refuse to start.
- Pick a model that supports **tool calling**. Memory and web search both depend on it.
- Token counting reads `usage_metadata` from the reply. Most providers return it. If yours does not, the daily counter will stay at 0. Print `aiChunk.usage_metadata` in the controller to check.
- Chat titles use Groq (`services/Ai/ai-title.service.js`). Change that file too if you want to drop Groq completely.

## Daily limit settings

In `backend/src/controller/conversation.controller.js`:

```js
const TOKEN_LIMIT = 50000; // tokens per user per day
```

A single reply costs more than the text you see, because each request also carries the system prompt, the chat history, and tool definitions. In practice a short message can use a few thousand tokens. Tune the limit to your budget and your provider's pricing. Providers such as Cohere trial keys also have their own account-wide request caps, which are separate from this per-user limit.

## Monitoring with LangSmith

[LangSmith](https://smith.langchain.com/) records every model call, tool call, latency, and token count, which makes debugging and cost tracking much easier. Because Neuron is built on LangChain, no code changes are needed. Set these in `backend/.env` (and in Vercel's environment variables for production):

```env
LANGSMITH_TRACING=true
LANGSMITH_API_KEY=your-langsmith-key
LANGSMITH_PROJECT=neuron
```

On serverless hosts such as Vercel, also set `LANGCHAIN_CALLBACKS_BACKGROUND=false` so traces are sent before the function stops.

## API reference

Base path: `/api/v1`. Success: `{ "success": true, "message": "...", "data": {} }`. Failure: `{ "success": false, "message": "...", "errors": [] }`. Protected routes need `Authorization: Bearer <accessToken>`.

### Auth

| Method | Route | Description |
|---|---|---|
| POST | `/auth/register` | Create an account |
| POST | `/auth/login` | Log in, returns an access token and sets the refresh cookie |
| POST | `/auth/refresh` | Rotate the refresh cookie and get a new access token |
| POST | `/auth/logout` | Invalidate the session |
| GET | `/auth/me` | Current user |

### Conversations

| Method | Route | Description |
|---|---|---|
| POST | `/conversation` | Send a message and stream the reply (SSE) |
| GET | `/conversation` | List the user's conversations |
| GET | `/conversation/messages/:conversationId` | Get all messages of a conversation |
| DELETE | `/conversation/:conversationId` | Delete a conversation and its messages |

`POST /conversation` body: `{ "content": "Hello", "conversation": "<optional id>" }`

The response is a stream of events, one per line starting with `data:`:

```
data: {"conversationId":"...","title":"..."}     ← first event
data: {"chunk":"Hel"}                            ← repeated for each piece of the reply
data: {"used":2728,"limit":50000}                ← final event (usage)
data: {"error":"..."}                            ← only if the AI call fails
```

If the daily limit is reached, the response is `429 Daily limit reached`.

## Deploy to Vercel

Frontend and backend deploy as **one Vercel project** using [Services](https://vercel.com/docs/services). The root `vercel.json` does this:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "services": {
    "backend": { "root": "backend", "framework": "express", "entrypoint": "src/app.js" },
    "frontend": {
      "root": "frontend",
      "framework": "vite",
      "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
    }
  },
  "rewrites": [
    { "source": "/api/(.*)", "destination": { "service": "backend" } },
    { "source": "/(.*)", "destination": { "service": "frontend" } }
  ]
}
```

Steps:

1. Push the repository to GitHub and import it in Vercel (Root Directory: the repo root).
2. Add every variable from your `.env` in **Settings → Environment Variables**, with `NODE_ENV=production`.
3. In MongoDB Atlas → **Network Access**, allow `0.0.0.0/0` (Vercel has no fixed IP).
4. Deploy. The backend connects to MongoDB on the first request and reuses the connection.

Locally, `server.js` runs the app with `app.listen`. On Vercel, `app.js` is the entrypoint and `server.js` is not used.

## Roadmap

Neuron is still growing. Ideas planned or worth building next:

**Product**
- [ ] **Stop generating** button (the stream already accepts an abort signal)
- [ ] Regenerate a reply and edit a sent message
- [ ] Rename and search conversations
- [ ] Copy button on code blocks, export a chat as Markdown or PDF
- [ ] Show tool activity in the UI ("Searching the web…", "Updating memory…")
- [ ] Screen to view and edit what Neuron remembers about you
- [ ] File and image upload, voice input
- [ ] Light theme and a mobile polish pass

**Usage and cost**
- [ ] `GET /usage` endpoint so the limit banner is correct right after a page refresh
- [ ] Trim or summarise long chat history to cut token cost
- [ ] Plans or tiers with different limits, and a global safety cap for provider quotas
- [ ] Model selector (fast vs. smart)

**Security and reliability**
- [ ] Request rate limiting (`express-rate-limit`) and `helmet` headers
- [ ] Email verification and password reset
- [ ] Input length limits and prompt-injection safeguards for web search results
- [ ] Automated tests (Vitest, Supertest) and a GitHub Actions pipeline
- [ ] Docker setup for one-command local run

**Housekeeping**
- [ ] Add `backend/.env.example`
- [ ] Remove `frontend/dist` from git and add it to `.gitignore`
- [ ] Update the older doc notes in `frontend/HANDOFF.md`

## Contributing

Ideas and pull requests are welcome. Fork the repo, create a branch (`git checkout -b feature/my-idea`), commit your change, and open a pull request.

## Author

Built by **Carry Saini**.

If Neuron helps you, consider giving the repo a ⭐.
