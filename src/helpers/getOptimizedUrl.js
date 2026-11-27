/** Collapse duplicate slashes (keeps `https://`). */
export const normalizeMediaUrl = (url) => {
  if (!url || typeof url !== "string") return "";
  return url.replace(/([^:]\/)\/+/g, "$1");
};

/** Current website media origin from API env (e.g. https://app.busvalley.com). */
export const getMediaSiteBase = () => {
  const apiBase = String(process.env.REACT_APP_API_MODULE_DOMAIN || "").replace(
    /\/$/,
    ""
  );
  if (!apiBase) return "";
  return apiBase.replace(/\/modules\/api\/v1$/i, "");
};

/**
 * Older deploys stored absolute URLs like:
 *   https://data.busvalley.net/busvalley_new/public/image/...
 * Rewrite those to the current host + /public/...
 */
export const rewriteLegacyMediaHost = (url) => {
  if (!url || typeof url !== "string") return "";
  const siteBase = getMediaSiteBase();
  if (!siteBase) return normalizeMediaUrl(url);

  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    const legacyHosts = [
      "data.busvalley.net",
      "data.busvalley.com",
      "laravel.sobeek.com",
      "www.busvalley.net",
    ];
    if (!legacyHosts.includes(host)) {
      return normalizeMediaUrl(url);
    }

    let path = parsed.pathname || "";
    path = path.replace(/^\/busvalley_new(?=\/|$)/i, "");
    if (!path.startsWith("/")) path = `/${path}`;
    return normalizeMediaUrl(`${siteBase}${path}${parsed.search || ""}`);
  } catch {
    return normalizeMediaUrl(url);
  }
};

/**
 * Resolve API media paths (`/public/image/...` or `image/...`) to absolute URLs.
 * Also remaps legacy absolute hosts after API cutover.
 * Leaves bundled website assets alone (`/static/...`, data URLs, etc.).
 */
export const resolveAssetUrl = (pathOrUrl) => {
  if (!pathOrUrl || typeof pathOrUrl !== "string") return "";
  const trimmed = pathOrUrl.trim();
  if (!trimmed) return "";

  // Local CRA/webpack assets and inline images must stay on the website host.
  if (
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("/static/") ||
    trimmed.startsWith("static/") ||
    trimmed.startsWith("./") ||
    trimmed.startsWith("../")
  ) {
    return trimmed;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return rewriteLegacyMediaHost(trimmed);
  }

  const siteBase = getMediaSiteBase();
  if (!siteBase) return normalizeMediaUrl(trimmed);

  let path = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  path = path.replace(/^\/busvalley_new(?=\/|$)/i, "");

  // Relative API media usually lives under /public/
  if (
    !path.startsWith("/public/") &&
    (path.startsWith("/image/") || path.startsWith("/uploads/"))
  ) {
    path = `/public${path}`;
  }

  return normalizeMediaUrl(`${siteBase}${path}`);
};

export const getOptimizedUrl = (url, width = 800, quality = 80) => {
  const resolved = resolveAssetUrl(url);
  if (!resolved) return "";
  if (resolved.startsWith("http")) {
    return `https://wsrv.nl/?url=${encodeURIComponent(resolved)}&w=${width}&output=webp&q=${quality}`;
  }
  return resolved;
};
