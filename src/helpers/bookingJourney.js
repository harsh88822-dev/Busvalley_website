import dayjs from "dayjs";
import {
  getActiveUiLang,
  mergeLangFetchInit,
  withLangQuery,
} from "./apiLanguage.js";
import { mergeNoStoreFetchInit } from "./fetchWithNoCache.js";
import { getTripListingFare } from "./seatPricing.js";

/** Trip needs boarding point before seat map (overnight / midnight legs). */
export const tripRequiresPickstand = (tripData) => {
  const flag = tripData?.requires_pickstand;
  return flag === true || flag === 1 || flag === "1";
};

/** pickup_points[].id — API pickstand for overnight legs. */
export const resolvePickupPointId = (point) => {
  if (!point) return "";
  const id = point.id ?? point.pickid ?? point.pick_stand_id;
  return id != null && String(id).trim() !== "" ? String(id).trim() : "";
};

/** Match pick/drop row id across triplist + boardings API shapes. */
export const resolvePointRowId = (point) => {
  if (!point) return "";
  const id = point.id ?? point.pickid ?? point.dropid ?? point.pick_stand_id;
  return id != null && String(id).trim() !== "" ? String(id).trim() : "";
};

/** Build stand id → name map from GET /stands. */
export const buildStandNameLookup = (stands) => {
  const lookup = new Map();
  if (!Array.isArray(stands)) return lookup;
  stands.forEach((stand) => {
    const id = stand?.id;
    const name = stand?.name;
    if (id != null && name != null && String(name).trim() !== "") {
      lookup.set(String(id), String(name).trim());
    }
  });
  return lookup;
};

/**
 * Build the boarding/dropping label from API localized fields.
 * Prefer stand_name / place / name; detail is last (often the city only).
 */
export const resolvePointDisplayName = (point, detailRow, standLookup) => {
  const standId = detailRow?.stand_id ?? point?.stand_id;
  const lookedUp =
    standId != null && standLookup instanceof Map
      ? standLookup.get(String(standId)) || ""
      : "";
  const standName = String(
    point?.stand_name ??
      detailRow?.stand_name ??
      detailRow?.name ??
      lookedUp ??
      ""
  ).trim();
  const place = String(point?.place ?? "").trim();
  const name = String(point?.name ?? "").trim();
  const detail = String(point?.detail ?? detailRow?.detail ?? "").trim();
  return standName || place || name || detail;
};

/**
 * Triplist `place` is often the city only (e.g. القاهرة).
 * Merge boardings/droppings + GET /stands so the dropdown shows the stop name.
 */
export const enrichPickupDropPoints = (points, detailRows, standLookup) => {
  if (!Array.isArray(points)) return [];

  return points.map((point) => {
    const pointId = resolvePointRowId(point);
    const detailRow = Array.isArray(detailRows)
      ? detailRows.find((row) => resolvePointRowId(row) === pointId)
      : null;
    const standId = detailRow?.stand_id ?? point?.stand_id;

    return {
      ...point,
      ...(standId != null && String(standId).trim() !== ""
        ? { stand_id: standId }
        : {}),
      _displayName: resolvePointDisplayName(point, detailRow, standLookup),
    };
  });
};

/** Display name for boarding/dropping dropdown labels. */
export const resolveBoardingPointName = (point) => {
  if (!point) return "";
  if (point._displayName) return String(point._displayName).trim();
  const name =
    point.stand_name ?? point.place ?? point.name ?? point.detail ?? "";
  return String(name).trim();
};

/** Subtrip key for /triplist/boardings|droppings — never main trip_id when subtrip exists. */
export const resolveBoardingsTripKey = (tripData, tripId = "") => {
  const key =
    tripData?.subtripId ??
    tripData?.id ??
    tripId ??
    tripData?.trip_id ??
    tripData?.tripid ??
    "";
  return key != null && String(key).trim() !== "" ? String(key).trim() : "";
};

export const hasTriplistPickupDropPoints = (tripData) => {
  const pickup = tripData?.pickup_points;
  const drop = tripData?.drop_points;
  return (
    Array.isArray(pickup) &&
    pickup.length > 0 &&
    Array.isArray(drop) &&
    drop.length > 0
  );
};

