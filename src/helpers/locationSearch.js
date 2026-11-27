/**
 * City search for the home form.
 * Display uses the API localized `name` for the active language.
 * Client-side filter also matches `name_ar` + `name_en` when present.
 * Matching folds Arabic spelling differences (alef, taa marbuta, "ال").
 */

export const foldSearchText = (value) =>
  String(value || "")
    .normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ـ/g, "")
    .replace(/[\u200e\u200f]/g, "")
    .toLowerCase()
    .replace(/(^|\s)ال/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

const asLocationFields = (locationOrName) => {
  if (locationOrName && typeof locationOrName === "object") {
    return {
      name: String(locationOrName.name ?? locationOrName.label ?? "").trim(),
      name_ar: String(locationOrName.name_ar ?? "").trim(),
      name_en: String(locationOrName.name_en ?? "").trim(),
    };
  }
  return {
    name: String(locationOrName || "").trim(),
    name_ar: "",
    name_en: "",
  };
};

/** Visible label: API localized `name` (with AR/EN fallbacks). */
export const locationOptionLabel = (locationOrName) => {
  const fields = asLocationFields(locationOrName);
  return fields.name || fields.name_ar || fields.name_en;
};

/**
 * Search haystack: localized name plus raw bilingual strings so typing
 * either language still finds the city while labels stay language-specific.
 */
export const locationSearchBlob = (locationOrName) => {
  const fields = asLocationFields(locationOrName);
  return [fields.name, fields.name_ar, fields.name_en]
    .filter(Boolean)
    .filter((value, index, all) => all.indexOf(value) === index)
    .join(" ");
};

export const textMatchesQuery = (haystack, query) => {
  const q = foldSearchText(query);
  if (!q) return true;
  const hay = foldSearchText(haystack);
  if (hay.includes(q)) return true;
  const tokens = q.split(" ").filter(Boolean);
  return tokens.length > 1 && tokens.every((token) => hay.includes(token));
};
