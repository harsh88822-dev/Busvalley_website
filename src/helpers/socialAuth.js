/**
 * Passenger social login helpers (Google Identity Services, Facebook JS SDK, Sign in with Apple JS).
 * SDKs are loaded on demand via <script> tags — no npm SDK packages.
 *
 * Env (CRA):
 *   REACT_APP_GOOGLE_CLIENT_ID    – Google OAuth Web client ID
 *   REACT_APP_FACEBOOK_APP_ID     – Facebook App ID
 *   REACT_APP_APPLE_CLIENT_ID     – Apple Services ID
 *   REACT_APP_APPLE_REDIRECT_URI  – (optional) registered return URL; defaults to origin + "/"
 */

import { fetchPassengerInfo } from "./safeAuthFetch";
import {
  notifyAuthChanged,
  syncPushIfPermitted,
} from "../services/pushNotifications";

export const SOCIAL_ERROR = {
  CONFIG_MISSING: "CONFIG_MISSING",
  SDK_LOAD_FAILED: "SDK_LOAD_FAILED",
  CANCELLED: "CANCELLED",
  FAILED: "FAILED",
  NO_TOKEN: "NO_TOKEN",
};

const GOOGLE_SRC = "https://accounts.google.com/gsi/client";
const FACEBOOK_SRC = "https://connect.facebook.net/en_US/sdk.js";
const APPLE_SRC =
  "https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js";
const FACEBOOK_GRAPH_VERSION = "v19.0";

const socialError = (code, message, extra = {}) => {
  const error = new Error(message || code);
  error.code = code;
  Object.assign(error, extra);
  return error;
};

export const isSocialCancelled = (error) =>
  error?.code === SOCIAL_ERROR.CANCELLED;

export const isSocialConfigMissing = (error) =>
  error?.code === SOCIAL_ERROR.CONFIG_MISSING;

/* ── Config ───────────────────────────────────────────────── */

export const getGoogleClientId = () =>
  String(process.env.REACT_APP_GOOGLE_CLIENT_ID || "").trim();
export const getFacebookAppId = () =>
  String(process.env.REACT_APP_FACEBOOK_APP_ID || "").trim();
export const getAppleClientId = () =>
  String(process.env.REACT_APP_APPLE_CLIENT_ID || "").trim();

/** Apple Return URLs are registered with a trailing slash. */
export const getAppleRedirectUri = () => {
  const configured = String(process.env.REACT_APP_APPLE_REDIRECT_URI || "").trim();
  if (configured) return configured;
  if (typeof window === "undefined") return "";
  return `${String(window.location.origin || "").replace(/\/$/, "")}/`;
};

export const isProviderConfigured = (provider) => {
  if (provider === "google") return Boolean(getGoogleClientId());
  if (provider === "facebook") return Boolean(getFacebookAppId());
  if (provider === "apple") return Boolean(getAppleClientId());
  return false;
};

/** Apple sign-in is not offered on Android browsers / WebViews. */
export const isAndroidUserAgent = () =>
  typeof navigator !== "undefined" && /android/i.test(navigator.userAgent || "");

export const isAppleSignInAvailable = () => !isAndroidUserAgent();

/* ── Script loader ────────────────────────────────────────── */

const scriptPromises = {};

const loadScript = (src) => {
  if (typeof document === "undefined") {
    return Promise.reject(
      socialError(SOCIAL_ERROR.SDK_LOAD_FAILED, "No document available")
    );
  }
  if (scriptPromises[src]) return scriptPromises[src];

  scriptPromises[src] = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing && existing.dataset.loaded === "true") {
      resolve();
      return;
    }
    const script = existing || document.createElement("script");
    script.addEventListener("load", () => {
      script.dataset.loaded = "true";
      resolve();
    });
    script.addEventListener("error", () => {
      delete scriptPromises[src];
      script.remove();
      reject(
        socialError(SOCIAL_ERROR.SDK_LOAD_FAILED, `Failed to load ${src}`)
      );
    });
    if (!existing) {
      script.src = src;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
  });
  return scriptPromises[src];
};

/* ── Google Identity Services ─────────────────────────────── */

let googleInitialized = false;
let googleCredentialHandler = null;