/** Route-level seats from triplist (search OD pair). Shown on cards when API sends a value. */
export const getTripListSeatCount = (tripData) => {
  const raw = tripData?.available_seat;
  if (raw == null || String(raw).trim() === "") return null;
  const seats = Number(raw);
  if (!Number.isFinite(seats) || seats < 0) return null;
  return seats;
};

export const shouldShowTripListSeatCount = (tripData) =>
  getTripListSeatCount(tripData) != null;

/** Match a triplist row to the card's trip (subtrip id preferred). */
export const findTriplistTrip = (trips, tripData) => {
  if (!Array.isArray(trips) || !tripData) return null;
  const keys = new Set(
    [tripData.subtripId, tripData.id, tripData.trip_id]
      .filter((k) => k != null && String(k).trim() !== "")
      .map(String)
  );
  return (
    trips.find(
      (t) => keys.has(String(t.id)) || keys.has(String(t.subtripId))
    ) || null
  );
};

const resolveTriplistLocationIds = (searchInfo, tripData) => ({
  pickLocationId:
    searchInfo?.pickLocation ??
    searchInfo?.pick_location_id ??
    tripData?.pick_location_id,
  dropLocationId:
    searchInfo?.dropLocation ??
    searchInfo?.drop_location_id ??
    tripData?.drop_location_id,
});

/** POST /triplist — optional pickstand for pickstand-exact available_seat. */
export const fetchTriplist = async ({
  pickLocationId,
  dropLocationId,
  journeyDate,
  returnDate,
  pickstand,
  lang,
}) => {
  const base = process.env.REACT_APP_API_MODULE_DOMAIN;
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

  try {
    const response = await fetch(
      withLangQuery(`${base}/triplist`, apiLang),
      mergeNoStoreFetchInit(
        mergeLangFetchInit(apiLang, {
          method: "POST",
          body: formData,
        })
      )
    );
    const result = await response.json();
    const data = Array.isArray(result?.data) ? result.data : [];
    return { ok: result?.status === "success", data, raw: result };
  } catch (error) {
    return { ok: false, data: [], error };
  }
};

/** Re-call triplist with pickstand after boarding is chosen; returns available_seat for this trip. */
export const fetchTriplistSeatCountForTrip = async ({
  tripData,
  searchInfo,
  pickstand,
  lang,
}) => {
  const { pickLocationId, dropLocationId } = resolveTriplistLocationIds(
    searchInfo,
    tripData
  );
  const journeyDate = getSearchJourneyDate(searchInfo);
  const returnDate = searchInfo?.returnDate
    ? getSearchJourneyDate({ journeydate: searchInfo.returnDate })
    : "";

  if (!pickstand || !journeyDate || !pickLocationId || !dropLocationId) {
    return null;
  }

  const result = await fetchTriplist({
    pickLocationId,
    dropLocationId,
    journeyDate,
    returnDate: returnDate || undefined,
    pickstand: String(pickstand).trim(),
    lang,
  });
  if (!result.ok) return null;

  return getTripListSeatCount(findTriplistTrip(result.data, tripData));
};

/** Card display: pickstand-exact count overrides route reference when set. */
export const getDisplayTripSeatCount = (tripData, pickstandSeatCount) => {
  if (pickstandSeatCount != null) return pickstandSeatCount;
  return getTripListSeatCount(tripData);
};

export const shouldShowDisplayTripSeatCount = (tripData, pickstandSeatCount) =>
  getDisplayTripSeatCount(tripData, pickstandSeatCount) != null;

export const getPickupPointIdFromBoarding = (boardingInfo) => {
  const id = boardingInfo?.stand_id;
  return id != null && String(id).trim() !== "" ? String(id).trim() : "";
};

export const getDroppingPointId = (droppingInfo) => {
  const id = droppingInfo?.stand_id;
  return id != null && String(id).trim() !== "" ? String(id).trim() : "";
};

