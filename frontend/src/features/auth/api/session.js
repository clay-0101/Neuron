import { meRequest, refreshRequest } from "./authApi.js";
import { clearCredentials, setCredentials } from "../state/authSlice.js";

/** Restores the session from the refresh cookie once, then reuses the store.
 * @param {import("@reduxjs/toolkit").EnhancedStore} store Redux store.
 * @returns {Promise<object|null>} Current user or null when signed out.
 * @throws {never} Failures resolve to null.
 */
export function restoreSession(store) {
  const existing = store.getState().auth.user;
  if (existing) return Promise.resolve(existing);
  pending ??= load(store).finally(() => {
    pending = null;
  });
  return pending;
}

let pending = null;

async function load(store) {
  try {
    const { accessToken } = await refreshRequest();
    const { user } = await meRequest(accessToken);
    store.dispatch(setCredentials({ user, accessToken }));
    return user;
  } catch {
    store.dispatch(clearCredentials());
    return null;
  }
}