const ensureGoogleClientId = () => {
  const clientId = getGoogleClientId();
  if (!clientId) {
    throw socialError(
      SOCIAL_ERROR.CONFIG_MISSING,
      "Google sign-in is not configured (REACT_APP_GOOGLE_CLIENT_ID)"
    );
  }
  return clientId;
};

export const loadGoogleIdentity = async () => {
  const clientId = ensureGoogleClientId();
  await loadScript(GOOGLE_SRC);
  const gid = window.google?.accounts?.id;
  if (!gid) {
    throw socialError(SOCIAL_ERROR.SDK_LOAD_FAILED, "Google SDK unavailable");
  }
  if (!googleInitialized) {
    gid.initialize({
      client_id: clientId,
      callback: (response) => {
        if (typeof googleCredentialHandler === "function") {
          googleCredentialHandler(response);
        }
      },
      auto_select: false,
      cancel_on_tap_outside: true,
      use_fedcm_for_prompt: true,
    });
    googleInitialized = true;
  }
  return gid;
};

const GIS_LOCALES = { en: "en", ar: "ar", fr: "fr", afr: "af" };

/**
 * Renders the official Google button into `container` (needed for a reliable
 * click → id_token flow; One Tap alone can be suppressed by the browser).
 * `onCredential(idToken)` fires with the Google ID token.
 */
export const renderGoogleButton = async (
  container,
  { onCredential, width = 320, lang = "en" } = {}
) => {
  const gid = await loadGoogleIdentity();
  googleCredentialHandler = (response) => {
    if (response?.credential && typeof onCredential === "function") {
      onCredential(response.credential);
    }
  };
  container.innerHTML = "";
  gid.renderButton(container, {
    type: "standard",
    theme: "outline",
    size: "large",
    text: "continue_with",
    shape: "rectangular",
    logo_alignment: "left",
    width: Math.max(200, Math.round(Number(width) || 320)),
    locale: GIS_LOCALES[lang] || "en",
  });
};

/** Promise-based One Tap prompt returning a Google ID token. */
export const getGoogleIdToken = async () => {
  const gid = await loadGoogleIdentity();
  return new Promise((resolve, reject) => {
    googleCredentialHandler = (response) => {
      if (response?.credential) {
        resolve(response.credential);
      } else {
        reject(socialError(SOCIAL_ERROR.NO_TOKEN, "No Google credential"));
      }
    };
    gid.prompt((notification) => {
      if (
        notification?.isNotDisplayed?.() ||
        notification?.isSkippedMoment?.() ||
        notification?.isDismissedMoment?.() === true
      ) {
        const reason =
          notification.getNotDisplayedReason?.() ||
          notification.getSkippedReason?.() ||
          notification.getDismissedReason?.();
        if (reason === "credential_returned") return;
        reject(
          socialError(SOCIAL_ERROR.CANCELLED, "Google sign-in cancelled", {
            reason,
          })
        );
      }
    });
  });
};

/* ── Facebook ─────────────────────────────────────────────── */

let facebookInitialized = false;

export const loadFacebook = async () => {
  const appId = getFacebookAppId();
  if (!appId) {
    throw socialError(
      SOCIAL_ERROR.CONFIG_MISSING,
      "Facebook sign-in is not configured (REACT_APP_FACEBOOK_APP_ID)"
    );
  }
  await loadScript(FACEBOOK_SRC);
  if (!window.FB) {
    throw socialError(SOCIAL_ERROR.SDK_LOAD_FAILED, "Facebook SDK unavailable");
  }
  if (!facebookInitialized) {
    window.FB.init({
      appId,
      cookie: false,
      xfbml: false,
      version: FACEBOOK_GRAPH_VERSION,
    });
    facebookInitialized = true;
  }
  return window.FB;
};

/**
 * Opens the Facebook login popup. Call from a click handler after
 * `loadFacebook()` has already resolved (popup blockers).
 * Resolves { access_token, first_name, last_name }.
 */