/** Boarding + dropping must be chosen before the seat map (all routes). */
export const canShowSeatMap = (boardingInfo, droppingInfo) =>
  Boolean(getPickupPointIdFromBoarding(boardingInfo)) &&
  Boolean(getDroppingPointId(droppingInfo));

/**
 * User search calendar date for triplist / seatnew / checkseats / payment.
 * Never boarding_date, busStartDate, or +1 day adjustments.
 */
export const getSearchJourneyDate = (searchInfo) => {
  const raw = searchInfo?.journeydate ?? searchInfo?.journeyDate ?? "";
  if (!raw || String(raw).trim() === "" || String(raw).includes("Invalid")) {
    return "";
  }
  const d = dayjs(raw);
  return d.isValid() ? d.format("YYYY-MM-DD") : "";
};

/**
 * Home-page popular trip click only.
 * Backend sets default_journey_date per route (incl. overnight legs).
 * Fallback tomorrow matches Section Three API spec when field is missing.
 */
export const resolvePopularTripJourneyDate = (trip) => {
  const apiDate = dayjs(trip?.default_journey_date);
  if (apiDate.isValid()) return apiDate.format("YYYY-MM-DD");
  return dayjs().add(1, "day").format("YYYY-MM-DD");
};

/**
 * /journey/trips omits company + category — enrich from triplist match.
 */
const findTriplistMatch = (trips, journeyTrip) => {
  if (!Array.isArray(trips) || trips.length === 0) return null;

  const targetId =
    journeyTrip?.subtrip_id ??
    journeyTrip?.subtripId ??
    journeyTrip?.trip_id ??
    journeyTrip?.id;

  if (targetId != null && String(targetId).trim() !== "") {
    const byId = trips.find(
      (trip) =>
        String(trip.subtripId ?? trip.subtrip_id ?? trip.trip_id ?? trip.id) ===
        String(targetId)
    );
    if (byId) return byId;
  }

  const companyName = journeyTrip?.companyName ?? journeyTrip?.company_name;
  if (companyName) {
    const byCompany = trips.find(
      (trip) =>
        (trip.companyName ?? trip.company_name) === companyName ||
        String(trip.company_id ?? trip.companyId) ===
          String(journeyTrip.company_id ?? journeyTrip.companyId)
    );
    if (byCompany) return byCompany;
  }

  return trips[0];
};

export const prioritizeJourneyTripInTriplist = (trips, journeyTrip) => {
  if (!Array.isArray(trips) || trips.length <= 1) return trips || [];
  const match = findTriplistMatch(trips, journeyTrip);
  if (!match) return trips;
  const matchId = String(
    match.subtripId ?? match.subtrip_id ?? match.trip_id ?? match.id
  );
  const rest = trips.filter(
    (trip) =>
      String(trip.subtripId ?? trip.subtrip_id ?? trip.trip_id ?? trip.id) !==
      matchId
  );
  return [match, ...rest];
};

export const enrichJourneyTripFromTriplist = async (trip, lang) => {
  if (!trip?.pick_location_id || !trip?.drop_location_id) return trip;

  const base = process.env.REACT_APP_API_MODULE_DOMAIN;
  if (!base) return trip;

  const apiLang = getActiveUiLang(lang);
  try {
    const formData = new FormData();
    formData.append("pick_location_id", String(trip.pick_location_id));
    formData.append("drop_location_id", String(trip.drop_location_id));
    formData.append("journeydate", resolvePopularTripJourneyDate(trip));
    formData.append("lang", apiLang);
    formData.append("language", apiLang);

    const response = await fetch(
      withLangQuery(`${base}/triplist`, apiLang),
      mergeNoStoreFetchInit(
        mergeLangFetchInit(apiLang, {
          method: "POST",
          body: formData,
        })
      )
    );
    const result = await response.json();
    const match = findTriplistMatch(result?.data, trip);
    if (!match) return trip;

    const listingFare = getTripListingFare(match);

    return {
      ...trip,
      subtripId: match.subtripId ?? match.subtrip_id ?? trip.subtripId,
      subtrip_id: match.subtripId ?? match.subtrip_id ?? trip.subtrip_id,
      trip_id: match.trip_id ?? trip.trip_id,
      companyName: match.companyName ?? match.company_name ?? trip.companyName,
      company_name: match.companyName ?? match.company_name ?? trip.company_name,
      trip_category: match.trip_category ?? trip.trip_category,
      trip_bus_types: match.trip_bus_types ?? trip.trip_bus_types,
      total_seat: match.total_seat ?? trip.total_seat,
      luggage_service: match.luggage_service ?? trip.luggage_service,
      adult_fair: listingFare,
      seatclass_price: match.seatclass_price ?? trip.seatclass_price,
      subtrip_seatclass:
        match.subtrip_seatclass ?? match.subtripSeatclass ?? trip.subtrip_seatclass,
      seatclass: match.seatclass ?? trip.seatclass,
      bus_images: match.bus_images ?? trip.bus_images,
      cancelation_policy:
        match.cancelation_policy ??
        match.cancellation_policy ??
        trip.cancelation_policy,
    };
  } catch {
    return trip;
  }
};

