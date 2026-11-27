/**
 * UI language for place-related API calls (cities, stands, trips, boardings).
 * Backend accepts `lang` / `language` query and/or `Accept-Language` header.
 */

export const normalizeApiLang = (lang) => {
  const raw = String(lang || "").trim().toLowerCase();
  if (raw.startsWith("ar")) return "ar";
  return "en";
};

/** Read active UI language from Redux web settings or localStorage. */
export const getActiveUiLang = (webSettingLanguage) => {
  if (webSettingLanguage) return normalizeApiLang(webSettingLanguage);
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      return normalizeApiLang(localStorage.getItem("lang"));
    } catch {
      // ignore
    }
  }
  return "en";
};

/** Append lang + language query params (keeps existing query string). */
export const withLangQuery = (url, lang) => {
  if (!url) return url;
  const code = normalizeApiLang(lang);
  const join = String(url).includes("?") ? "&" : "?";
  // Avoid duplicating if caller already attached lang=
  if (/[?&]lang=/i.test(url) || /[?&]language=/i.test(url)) {
    return url;
  }
  return `${url}${join}lang=${encodeURIComponent(code)}&language=${encodeURIComponent(code)}`;
};

export const langFetchHeaders = (lang) => ({
  "Accept-Language": normalizeApiLang(lang),
});

/**
 * Merge language headers into fetch init. Does not force cache mode —
 * callers that need no-store should pass it via `init` or mergeNoStoreFetchInit.
 */
export const mergeLangFetchInit = (lang, init = {}) => {
  const headers = {
    ...(init.headers || {}),
    ...langFetchHeaders(lang),
  };
  return {
    ...init,
    headers,
  };
};

/** Convenience: URL with lang query + Accept-Language headers. */
export const langRequest = (url, lang, init = {}) => ({
  url: withLangQuery(url, lang),
  init: mergeLangFetchInit(lang, init),
});
