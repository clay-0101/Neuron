# Neuron frontend: handoff notes

Stack: React 18, Vite 6, Tailwind v4 (`@tailwindcss/vite`, no PostCSS), React Router data router, Redux Toolkit (auth only).
Run: `cd frontend && npm install && npm run dev` (API proxy: `/api` -> `localhost:5000`).

## Done
- Login / Register: black split screen (Golden Suisse style). Auth logic untouched (`features/auth/api|hooks|state`).
- Data router (`src/app/router.jsx`): `/login`, `/register`, `/` (home), `/chat`, `/chat/:conversationId`. Loaders call `restoreSession` (refresh cookie + `/auth/me`).
- Home dashboard (`features/home`): 1985-style layout. Left: dotted blue hand card (`src/assets/hand-dots.webp`, generated). Right: mono headline, `.start new chat` / `.continue last chat` buttons, 3 recent chats, sign out.
- Chat (`features/chat`): sidebar + history + message list + input. UI only, static data from `features/chat/data/staticChats.js`. Input has no logic.
- Solid black theme, no glass, no background image (`.panel` class in `src/index.css`).

## TODO (by the user)
- Chat API: replace static data in the `appLoader` (conversations) and `chatLoader` (messages) in `router.jsx` (marked TODO), then wire `ChatInput.jsx` (state + send, SSE streaming from POST `/api/v1/conversation`).
- Backend note: `getMessagesByConversation` calls `findConversationByUserId(conversationId, user.id)`; it likely should be `findConversationById`.
- Remove `frontend/dist` from git (`git rm -r --cached frontend/dist`, add to `.gitignore`).

## Replace steps
Delete the old `frontend` folder, extract this one, `npm install`.
