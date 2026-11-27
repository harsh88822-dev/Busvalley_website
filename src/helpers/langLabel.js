/** Safe read from lang.config.json-style objects `{ en, ar, fr, ... }`. */
export const getLangLabel = (strings, lang, fallback = "") => {
  if (!strings || typeof strings !== "object") return fallback;
  return strings[lang] ?? strings.en ?? strings.ar ?? fallback;
};

const mergeLangEntry = (localEntry, apiEntry) => {
  if (!localEntry) return apiEntry || {};
  if (!apiEntry) return localEntry;
  const merged = { ...localEntry };
  Object.entries(apiEntry).forEach(([code, value]) => {
    if (value != null && String(value).trim() !== "") {
      merged[code] = value;
    }
  });
  return merged;
};

/**
 * Merge API localize/strings over local lang.config.json.
 * Local translations fill gaps when API only ships English for a key.
 */
export const mergeLanguageBundles = (localBundle, apiBundle) => {
  if (!apiBundle || typeof apiBundle !== "object") {
    return localBundle || {};
  }
  if (!localBundle || typeof localBundle !== "object") {
    return apiBundle;
  }

  const merged = { ...localBundle };
  Object.keys(apiBundle).forEach((key) => {
    const apiEntry = apiBundle[key];
    const localEntry = localBundle[key];
    if (
      apiEntry &&
      typeof apiEntry === "object" &&
      !Array.isArray(apiEntry)
    ) {
      merged[key] = mergeLangEntry(localEntry, apiEntry);
    } else if (apiEntry != null && String(apiEntry).trim() !== "") {
      merged[key] = apiEntry;
    }
  });
  return merged;
};

/** Resolve one key from merged local + API language bundles. */
export const getLocalizedString = (
  key,
  lang,
  localBundle,
  apiBundle,
  fallback = ""
) => {
  const localEntry = localBundle?.[key];
  const apiEntry = apiBundle?.[key];
  return (
    getLangLabel(apiEntry, lang) ||
    getLangLabel(localEntry, lang) ||
    getLangLabel(apiEntry, "en") ||
    getLangLabel(localEntry, "en") ||
    fallback
  );
};

/** English + Arabic pair for bilingual ticket labels. */
export const getBilingualLabelPair = (strings, fallbackEn = "") => {
  if (!strings || typeof strings !== "object") {
    return { en: fallbackEn, ar: "" };
  }
  return {
    en: strings.en ?? fallbackEn,
    ar: strings.ar ?? "",
  };
};
