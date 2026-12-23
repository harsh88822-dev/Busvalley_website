/**
 * Shared helpers for bus booking UI.
 * Date formatting (locale-aware), location display, and trip/search utilities.
 */

import dayjs from "dayjs";
import isBetween from "dayjs/plugin/isBetween";
import customParseFormat from "dayjs/plugin/customParseFormat";
import languageData from "./lib/lang.config.json";

dayjs.extend(isBetween);
dayjs.extend(customParseFormat);

/** BCP-47 locale for Intl date formatting (`ar-u-nu-arab` → Eastern Arabic numerals). */
export const getAppDateLocale = (lang) => {
  switch (lang) {
    case "ar":
      return "ar-u-nu-arab";
    case "fr":
      return "fr-FR";
    case "afr":
      return "af-ZA";
    default:
      return "en-GB";
  }
};

const countArabicLetters = (text) =>
  (String(text).match(/[\u0600-\u06FF]/g) || []).length;

/** Fix per-letter broken Arabic (س ي ج ن ا ل) but keep word spaces (أفريكانو باص). */
export const normalizeArabicDisplay = (text) => {
  if (text == null) return "";
  let value = String(text).trim();
  if (!value) return value;

  value = value.replace(/[\u200B-\u200D\u2060\uFEFF\u00AD]/g, "");
  if (typeof value.normalize === "function") {
    value = value.normalize("NFC");
  }

  if (!/[\u0600-\u06FF]/.test(value)) return value;

  const parts = value.split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return value;

  const singleLetterParts = parts.filter((part) => countArabicLetters(part) === 1);
  const looksLikeBrokenLetters =
    parts.length >= 4 &&
    singleLetterParts.length >= Math.ceil(parts.length * 0.6);

  if (looksLikeBrokenLetters) {
    return parts.join("");
  }

  return value.replace(/\s{2,}/g, " ").trim();
};

/** Non-breaking spaces help html2canvas keep Arabic word gaps in PDF. */
export const preserveArabicWordSpaces = (text) => {
  const value = String(text || "");
  if (!value || !/[\u0600-\u06FF]/.test(value) || !/\s/.test(value)) {
    return value;
  }
  return value.replace(/ /g, "\u00A0");
};

export const isArabicText = (text) => /[\u0600-\u06FF]/.test(String(text || ""));

/** Normalize a single label for ticket / PDF (Arabic shaping + word spaces). */
export const formatTicketArabicText = (text) => {
  if (text == null) return "";
  const value = String(text).trim();
  if (!value) return value;
  return preserveArabicWordSpaces(normalizeArabicDisplay(value));
};

const TRIP_LABEL_KEYS = {
  economy: "side_bar_category_economy",
  elite: "side_bar_category_elite",
  business: "side_bar_category_business",
  vip: "side_bar_category_vip",
  luxury: "side_bar_category_luxury",
  hiace: "side_bar_bus_type_hiace",
  "hiace new design": "side_bar_bus_type_hiace_new",
  "hiace old design": "side_bar_bus_type_hiace_old",
  coaster: "side_bar_bus_type_coaster",
  "double decker bus": "side_bar_bus_type_double_decker",
  "mani bus (33)": "side_bar_bus_type_mani",
  "normal bus": "side_bar_bus_type_normal",
};

/** Translate known bus type / category labels from the API for the active language. */
export const localizedTripLabel = (value, lang = "en") => {
  const raw = String(value || "").trim();
  if (!raw) return raw;
  const key = TRIP_LABEL_KEYS[raw.toLowerCase()];
  return (key && languageData?.[key]?.[lang]) || raw;
};

const loadingLabel = () => {
  let lang = "en";
  try {
    lang = localStorage.getItem("lang") || "en";
  } catch (error) {
    lang = "en";
  }
  return languageData?.loading_text?.[lang] || "Loading...";
};