export const enrichJourneyTrips = async (trips, lang) => {
  if (!Array.isArray(trips) || trips.length === 0) return [];
  const results = await Promise.allSettled(
    trips.map((trip) => enrichJourneyTripFromTriplist(trip, lang))
  );
  return results.map((result, index) =>
    result.status === "fulfilled" ? result.value : trips[index]
  );
};

/** Trip includes baggage / luggage allowance (API: luggage_service = 1). */
export const hasLuggageService = (trip) => {
  const value = trip?.luggage_service;
  return value === 1 || value === "1" || value === true;
};

export const getOutboundSearchDate = (returnFirstJourneyInfo) =>
  getSearchJourneyDate(returnFirstJourneyInfo);

export const getReturnSearchDate = (searchInfo) =>
  getSearchJourneyDate(searchInfo);

/** Display on ticket list: boarding day from API, not raw search date. */
export const getTicketDisplayJourneyDate = (ticket) =>
  ticket?.boarding_date ||
  ticket?.boardingDate ||
  ticket?.journeydata ||
  ticket?.journey_date ||
  "";

export const isEmptySeatLayoutResponse = (result) =>
  !result ||
  !Array.isArray(result?.seatlayout) ||
  result.seatlayout.length === 0;

/** Round-trip return leg location IDs (swapped vs outbound). */
export const getRoundTripReturnLocationIds = (returnFirstJourneyInfo) => ({
  return_pick_location_id: returnFirstJourneyInfo?.dropLocation,
  return_drop_location_id: returnFirstJourneyInfo?.pickLocation,
});

/** Short display date for midnight boarding, e.g. "26 Jun". */
export const formatBoardsDateLabel = (dateInput) => {
  const d = dayjs(dateInput);
  return d.isValid() ? d.format("D MMM") : "";
};

/**
 * Calendar day when passenger boards at this pickup (display only).
 * Uses API boarding_date on the point when present; never mutates API journey date.
 */
export const getPickupBoardingCalendarDate = (
  point,
  searchJourneyDate,
  tripData
) => {
  const apiDate =
    point?.boarding_date ??
    point?.boardingDate ??
    point?.boards_date ??
    point?.boardsDate;
  if (apiDate) {
    const parsed = dayjs(apiDate);
    if (parsed.isValid()) return parsed;
  }

  const search = dayjs(getSearchJourneyDate({ journeydate: searchJourneyDate }));
  if (!search.isValid()) return null;

  if (!isMidnightPickupPoint(point, tripData)) {
    return search;
  }

  return search.add(1, "day");
};

const parsePickupHour24 = (timeStr) => {
  const raw = String(timeStr ?? "").trim();
  if (!raw) return null;
  const match = raw.match(/(\d{1,2}):(\d{2})/);
  if (!match) return null;

  let hour = parseInt(match[1], 10);
  const upper = raw.toUpperCase();
  if (upper.includes("PM") && hour !== 12) hour += 12;
  if (upper.includes("AM") && hour === 12) hour = 0;
  if (Number.isNaN(hour)) return null;
  return hour;
};

