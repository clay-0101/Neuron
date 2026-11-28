import { useCallback, useState } from "react";
import { useAuth } from "./useAuth.js";

/** Form behaviour shared by the login and register pages.
 * @param {"login"|"register"} mode Which request to submit.
 * @returns {{handleSubmit: Function, showPassword: boolean, toggleShowPassword: Function,
 *   busy: boolean, error: string|null}} Form state and handlers.
 * @throws {never} Errors surface via `error`.
 */
export function useAuthForm(mode) {
  const { login, register, status, error, dismissError } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();
      dismissError();
      const values = Object.fromEntries(new FormData(event.currentTarget).entries());
      if (mode === "register") await register(values);
      else await login({ email: values.email, password: values.password });
    },
    [dismissError, login, mode, register],
  );

  const toggleShowPassword = useCallback(() => setShowPassword((v) => !v), []);

  return { handleSubmit, showPassword, toggleShowPassword, busy: status === "loading", error };
}