const isLoadingLabel = (value) => {
  if (value == null) return false;
  const text = String(value);
  if (text.includes("Loading...")) return true;
  return Object.values(languageData?.loading_text || {}).some(
    (label) => label && text.includes(label)
  );
};

/** Route line e.g. "الطور - القاهرة" — normalize each side of " - ". */
export const formatTicketRouteLabel = (label) => {
  if (label == null) return "";
  const value = String(label).trim();
  if (!value || isLoadingLabel(value)) return value;
  if (!value.includes(" - ")) return formatTicketArabicText(value);
  return value
    .split(" - ")
    .map((part) => formatTicketArabicText(part.trim()))
    .join(" - ");
};

/** Company name for ticket view / print / PDF. */
export const getTicketCompanyName = (ticket) => {
  if (!ticket || typeof ticket !== "object") return "";
  const raw =
    ticket.company_name ??
    ticket.companyName ??
    ticket.company ??
    "";
  return preserveArabicWordSpaces(normalizeArabicDisplay(raw));
};

function isDayjsLike(v) {
  return (
    v &&
    typeof v.toDate === "function" &&
    v.$d instanceof Date &&
    !isNaN(v.$d.getTime())
  );
}

/**
 * Parse API / stored date values into a Date for display.
 * Handles ISO strings, YYYY-MM-DD, DD/MM/YYYY, DD-MM-YYYY, timestamps, Date, dayjs.
 */
export const parseToDisplayDate = (dateInput) => {
  if (dateInput == null || dateInput === "") return null;
  if (dateInput instanceof Date && !isNaN(dateInput.getTime())) {
    return dateInput;
  }
  if (isDayjsLike(dateInput)) {
    return dateInput.toDate();
  }
  if (typeof dateInput === "number" && !isNaN(dateInput)) {
    const d = new Date(dateInput);
    return isNaN(d.getTime()) ? null : d;
  }
  const s = String(dateInput).trim();
  if (!s) return null;

  let d = dayjs(s, "YYYY-MM-DD", true);
  if (d.isValid()) return d.toDate();

  d = dayjs(s, ["DD/MM/YYYY", "D/M/YYYY", "DD-MM-YYYY", "D-M-YYYY"], true);
  if (d.isValid()) return d.toDate();

  d = dayjs(s, ["MM/DD/YYYY", "M/D/YYYY"], true);
  if (d.isValid()) return d.toDate();

  const fallback = new Date(s);
  if (!isNaN(fallback.getTime())) return fallback;

  d = dayjs(s);
  return d.isValid() ? d.toDate() : null;
};

/**
 * Format a date for UI labels (tickets, blogs, checkout, etc.) using the active site language.
 * @param {string|number|Date|import("dayjs").Dayjs} dateInput
 * @param {string} [lang="en"] - `webSettingData.language` (en | fr | afr | ar)
 */
