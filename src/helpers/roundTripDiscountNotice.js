/**
 * Round-trip discount notice copy (search + results + fare summary).
 * Percent comes from trip list `roundTripDiscount` (online channel).
 */

import { isReturnLaterTripType } from "./returnLater.js";
import { getTripListingFare } from "./seatPricing.js";

export const isRoundTripSearchType = (tripType) =>
  tripType === "round_trip" || isReturnLaterTripType(tripType);

export const tripRoundTripPercent = (trip) => {
  const n = Number(trip?.roundTripDiscount ?? trip?.round_trip_discount);
  if (!Number.isFinite(n) || n <= 0 || n > 100) return 0;
  return n;
};

export const collectRoundTripPercents = (trips) => {
  const found = new Set();
  (Array.isArray(trips) ? trips : []).forEach((trip) => {
    const percent = tripRoundTripPercent(trip);
    if (percent > 0) found.add(percent);
  });
  return [...found].sort((a, b) => a - b);
};

export const formatRoundTripNoticeNumber = (value) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return "";
  if (n === Math.round(n)) return String(Math.round(n));
  return String(Math.round(n * 100) / 100);
};

/** 1-seat outbound + return saving for this trip, using its listed fare and percent. */
export const tripRoundTripDiscountAmount = (trip) => {
  const percent = tripRoundTripPercent(trip);
  const fare = Number(getTripListingFare(trip));
  if (!(percent > 0) || !Number.isFinite(fare) || fare <= 0) return 0;
  return Math.round(((fare * 2 * percent) / 100) * 100) / 100;
};

export const collectRoundTripDiscountAmounts = (trips) => {
  const found = new Set();
  (Array.isArray(trips) ? trips : []).forEach((trip) => {
    const amount = tripRoundTripDiscountAmount(trip);
    if (amount > 0) found.add(amount);
  });
  return [...found].sort((a, b) => a - b);
};

const tripRouteId = (trip, keys) => {
  for (const key of keys) {
    const value = trip?.[key];
    if (value != null && String(value).trim() !== "") return String(value).trim();
  }
  return "";
};

const normalizeSearchDate = (raw) => {
  const value = String(raw || "").trim();
  if (!value) return "";
  return value.split(" ")[0];
};

/** Keep trips that belong to the route and date currently on screen. */
export const tripMatchesSearch = (
  trip,
  { pickLocationId = "", dropLocationId = "", journeyDate = "" } = {}
) => {
  const pickId = String(pickLocationId || "").trim();
  const dropId = String(dropLocationId || "").trim();
  const tripPickId = tripRouteId(trip, [
    "pick_location_id",
    "pickLocationId",
    "pick_location",
  ]);
  const tripDropId = tripRouteId(trip, [
    "drop_location_id",
    "dropLocationId",
    "drop_location",
  ]);
  if (pickId && tripPickId && tripPickId !== pickId) return false;
  if (dropId && tripDropId && tripDropId !== dropId) return false;

  const wantedDate = normalizeSearchDate(journeyDate);
  const tripDate = normalizeSearchDate(
    trip?.journeydate || trip?.journeyDate || trip?.journey_date
  );
  if (wantedDate && tripDate && wantedDate !== tripDate) return false;
  return true;
};

export const tripsMatchingSearch = (
  trips,
  { pickLocationId = "", dropLocationId = "", journeyDate = "" } = {}
) =>
  (Array.isArray(trips) ? trips : []).filter((trip) =>
    tripMatchesSearch(trip, { pickLocationId, dropLocationId, journeyDate })
  );

/** True when the loaded trip list is for this From / To / date search. */
export const tripListMatchesRoute = ({
  trips,
  pickLocationId = "",
  dropLocationId = "",
  pickLocationName = "",
  dropLocationName = "",
  journeyDate = "",
  searchedDate = "",
} = {}) => {
  const wantedDate = String(journeyDate || "").trim().split(" ")[0];
  const loadedDate = String(searchedDate || "").trim().split(" ")[0];
  if (wantedDate && loadedDate && wantedDate !== loadedDate) return false;

  const pickId = String(pickLocationId || "").trim();
  const dropId = String(dropLocationId || "").trim();
  const pickName = String(pickLocationName || "").trim();
  const dropName = String(dropLocationName || "").trim();
  const list = Array.isArray(trips) ? trips : [];
  if (!list.length) return false;

  return list.some((trip) => {
    const tripPickId = tripRouteId(trip, [
      "pick_location_id",
      "pickLocationId",
      "pick_location",
    ]);
    const tripDropId = tripRouteId(trip, [
      "drop_location_id",
      "dropLocationId",
      "drop_location",
    ]);
    if (
      pickId &&
      dropId &&
      tripPickId &&
      tripDropId &&
      tripPickId === pickId &&
      tripDropId === dropId
    ) {
      return true;
    }
    const tripPickName = String(
      trip?.pick_location_name || trip?.pickLocationName || ""
    ).trim();
    const tripDropName = String(
      trip?.drop_location_name || trip?.dropLocationName || ""
    ).trim();
    return Boolean(
      pickName &&
        dropName &&
        tripPickName &&
        tripDropName &&
        tripPickName === pickName &&
        tripDropName === dropName
    );
  });
};

