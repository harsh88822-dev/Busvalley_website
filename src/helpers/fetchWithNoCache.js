/**
 * Fetch options for booking APIs — avoid stale triplist/seat layout in browser cache.
 * Uses fetch `cache: "no-store"` only (no Cache-Control request headers — those
 * trigger CORS preflight failures on APIs that don't allow them).
 */
export const NO_STORE_FETCH_INIT = {
  cache: "no-store",
};

export const mergeNoStoreFetchInit = (init = {}) => ({
  ...init,
  cache: "no-store",
});

/** Append a cache-bust query param to GET URLs (some proxies ignore cache mode). */
export const withCacheBust = (url) => {
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}_=${Date.now()}`;
};