export const getFacebookAccessToken = async () => {
  // Skip awaiting when preloaded so FB.login runs synchronously inside the click (popup blockers).
  const FB =
    facebookInitialized && window.FB ? window.FB : await loadFacebook();
  const authResponse = await new Promise((resolve, reject) => {
    FB.login(
      (response) => {
        if (response?.authResponse?.accessToken) {
          resolve(response.authResponse);
        } else {
          reject(
            socialError(SOCIAL_ERROR.CANCELLED, "Facebook sign-in cancelled")
          );
        }
      },
      { scope: "public_profile,email" }
    );
  });

  let profile = {};
  try {
    profile = await new Promise((resolve) => {
      FB.api("/me", { fields: "first_name,last_name" }, (me) =>
        resolve(me && !me.error ? me : {})
      );
    });
  } catch {
    profile = {};
  }

  return {
    access_token: authResponse.accessToken,
    first_name: profile.first_name || "",
    last_name: profile.last_name || "",
  };
};

/* ── Apple ────────────────────────────────────────────────── */

let appleInitialized = false;

export const loadApple = async () => {
  const clientId = getAppleClientId();
  if (!clientId) {
    throw socialError(
      SOCIAL_ERROR.CONFIG_MISSING,
      "Apple sign-in is not configured (REACT_APP_APPLE_CLIENT_ID)"
    );
  }
  await loadScript(APPLE_SRC);
  if (!window.AppleID?.auth) {
    throw socialError(SOCIAL_ERROR.SDK_LOAD_FAILED, "Apple SDK unavailable");
  }
  if (!appleInitialized) {
    window.AppleID.auth.init({
      clientId,
      scope: "name email",
      redirectURI: getAppleRedirectUri(),
      state: "busvalley",
      usePopup: true,
    });
    appleInitialized = true;
  }
  return window.AppleID;
};

/** Resolves { id_token, first_name, last_name } (names only on first Apple authorization). */
export const getAppleIdToken = async () => {
  const AppleID =
    appleInitialized && window.AppleID ? window.AppleID : await loadApple();
  try {
    const response = await AppleID.auth.signIn();
    const idToken = response?.authorization?.id_token;
    if (!idToken) {
      throw socialError(SOCIAL_ERROR.NO_TOKEN, "No Apple identity token");
    }
    return {
      id_token: idToken,
      first_name: response?.user?.name?.firstName || "",
      last_name: response?.user?.name?.lastName || "",
    };
  } catch (error) {
    if (error?.code) throw error;
    const apple = String(error?.error || "");
    if (
      apple === "popup_closed_by_user" ||
      apple === "user_cancelled_authorize"
    ) {
      throw socialError(SOCIAL_ERROR.CANCELLED, "Apple sign-in cancelled");
    }
    throw socialError(SOCIAL_ERROR.FAILED, apple || "Apple sign-in failed");
  }
};

/* ── Backend ──────────────────────────────────────────────── */

const apiBase = () =>
  String(process.env.REACT_APP_API_MODULE_DOMAIN || "").replace(/\/$/, "");

const postJson = async (path, body, token) => {
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${apiBase()}${path}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
  const result = await response.json().catch(() => ({}));
  return { ...(result || {}), httpStatus: response.status };
};

/**
 * POST /passangers/auth/social
 * Resolves the parsed body plus `httpStatus`. Network failures throw.
 */
export const postSocialLogin = ({
  provider,
  id_token,
  access_token,
  first_name,
  last_name,
  referral_code,
  device_id,
}) => {
  const payload = { provider };
  if (id_token) payload.id_token = id_token;
  if (access_token) payload.access_token = access_token;
  if (first_name) payload.first_name = first_name;
  if (last_name) payload.last_name = last_name;
  if (referral_code) payload.referral_code = referral_code;
  if (device_id) payload.device_id = device_id;
  return postJson("/passangers/auth/social", payload);
};

/** POST /passangers/auth/social/mobile (Bearer token from postSocialLogin). */
export const bindSocialMobile = (token, login_mobile, extra = {}) =>
  postJson("/passangers/auth/social/mobile", { login_mobile, ...extra }, token);

/** Same session setup as password login (token, profile, push). */
export const completeSocialSession = async (token) => {
  localStorage.setItem("token", token);
  try {
    const profile = await fetchPassengerInfo(token);
    if (profile) {
      localStorage.setItem("userProfileInfo", JSON.stringify(profile));
    }
  } catch (error) {
    console.warn("Profile load after social login failed", error);
  }
  syncPushIfPermitted().catch(() => {});
  notifyAuthChanged();
};