export const formatDisplayDate = (dateInput, lang = "en") => {
  const date = parseToDisplayDate(dateInput);
  if (!date) return null;
  try {
    const locale = getAppDateLocale(lang);
    return new Intl.DateTimeFormat(locale, {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(date);
  } catch (error) {
    console.error("Error formatting date:", error);
    const d = dayjs(date);
    return d.isValid() ? d.format("DD/MM/YYYY") : null;
  }
};

/** Same output as formatDisplayDate — used across ticket/tracing components. */
export const dateForm = (dateInput, lang = "en") =>
  formatDisplayDate(dateInput, lang);

/**
 * Booking flow dates: always Western numerals in dd/mm/yyyy (en-GB),
 * regardless of site UI language (e.g. Arabic labels stay Arabic, dates stay English).
 */
export const formatBookingDate = (dateInput) => {
  const date = parseToDisplayDate(dateInput);
  if (!date) return null;
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(date);
  } catch (error) {
    console.error("Error formatting booking date:", error);
    const d = dayjs(date);
    return d.isValid() ? d.format("DD/MM/YYYY") : null;
  }
};

export const getLocation = (item, boardingAndDroppingPoint) => {
  // First, try to use the direct location names from the API response
  // Check all possible field name variations
  const pickupLocation =
    item?.PickupLocation ||
    item?.Pickupstand ||
    item?.pickup_location ||
    item?.pickup_stand ||
    item?.pick_location_name ||
    item?.pickLocationName ||
    item?.pickupLocationName;

  const dropLocation =
    item?.PickDropLocation ||
    item?.PickDropstand ||
    item?.drop_location ||
    item?.drop_stand ||
    item?.drop_location_name ||
    item?.dropLocationName ||
    item?.dropLocationName;

  if (
    pickupLocation &&
    dropLocation &&
    !isLoadingLabel(pickupLocation) &&
    !isLoadingLabel(dropLocation)
  ) {
    return formatTicketRouteLabel(`${pickupLocation} - ${dropLocation}`);
  }

  // If locations array is not loaded yet, show Loading...
  if (!boardingAndDroppingPoint || boardingAndDroppingPoint.length === 0) {
    const loading = loadingLabel();
    return `${loading} - ${loading}`;
  }

  // Try multiple possible field names for location IDs
  const drop_location_id =
    item?.drop_location_id ||
    item?.drop_stand_id ||
    item?.drop_stand ||
    item?.drop_location ||
    item?.dropLocationId ||
    item?.drop_location_id;

  const pick_location_id =
    item?.pick_location_id ||
    item?.pick_stand_id ||
    item?.pick_stand ||
    item?.pick_location ||
    item?.pickLocationId ||
    item?.pick_location_id;

  if (!pick_location_id || !drop_location_id) {
    const loading = loadingLabel();
    return `${loading} - ${loading}`;
  }

  // Find locations - check both 'id' and 'location_id' fields, and handle type coercion
  const pick = boardingAndDroppingPoint?.find(
    (pickLocation) => {
      const locationId = pickLocation?.id || pickLocation?.location_id;
      const pickId = pick_location_id;
      if (!pickId || !locationId) return false;

      // Try multiple comparison methods with type coercion
      return (
        locationId === pickId ||
        locationId == pickId ||
        String(locationId).trim() === String(pickId).trim() ||
        Number(locationId) === Number(pickId) ||
        parseInt(locationId, 10) === parseInt(pickId, 10)
      );
    }
  );

  const drop = boardingAndDroppingPoint?.find(
    (dropLocation) => {
      const locationId = dropLocation?.id || dropLocation?.location_id;
      const dropId = drop_location_id;
      if (!dropId || !locationId) return false;

      // Try multiple comparison methods with type coercion
      return (
        locationId === dropId ||
        locationId == dropId ||
        String(locationId).trim() === String(dropId).trim() ||
        Number(locationId) === Number(dropId) ||
        parseInt(locationId, 10) === parseInt(dropId, 10)
      );
    }
  );

  // Get names - check both 'name' and 'location_name' fields
  const loading = loadingLabel();
  const pickName = pick?.name || pick?.location_name || loading;
  const dropName = drop?.name || drop?.location_name || loading;

  // If we still have Loading, log for debugging
  if (isLoadingLabel(pickName) || isLoadingLabel(dropName)) {
    console.warn("⚠️ Location name not found:", {
      pick_location_id,
      drop_location_id,
      pickFound: !!pick,
      dropFound: !!drop,
      locationsAvailable: boardingAndDroppingPoint?.length,
      sampleLocation: boardingAndDroppingPoint?.[0],
      itemKeys: Object.keys(item || {})
    });
  }

  return formatTicketRouteLabel(`${pickName} - ${dropName}`);
};

/** Coalesce concurrent boarding lookups only — no persistent stale cache. */
const tripBoardingsListInflight = new Map();

/**
 * Prefer explicit API fields for the passenger's boarding / sub-trip departure time.
 */
export const getTicketBoardingTimeFromPayload = (item) => {
  if (!item || typeof item !== "object") return "";
  const keys = [
    "boarding_startime",
    "boarding_time",
    "board_time",
    "pick_stand_time",
    "pickup_time",
    "subtrip_startime",
    "subtrip_start_time",
    "subtrip_starttime",
    "subtrip_time",
    "sub_startime",
    "pickup_departure_time",
  ];
  for (const k of keys) {
    const v = item[k];
    if (v != null && String(v).trim() !== "") return String(v).trim();
  }
  return "";
};

/**
 * Given boardings from `/triplist/boardings/:tripId`, return `time` for the ticket's pickup row.
 */
export const getBoardingTimeFromBoardingsList = (boardings, pickStandId) => {
  if (!Array.isArray(boardings) || pickStandId == null || pickStandId === "")
    return "";
  const pid = String(pickStandId).trim();
  const row = boardings.find(
    (b) =>
      String(b?.id) === pid ||
      String(b?.pickid) === pid ||
      String(b?.pick_stand_id) === pid
  );
  const t = row?.time;
  return t != null && String(t).trim() !== "" ? String(t).trim() : "";
};

/**
 * Fetch boarding list once per trip and resolve pickup `time` (sub-trip departure at that stop).
 */
export async function fetchTicketBoardingTimeFromApi(tripId, pickStandId, lang) {
  if (tripId == null || tripId === "" || pickStandId == null || pickStandId === "")
    return "";

  const tid = String(tripId);
  const apiLang =
    String(lang || (typeof window !== "undefined" ? localStorage.getItem("lang") : "") || "en")
      .toLowerCase()
      .startsWith("ar")
      ? "ar"
      : "en";
  const cacheKey = `${tid}:${apiLang}`;
  let inflight = tripBoardingsListInflight.get(cacheKey);

  if (!inflight) {
    const base = process.env.REACT_APP_API_MODULE_DOMAIN;
    const url = `${base}/triplist/boardings/${tid}?lang=${apiLang}&language=${apiLang}`;
    inflight = fetch(url, {
      headers: { "Accept-Language": apiLang },
    })
      .then((r) => r.json())
      .then((res) => {
        const data = Array.isArray(res?.data) ? res.data : [];
        tripBoardingsListInflight.delete(cacheKey);
        return data;
      })
      .catch(() => {
        tripBoardingsListInflight.delete(cacheKey);
        return [];
      });
    tripBoardingsListInflight.set(cacheKey, inflight);
  }

  const list = await inflight;

  return getBoardingTimeFromBoardingsList(list, pickStandId);
}

/** Sync fallback for ticket cards before async boarding lookup completes. */
export const getTicketListDepartureTimeSync = (item) => {
  const fromPayload = getTicketBoardingTimeFromPayload(item);
  if (fromPayload) return fromPayload;
  return item?.startime != null ? String(item.startime).trim() : "";
};

export { getTicketDisplayJourneyDate } from "./helpers/bookingJourney.js";

export const getMaxValue = (array) => {
  return array?.reduce(function (prev, current) {
    return Math.max(prev, current.adult_fair);
  }, 0);
};

export const getMinValue = (array) => {
  if (!Array.isArray(array) || array.length === 0) return Infinity;
  var len = array.length,
    min = Infinity;
  while (len--) {
    if (Number(array[len].adult_fair) < min) {
      min = Number(array[len].adult_fair);
    }
  }
  return min;
};

export const compareTime = (busObj) => {
  const { busType, arrivalTime, departureTime, filterBus, durationArray } =
    busObj;
  const arrivalArray = [];
  const departureArray = [];
  const array = [];
  const format = "hh:mm:ss";

  if (arrivalTime) {
    for (let i = 0; i < durationArray?.length; i++) {
      const start = durationArray[i].start;
      const end = durationArray[i].end;
      const startTime = dayjs(start, format);
      const endTime = dayjs(end, format);
      for (let j = 0; j < filterBus?.length; j++) {
        const item = filterBus[j];
        const Time = convertTime12to24(item.end_time);
        const arrivalTime = dayjs(Time, format);
        if (arrivalTime.isBetween(startTime, endTime)) {
          arrivalArray.push(item);
        }
      }
    }
    return arrivalArray;
  } else if (departureTime) {
    for (let i = 0; i < durationArray?.length; i++) {
      const start = durationArray[i].start;
      const end = durationArray[i].end;
      const startTime = dayjs(start, format);
      const endTime = dayjs(end, format);
      for (let j = 0; j < filterBus?.length; j++) {
        const item = filterBus[j];
        const Time = convertTime12to24(item.start_time);
        const arrivalTime = dayjs(Time, format);
        if (arrivalTime.isBetween(startTime, endTime)) {
          departureArray.push(item);
        }
      }
    }
    return departureArray;
  } else if (busType) {
    for (let i = 0; i < durationArray?.length; i++) {
      const item = durationArray[i];
      for (let j = 0; j < filterBus?.length; j++) {
        const element = filterBus[j];
        if (element.fleet_id === item) {
          array.push(element);
        }
      }
    }
    return array;
  }
};

/**
 * Normalize trip times for comparisons. Accepts 12h ("2:30 PM") or 24h ("14:30").
 * Never throws — missing or malformed API values return "00:00".
 */
export const convertTime12to24 = (time12h) => {
  if (time12h == null || time12h === "") return "00:00";
  const raw = String(time12h).trim();
  if (!raw) return "00:00";

  const upper = raw.toUpperCase();
  const hasAm = /\bAM\b/.test(upper);
  const hasPm = /\bPM\b/.test(upper);
  const modifier = hasPm ? "PM" : hasAm ? "AM" : null;

  const timeMatch = raw.match(/(\d{1,2}):(\d{2})(?::\d{2})?/);
  if (!timeMatch) return "00:00";

  let hStr = timeMatch[1];
  const mStr = timeMatch[2] || "00";

  if (modifier) {
    if (hStr === "12") {
      hStr = "00";
    }
    if (modifier === "PM") {
      hStr = String(parseInt(hStr, 10) + 12);
    }
  }

  let h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  if (isNaN(h) || isNaN(m)) return "00:00";
  h = Math.min(23, Math.max(0, h));
  const mm = Math.min(59, Math.max(0, m));
  return `${String(h).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
};

export const getPicLocation = (location, values) => {
  if (!Array.isArray(location)) return -1;
  return location.findIndex((locationName) => {
    return String(locationName.id) === String(values.pick_location);
  });
};

export const getDropLocation = (location, values) => {
  if (!Array.isArray(location)) return -1;
  return location.findIndex((locationName) => {
    return String(locationName.id) === String(values.drop_location);
  });
};

export const isRegurnDateValid = (date) => {
  if (!date || date === "" || date === "NaN-NaN-NaN") {
    return true; // Invalid date (no return date selected)
  }
  return date?.split("-").includes("NaN");
};

export const toUpperFirst = (string) => {
  if (!string || typeof string !== "string") return "";
  return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
};

export const FirstLetterUppercase = (text) => {
  if (!text || typeof text !== "string") return "";
  const arr = text.split(" ");

  for (let i = 0; i < arr.length; i++) {
    arr[i] = arr[i].charAt(0).toUpperCase() + arr[i].slice(1);
  }

  const str2 = arr.join(" ");
  return str2;
};

const api_url = `${process.env.REACT_APP_API_MODULE_DOMAIN}/website/seetings`;

export const getSettingsData = async () => {
  const response = await fetch(api_url);
  var data = await response.json();
  return data;
};

export const busType = (fleet, fleetId) => {
  const result = fleet?.find((item) => item?.id === fleetId);
  return result?.type;
};
