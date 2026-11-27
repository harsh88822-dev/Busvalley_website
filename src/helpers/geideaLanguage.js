/**
 * Geidea HPP supports "en" and "ar" only (defaults to "en").
 * Map site language (en | fr | afr | ar) to Geidea checkout language.
 */
export const resolveGeideaLanguage = (siteLanguage) => {
  const code = String(siteLanguage || "en").toLowerCase().trim();
  if (code === "ar" || code.startsWith("ar-")) return "ar";
  return "en";
};

/** Append language to Geidea HPP iframe URL (fallback if session was created without it). */
export const appendGeideaLanguageToUrl = (url, siteLanguage) => {
  if (!url) return url;
  const language = resolveGeideaLanguage(siteLanguage);
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}language=${encodeURIComponent(language)}`;
};