export const buildRoundTripDiscountTripLine = ({
  trip,
  lang = "en",
  languageData = {},
  currency = "EGP",
} = {}) => {
  const percent = tripRoundTripPercent(trip);
  const amount = tripRoundTripDiscountAmount(trip);
  if (!(percent > 0) || !(amount > 0)) return "";
  const template =
    languageData?.round_trip_discount_trip_line?.[lang] ||
    "Round-trip {percent}% · {amount} {currency}";
  return template
    .replace("{percent}", formatRoundTripNoticeNumber(percent))
    .replace("{amount}", formatRoundTripNoticeNumber(amount))
    .replace("{currency}", currency);
};

/** Lowest 1-seat round-trip saving among trips with this percent. */
export const estimateRoundTripDiscountAmount = (trips, percent) => {
  const pct = Number(percent);
  if (!Number.isFinite(pct) || pct <= 0) return 0;
  const amounts = (Array.isArray(trips) ? trips : [])
    .filter((trip) => tripRoundTripPercent(trip) === pct)
    .map((trip) => tripRoundTripDiscountAmount(trip))
    .filter((amount) => amount > 0);
  if (!amounts.length) return 0;
  return Math.min(...amounts);
};

const fill = (template, vars) =>
  String(template || "").replace(/\{(\w+)\}/g, (_, key) =>
    vars[key] == null ? "" : String(vars[key])
  );

/**
 * @returns {{ title: string, body: string } | null}
 */
export const buildRoundTripDiscountNotice = ({
  tripType,
  fromName = "",
  toName = "",
  trips = null,
  percent = 0,
  amount = 0,
  currency = "EGP",
  lang = "en",
  languageData = {},
} = {}) => {
  if (!isRoundTripSearchType(tripType)) return null;

  const t = (key, fallback) => languageData?.[key]?.[lang] || fallback;
  const from = String(fromName || "").trim();
  const to = String(toName || "").trim();
  const routeReady = Boolean(from && to);
  const percents = collectRoundTripPercents(trips);
  const resolvedPercent =
    Number(percent) > 0
      ? Number(percent)
      : percents.length
        ? percents[percents.length - 1]
        : 0;
  const mixed = percents.length > 1;
  const amounts = collectRoundTripDiscountAmounts(trips);
  const resolvedAmount =
    Number(amount) > 0
      ? Number(amount)
      : amounts.length
        ? amounts[0]
        : resolvedPercent > 0
          ? estimateRoundTripDiscountAmount(trips, resolvedPercent)
          : 0;
  const mixedAmounts = !(Number(amount) > 0) && amounts.length > 1;

  const title = t(
    "round_trip_discount_notice_title",
    "Round-trip discount"
  );
  const highlights = [];

  if (!routeReady) {
    return {
      title,
      body: t(
        "round_trip_discount_notice_select_route",
        "Round-trip tickets get a discount. Choose From and To to see it for your route."
      ),
    };
  }

  if (!(resolvedPercent > 0)) {
    return {
      title,
      body: fill(
        t(
          "round_trip_discount_notice_search",
          "You will get a round-trip discount on your trip from {from} to {to}. Search to see the exact percent."
        ),
        { from, to }
      ),
    };
  }

  const amountText =
    resolvedAmount > 0
      ? mixedAmounts
        ? ` (${fill(
            t("round_trip_discount_notice_from_amount", "from {amount} {currency}"),
            {
              amount: formatRoundTripNoticeNumber(resolvedAmount),
              currency,
            }
          )})`
        : ` (${formatRoundTripNoticeNumber(resolvedAmount)} ${currency})`
      : "";
  const percentLabel = mixed
    ? t("round_trip_discount_notice_up_to", "up to {percent}%").replace(
        "{percent}",
        formatRoundTripNoticeNumber(resolvedPercent)
      )
    : `${formatRoundTripNoticeNumber(resolvedPercent)}%`;
  highlights.push(percentLabel);
  if (resolvedAmount > 0) {
    highlights.push(
      mixedAmounts
        ? fill(
            t("round_trip_discount_notice_from_amount", "from {amount} {currency}"),
            {
              amount: formatRoundTripNoticeNumber(resolvedAmount),
              currency,
            }
          )
        : `${formatRoundTripNoticeNumber(resolvedAmount)} ${currency}`
    );
  }

  return {
    title,
    highlights,
    body: fill(
      t(
        "round_trip_discount_notice_amount",
        "You will get a {percent} discount{amount} on your trip from {from} to {to}."
      ),
      {
        percent: percentLabel,
        amount: amountText,
        from,
        to,
      }
    ),
  };
};

/** Split notice text so percent and amount can be drawn in the accent color. */
export const splitRoundTripNoticeHighlights = (body, highlights = []) => {
  const text = String(body || "");
  const tokens = [...new Set((highlights || []).map((item) => String(item || "").trim()).filter(Boolean))]
    .sort((a, b) => b.length - a.length);
  if (!text || !tokens.length) return [{ text, highlight: false }];

  const parts = [];
  let cursor = 0;
  while (cursor < text.length) {
    let nextIndex = -1;
    let nextToken = "";
    tokens.forEach((token) => {
      const index = text.indexOf(token, cursor);
      if (index === -1) return;
      if (nextIndex === -1 || index < nextIndex || (index === nextIndex && token.length > nextToken.length)) {
        nextIndex = index;
        nextToken = token;
      }
    });
    if (nextIndex === -1) {
      parts.push({ text: text.slice(cursor), highlight: false });
      break;
    }
    if (nextIndex > cursor) {
      parts.push({ text: text.slice(cursor, nextIndex), highlight: false });
    }
    parts.push({ text: nextToken, highlight: true });
    cursor = nextIndex + nextToken.length;
  }
  return parts;
};