/** AM pickups on overnight legs board the next calendar day (see mobile UX). */
export const isMidnightPickupPoint = (point, tripData) => {
  if (
    point?.boards_next_day === true ||
    point?.boards_next_day === 1 ||
    point?.boards_next_day === "1" ||
    point?.is_midnight_pickup === true ||
    point?.is_midnight_pickup === 1
  ) {
    return true;
  }

  if (!tripRequiresPickstand(tripData)) return false;

  const time = String(point?.time ?? "").trim();
  if (!time) return false;

  const upper = time.toUpperCase();
  if (upper.includes("PM")) return false;
  if (upper.includes("AM")) return true;

  const hour = parsePickupHour24(time);
  return hour != null && hour < 12;
};

export const shouldShowBoardsDate = (point, searchJourneyDate, tripData) => {
  const search = dayjs(getSearchJourneyDate({ journeydate: searchJourneyDate }));
  const boarding = getPickupBoardingCalendarDate(
    point,
    searchJourneyDate,
    tripData
  );
  if (!search.isValid() || !boarding?.isValid()) return false;
  return !boarding.isSame(search, "day");
};

/**
 * Boarding label: "Cairo (11:30PM)" or "Cairo (12:00AM – boards 26 Jun)".
 */
export const formatBoardingPointLabel = ({
  point,
  placeName,
  searchJourneyDate,
  tripData,
  lang = "en",
  languageData = {},
}) => {
  const place = String(placeName ?? "").trim();
  const time = String(point?.time ?? "").trim();
  if (!place && !time) return "";

  const boardsSuffixKey = "booking_boards_date_suffix";
  const boardsDate = getPickupBoardingCalendarDate(
    point,
    searchJourneyDate,
    tripData
  );
  const showBoards = shouldShowBoardsDate(point, searchJourneyDate, tripData);
  const boardsText = showBoards
    ? (
        languageData?.[boardsSuffixKey]?.[lang] || "– boards {date}"
      ).replace("{date}", formatBoardsDateLabel(boardsDate))
    : "";

  if (place && time) {
    return `${place} (${time}${boardsText})`;
  }
  return place || time;
};

/** Dropping label: "Place (06:30AM)". */
export const formatDroppingPointLabel = (point, placeName) => {
  const place = String(placeName ?? "").trim();
  const time = String(point?.time ?? "").trim();
  if (place && time) return `${place} (${time})`;
  return place || time;
};

export const formatBoardingPointValue = (point) => {
  const id = resolvePickupPointId(point);
  return id ? `pick:${id}` : "";
};

export const formatDroppingPointValue = (point, placeName) => {
  const id =
    point?.id != null && String(point.id).trim() !== ""
      ? String(point.id)
      : point?.dropid != null
        ? String(point.dropid)
        : "";
  if (id) return `drop:${id}`;
  const time = String(point?.time ?? "").trim();
  const name = String(placeName ?? "").trim();
  return time && name ? `${time}::${name}` : "";
};

/** Geidea session / merchant reference — not a BusValley booking id. */
export const isPaymentSessionReference = (id) => {
  const value = String(id ?? "").trim();
  if (!value) return false;
  if (
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      value
    )
  ) {
    return true;
  }
  // Long opaque tokens (session ids) — real booking ids are short numerics.
  return value.length > 16 && !/^\d+$/.test(value);
};

export const extractBookingIdFromPayload = (payload) => {
  if (payload == null) return null;
  if (typeof payload === "string" || typeof payload === "number") {
    const id = String(payload);
    return isPaymentSessionReference(id) ? null : id;
  }
  if (typeof payload !== "object") return null;

  const direct =
    payload.booking_id ??
    payload.bookingId ??
    payload.bookingid ??
    null;

  if (direct != null && direct !== "" && !isPaymentSessionReference(direct)) {
    return String(direct);
  }

  if (payload.data != null) {
    return extractBookingIdFromPayload(payload.data);
  }

  if (Array.isArray(payload) && payload[0]) {
    return extractBookingIdFromPayload(payload[0]);
  }

  return null;
};
