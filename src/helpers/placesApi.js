/**
 * Place-related API fetches with UI language attached.
 * Display labels come from API `name` / `place` / `stand_name` — IDs stay unchanged.
 */

import {
  getActiveUiLang,
  mergeLangFetchInit,
  withLangQuery,
} from "./apiLanguage.js";
import { mergeNoStoreFetchInit } from "./fetchWithNoCache.js";

const moduleBase = () =>
  String(process.env.REACT_APP_API_MODULE_DOMAIN || "").replace(/\/$/, "");

export const fetchLocationsCatalog = async (lang) => {
  const base = moduleBase();
  if (!base) return [];
  const apiLang = getActiveUiLang(lang);
  const response = await fetch(
    withLangQuery(`${base}/locations`, apiLang),
    mergeLangFetchInit(apiLang)
  );
  const result = await response.json();
  return Array.isArray(result?.data) ? result.data : [];
};

export const fetchStandsCatalog = async (lang, init = {}) => {
  const base = moduleBase();
  if (!base) return [];
  const apiLang = getActiveUiLang(lang);
  const response = await fetch(
    withLangQuery(`${base}/stands`, apiLang),
    mergeNoStoreFetchInit(mergeLangFetchInit(apiLang, init))
  );
  const result = await response.json();
  return Array.isArray(result?.data) ? result.data : [];
};

export const fetchBoardingsForTrip = async (tripKey, lang, init = {}) => {
  const base = moduleBase();
  if (!base || !tripKey) return [];
  const apiLang = getActiveUiLang(lang);
  const response = await fetch(
    withLangQuery(`${base}/triplist/boardings/${tripKey}`, apiLang),
    mergeNoStoreFetchInit(mergeLangFetchInit(apiLang, init))
  );
  const result = await response.json();
  return Array.isArray(result?.data) ? result.data : [];
};

export const fetchDroppingsForTrip = async (tripKey, lang, init = {}) => {
  const base = moduleBase();
  if (!base || !tripKey) return [];
  const apiLang = getActiveUiLang(lang);
  const response = await fetch(
    withLangQuery(`${base}/triplist/droppings/${tripKey}`, apiLang),
    mergeNoStoreFetchInit(mergeLangFetchInit(apiLang, init))
  );
  const result = await response.json();
  return Array.isArray(result?.data) ? result.data : [];
};

/** POST /triplist with lang query + Accept-Language (+ form fields). */
export const postTriplist = async ({
  pickLocationId,
  dropLocationId,
  journeyDate,
  returnDate,
  pickstand,
  lang,
  init = {},
}) => {
  const base = moduleBase();
  if (!base || !pickLocationId || !dropLocationId || !journeyDate) {
    return { ok: false, data: [], error: "missing_params" };
  }
  const apiLang = getActiveUiLang(lang);
  const formData = new FormData();
  formData.append("pick_location_id", String(pickLocationId));
  formData.append("drop_location_id", String(dropLocationId));
  formData.append("journeydate", journeyDate);
  formData.append("lang", apiLang);
  formData.append("language", apiLang);
  if (returnDate) formData.append("returnDate", returnDate);
  if (pickstand != null && String(pickstand).trim() !== "") {
    formData.append("pickstand", String(pickstand).trim());
  }

  const response = await fetch(
    withLangQuery(`${base}/triplist`, apiLang),
    mergeNoStoreFetchInit(
      mergeLangFetchInit(apiLang, {
        ...init,
        method: "POST",
        body: formData,
      })
    )
  );
  const result = await response.json();
  const data = Array.isArray(result?.data) ? result.data : [];
  return {
    ok: result?.status === "success",
    data,
    raw: result,
    response,
  };
};

/** Localized city label from a locations catalog row. */
export const locationDisplayName = (row) => {
  if (!row) return "";
  return String(row.name || row.name_ar || row.name_en || "").trim();
};
