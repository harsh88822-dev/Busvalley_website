/**
 * Central localStorage / sessionStorage cache policy for production.
 *
 * Bump REACT_APP_CACHE_VERSION on every deploy to invalidate stale snapshots.
 * User session (token, lang, profile) is always preserved.
 */

import { clearStoredTicketHold } from "./seatHold.js";

export const APP_CACHE_VERSION_KEY = "busvalley_app_cache_version";

/** Set in .env per deploy — e.g. 2026-07-02 or 2026-07-02.1 */
export const APP_CACHE_VERSION =
  process.env.REACT_APP_CACHE_VERSION || "2026-07-02";

/** Post-payment ticket snapshot TTL (72h). */
export const POST_PAYMENT_CACHE_TTL_MS = 72 * 60 * 60 * 1000;

export const POST_PAYMENT_CACHE_KEY = "postPaymentTicketCache";
export const POST_PAYMENT_CACHE_AT_KEY = "postPaymentTicketCacheAt";
export const POST_PAYMENT_FLAG_KEY = "postPaymentJustCompleted";
export const BOOKING_ID_KEY = "regularBookingInformation";

/** In-progress booking / checkout — cleared on new search & after payment. */
export const BOOKING_SESSION_KEYS = [
  "bookingInfo",
  "searchInfo",
  "journeyInfo",
  "returnFirstJourneyInfo",
  "departureBookingInfo",
  "roundTripInfo",
  "discount",
  "regular",
  "return",
  "bookingInfoTax",
  "journeyInfoTax",
  "subtripId",
  "passengerInformation",
  "privacyPolicy",
  "holdActive",
  "holdExpiry",
];

/** Cleared on deploy version bump — refetched from API on next load. */
export const DEPLOY_STALE_KEYS = [
  "appData",
  "webSettings",
  "language",
  "cachedPaymethods",
  "busLists",
  POST_PAYMENT_CACHE_KEY,
  POST_PAYMENT_CACHE_AT_KEY,
  BOOKING_ID_KEY,
  ...BOOKING_SESSION_KEYS,
];

const SESSION_KEYS_ON_DEPLOY = [
  POST_PAYMENT_FLAG_KEY,
  "busvalley_chunk_reload_attempted",
];

const safeRemove = (storage, key) => {
  try {
    storage.removeItem(key);
  } catch {
    // private mode / quota
  }
};

export const removeLocalStorageKeys = (keys) => {
  if (typeof window === "undefined" || !window.localStorage) return;
  keys.forEach((key) => safeRemove(localStorage, key));
};

export const removeSessionStorageKeys = (keys) => {
  if (typeof window === "undefined" || !window.sessionStorage) return;
  keys.forEach((key) => safeRemove(sessionStorage, key));
};

/** Seat-hold timer + token keys (see seatHold.js). */
export const clearSeatHoldCache = () => {
  clearStoredTicketHold();
  removeLocalStorageKeys(["holdActive", "holdExpiry"]);
};

/** Drop in-progress booking draft (keeps ticket snapshot if any). */
export const clearBookingSessionCache = () => {
  removeLocalStorageKeys(BOOKING_SESSION_KEYS);
  clearSeatHoldCache();
};

/** New trip search — wipe booking draft + stale trip list. */
export const prepareNewSearchCache = () => {
  clearBookingSessionCache();
  removeLocalStorageKeys(["busLists"]);
};

/**
 * Language toggle — drop cached trip/city snapshots so UI refetches with `lang`.
 * Keeps selected city/stand IDs in searchInfo; only labels are refreshed.
 */
export const clearLocalizedPlaceCaches = () => {
  removeLocalStorageKeys(["busLists"]);
};

/**
 * After successful payment — remove checkout draft so a new booking starts clean.
 * Keeps post-payment ticket cache + booking id for the ticket page.
 */
export const clearCompletedBookingDraft = () => {
  clearBookingSessionCache();
};

/** Round-trip date-pill refetch — partial clear only. */
export const clearRoundTripDraftKeys = () => {
  removeLocalStorageKeys([
    "departureBookingInfo",
    "roundTripInfo",
    "returnFirstJourneyInfo",
  ]);
};

export const clearPostPaymentTicketStorage = () => {
  removeLocalStorageKeys([POST_PAYMENT_CACHE_KEY, POST_PAYMENT_CACHE_AT_KEY, BOOKING_ID_KEY]);
  removeSessionStorageKeys([POST_PAYMENT_FLAG_KEY]);
};

/** Expire old ticket snapshots (e.g. tab left open for days). */
export const expirePostPaymentCacheIfStale = () => {
  if (typeof window === "undefined" || !window.localStorage) return false;

  const savedAt = Number(localStorage.getItem(POST_PAYMENT_CACHE_AT_KEY) || 0);
  if (!savedAt) return false;

  const expired = Date.now() - savedAt > POST_PAYMENT_CACHE_TTL_MS;
  if (expired) {
    clearPostPaymentTicketStorage();
  }
  return expired;
};

export const touchPostPaymentCacheTimestamp = () => {
  try {
    localStorage.setItem(POST_PAYMENT_CACHE_AT_KEY, String(Date.now()));
  } catch {
    // ignore
  }
};

/** Full deploy invalidation — preserves login & language only. */
export const clearDeployStaleCache = () => {
  removeLocalStorageKeys(DEPLOY_STALE_KEYS);
  clearSeatHoldCache();
  removeSessionStorageKeys(SESSION_KEYS_ON_DEPLOY);
};

/**
 * Run once at app bootstrap (before React render).
 * On version mismatch: wipe stale data and stamp new version.
 * On every load: expire post-payment cache past TTL.
 */
export const ensureFreshAppCache = () => {
  if (typeof window === "undefined" || !window.localStorage) return;

  expirePostPaymentCacheIfStale();

  const stored = localStorage.getItem(APP_CACHE_VERSION_KEY);
  if (stored === APP_CACHE_VERSION) return;

  clearDeployStaleCache();

  try {
    localStorage.setItem(APP_CACHE_VERSION_KEY, APP_CACHE_VERSION);
  } catch {
    // ignore
  }
};
