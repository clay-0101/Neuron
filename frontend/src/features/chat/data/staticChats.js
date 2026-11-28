// Static placeholder data. Replace the exports below with your API calls
// (see the loaders in src/app/router.jsx).

export const staticConversations = [
  { id: "1", title: "Project planning for Q1" },
  { id: "2", title: "Explain React hooks" },
  { id: "3", title: "Landing page copy ideas" },
  { id: "4", title: "Database schema review" },
];

export const staticMessages = {
  1: [
    { role: "user", content: "Help me plan the first quarter for our team." },
    { role: "assistant", content: "Sure. Start with three goals, break each into milestones, and assign an owner and a date to every milestone." },
  ],
  2: [
    { role: "user", content: "Explain React hooks in simple words." },
    { role: "assistant", content: "Hooks let function components keep state and run side effects. useState stores a value, and useEffect runs code after render." },
  ],
  3: [],
  4: [],
};
