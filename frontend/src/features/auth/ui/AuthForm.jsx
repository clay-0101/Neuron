import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { useAuthForm } from "../hooks/useAuthForm.js";
import { AuthField } from "./AuthField.jsx";

/** Shared login / register form. `mode` decides fields and request. */
export function AuthForm({ mode }) {
  const isRegister = mode === "register";
  const { handleSubmit, showPassword, toggleShowPassword, busy, error } = useAuthForm(mode);

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}

      {isRegister && (
        <AuthField id="name" label="Name" autoComplete="name" minLength={2} maxLength={50} placeholder="Your name" />
      )}

      <div className="grid gap-8 sm:grid-cols-2">
        <AuthField id="email" label="Email" type="email" autoComplete="email" placeholder="you@email.com" />
        <AuthField
          id="password"
          label="Password"
          type={showPassword ? "text" : "password"}
          autoComplete={isRegister ? "new-password" : "current-password"}
          minLength={isRegister ? 8 : undefined}
          placeholder="••••••••"
          trailing={
            <button
              type="button"
              onClick={toggleShowPassword}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="text-dim hover:text-white"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          }
        />
      </div>

      {isRegister && <p className="-mt-4 text-xs text-dim">At least 8 characters, with a letter and a number.</p>}

      <div className="flex justify-end pt-6">
        <button
          type="submit"
          disabled={busy}
          className="grid size-28 place-items-center rounded-full bg-white text-xs font-semibold uppercase tracking-wide text-black transition hover:scale-105 active:scale-95 disabled:opacity-60"
        >
          {busy ? <LoaderCircle size={20} className="animate-spin" /> : isRegister ? "Sign up" : "Sign in"}
        </button>
      </div>
    </form>
  );
}
