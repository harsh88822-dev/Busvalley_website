/**
 * Site-wide: never serve stale BusValley API responses from the browser HTTP cache.
 * Only patches our API domains — external gateways (Stripe, geolocation, etc.) unchanged.
 */
import {
  mergeNoStoreFetchInit,
  withCacheBust,
} from "../helpers/fetchWithNoCache.js";
import { isPublicAuthApiUrl } from "../config/api.js";
import {
  readStoredToken,
  redirectToLoginAfterUnauthorized,
} from "../helpers/authSession.js";

const normalizeApiOrigin = (value) => {
  if (!value || typeof value !== "string") return "";
  try {
    return new URL(value.replace(/\/$/, "")).origin;
  } catch {
    return "";
  }
};

const getApiOrigins = () => {
  const origins = new Set(
    [
      normalizeApiOrigin(process.env.REACT_APP_API_MODULE_DOMAIN),
      normalizeApiOrigin(process.env.REACT_APP_API_DOMAIN),
    ].filter(Boolean)
  );
  return origins;
};

const resolveRequestUrl = (input) => {
  if (typeof input === "string") return input;
  if (input instanceof Request) return input.url;
  return "";
};

const resolveRequestMethod = (input, init) => {
  if (init?.method) return String(init.method).toUpperCase();
  if (input instanceof Request && input.method) {
    return String(input.method).toUpperCase();
  }
  return "GET";
};

const isBusValleyApiUrl = (url, apiOrigins) => {
  if (!url) return false;
  try {
    const parsed = new URL(url, window.location.origin);
    return apiOrigins.has(parsed.origin);
  } catch {
    return false;
  }
};

const readAuthorizationHeader = (input, init) => {
  if (init?.headers) {
    if (init.headers instanceof Headers) {
      return String(init.headers.get("Authorization") || "");
    }
    if (typeof init.headers === "object") {
      return String(
        init.headers.Authorization || init.headers.authorization || ""
      );
    }
  }
  if (input instanceof Request) {
    return String(input.headers?.get("Authorization") || "");
  }
  return "";
};

/** Only passenger JWT 401s should force logout — not Geidea Basic session calls. */
const requestHadPassengerBearer = (input, init) => {
  const value = readAuthorizationHeader(input, init).trim();
  return /^Bearer\s+\S+/i.test(value);
};

const handleUnauthorizedApiResponse = (url, input, init) => {
  if (typeof window !== "undefined" && window.__busvalleyLoggingOut) return;
  if (isPublicAuthApiUrl(url)) return;
  if (!readStoredToken()) return;
  if (!requestHadPassengerBearer(input, init)) return;
  redirectToLoginAfterUnauthorized();
};

const wrapApiFetchResponse = (promise, url, input, init) =>
  promise.then((response) => {
    if (response?.status === 401) {
      handleUnauthorizedApiResponse(url, input, init);
    }
    return response;
  });

export const installApiFetch = () => {
  if (typeof window === "undefined" || window.__busvalleyApiFetchInstalled) {
    return;
  }

  const apiOrigins = getApiOrigins();
  if (apiOrigins.size === 0) return;

  const nativeFetch = window.fetch.bind(window);

  window.fetch = (input, init) => {
    const url = resolveRequestUrl(input);
    if (!isBusValleyApiUrl(url, apiOrigins)) {
      return nativeFetch(input, init);
    }

    const method = resolveRequestMethod(input, init);
    const nextInit = mergeNoStoreFetchInit(init);

    if (method === "GET") {
      const bustedUrl = withCacheBust(url);
      if (typeof input === "string") {
        return wrapApiFetchResponse(
          nativeFetch(bustedUrl, nextInit),
          url,
          input,
          nextInit
        );
      }
      if (input instanceof Request) {
        return wrapApiFetchResponse(
          nativeFetch(
            new Request(bustedUrl, {
              method: input.method,
              headers: input.headers,
              body: input.body,
              mode: input.mode,
              credentials: input.credentials,
              cache: "no-store",
              redirect: input.redirect,
              referrer: input.referrer,
              integrity: input.integrity,
              keepalive: input.keepalive,
              signal: input.signal,
            }),
            nextInit
          ),
          url,
          input,
          nextInit
        );
      }
    }

    return wrapApiFetchResponse(
      nativeFetch(input, nextInit),
      url,
      input,
      nextInit
    );
  };

  window.__busvalleyApiFetchInstalled = true;
};
