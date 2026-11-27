/**
 * Shared JWT session helpers for website auth (localStorage token).
 */

const AUTH_KEYS = ["token", "userProfileInfo"];

export const readStoredToken = () => {
  if (typeof window === "undefined") return "";
  const raw = localStorage.getItem("token");
  return raw && String(raw).trim() ? String(raw).trim() : "";
};

export const clearAuthSession = () => {
  if (typeof window === "undefined") return;
  AUTH_KEYS.forEach((key) => localStorage.removeItem(key));
};

let redirectScheduled = false;

/** Log out and send user to /login (once per burst). */
export const redirectToLoginAfterUnauthorized = () => {
  if (typeof window === "undefined") return;
  if (redirectScheduled) return;

  const path = window.location.pathname || "";
  if (path === "/login" || path.startsWith("/signup")) return;

  redirectScheduled = true;
  clearAuthSession();

  window.setTimeout(() => {
    redirectScheduled = false;
  }, 1500);

  window.location.assign("/login");
};
