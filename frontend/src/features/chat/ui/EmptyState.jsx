import { LogoMark } from "../../../components/Logo.jsx";

export function EmptyState({ firstName }) {
  return (
    <div className="grid flex-1 place-items-center px-6 text-center">
      <div>
        <LogoMark size={40} className="mx-auto mb-6 text-white" />
        <h1 className="text-3xl font-medium tracking-tight text-white sm:text-4xl">Hi {firstName}, what's on your mind?</h1>
        <p className="mt-3 text-sm text-white/70">Start a conversation below.</p>
      </div>
    </div>
  );
}
