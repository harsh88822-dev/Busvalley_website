/**
 * Seat hold helpers — links checkseats (temporarybooks) with payment-process.
 * Backend creates temporary hold via ticket_token on POST /tickets/checkseats.
 */

import { Buffer } from "buffer";
import {
  getOutboundSearchDate,
  getReturnSearchDate,
  getSearchJourneyDate,
} from "./bookingJourney.js";

const HOLD_BOOK_ID_KEY = "seatHoldBookId";
const HOLD_RELEASE_QUEUE_KEY = "seatHoldReleaseQueue";
const PAYMENT_LOCK_KEY = "seatHoldPaymentLock";
import { getLangLabel } from "./langLabel.js";
import localLanguageData from "../lib/lang.config.json";

const HOLD_STORAGE_KEY = "seatHoldToken";
const HOLD_JOURNEY_KEY = "seatHoldJourneyDate";

export const getStoredTicketToken = () => localStorage.getItem(HOLD_STORAGE_KEY) || "";

export const storeTicketHoldContext = ({
  ticketToken,
  journeyDate,
  temporaryBookId,
}) => {
  if (ticketToken) {
    localStorage.setItem(HOLD_STORAGE_KEY, ticketToken);
  }
  if (journeyDate) {
    localStorage.setItem(HOLD_JOURNEY_KEY, String(journeyDate));
  }
  if (temporaryBookId != null && String(temporaryBookId).trim() !== "") {
    localStorage.setItem(HOLD_BOOK_ID_KEY, String(temporaryBookId).trim());
  }
};

export const getStoredTemporaryBookId = () =>
  localStorage.getItem(HOLD_BOOK_ID_KEY) || "";

export const clearStoredTicketHold = ({ keepReleaseQueue = false } = {}) => {
  localStorage.removeItem(HOLD_STORAGE_KEY);
  localStorage.removeItem(HOLD_JOURNEY_KEY);
  localStorage.removeItem(HOLD_BOOK_ID_KEY);
  if (!keepReleaseQueue) {
    localStorage.removeItem(HOLD_RELEASE_QUEUE_KEY);
  }
  try {
    sessionStorage.removeItem(PAYMENT_LOCK_KEY);
  } catch {
    // ignore
  }
};

const readReleaseQueue = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(HOLD_RELEASE_QUEUE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeReleaseQueue = (queue) => {
  if (!queue.length) {
    localStorage.removeItem(HOLD_RELEASE_QUEUE_KEY);
    return;
  }
  localStorage.setItem(HOLD_RELEASE_QUEUE_KEY, JSON.stringify(queue));
};

/** Keep a durable copy so tab-close can release even if other keys are cleared. */
export const rememberSeatHoldForRelease = (leg = {}) => {
  if (!leg?.subtripId) return;
  const next = {
    subtripId: String(leg.subtripId),
    seatnumbers: normalizeSeatNames(leg.seatnumbers || leg.seat_names || ""),
    journeyDate: leg.journeyDate ? String(leg.journeyDate) : "",
    ticketToken: leg.ticketToken || getStoredTicketToken() || "",
    pickstand: leg.pickstand != null ? String(leg.pickstand) : "",
    temporaryBookId:
      leg.temporaryBookId != null && String(leg.temporaryBookId).trim() !== ""
        ? String(leg.temporaryBookId).trim()
        : "",
  };
  if (!next.seatnumbers && !next.ticketToken && !next.temporaryBookId) return;

  const queue = readReleaseQueue().filter(
    (item) =>
      String(item.subtripId) !== next.subtripId ||
      normalizeSeatNames(item.seatnumbers) !== next.seatnumbers
  );
  queue.push(next);
  writeReleaseQueue(queue);
};

export const isSeatHoldPaymentLocked = () => {
  try {
    return sessionStorage.getItem(PAYMENT_LOCK_KEY) === "1";
  } catch {
    return false;
  }
};

/** Don't release while the user is inside an active payment redirect. */
export const lockSeatHoldForPayment = () => {
  try {
    sessionStorage.setItem(PAYMENT_LOCK_KEY, "1");
  } catch {
    // ignore
  }
};

export const unlockSeatHoldForPayment = () => {
  try {
    sessionStorage.removeItem(PAYMENT_LOCK_KEY);
  } catch {
    // ignore
  }
};

/** "11, 3" → "11,3" — matches backend TemporaryBookHoldService normalization. */
export const normalizeSeatNames = (seatnumbers) =>
  String(seatnumbers || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .join(",");

/** temporary_book_id from checkseats success response (field name varies). */
export const extractTemporaryBookId = (result) => {
  const id =
    result?.temporary_book_id ??
    result?.temporaryBookId ??
    result?.data?.temporary_book_id ??
    result?.data?.id;
  return id != null && String(id).trim() !== "" ? String(id).trim() : "";
};

/** Same token strategy as BusSeat — must match checkseats for hold lookup on payment. */
export const resolveTicketToken = async () => {
  const stored = getStoredTicketToken();
  if (stored) return stored;

  try {
    const geoApis = [
      "https://geolocation-db.com/json/",
      "https://api.ipify.org?format=json",
      "https://httpbin.org/ip",
    ];
    for (const apiUrl of geoApis) {
      try {
        const res = await fetch(apiUrl, { signal: AbortSignal.timeout?.(5000) });
        const data = await res.json();
        if (apiUrl.includes("geolocation-db.com") && data?.IPv4) {
          return Buffer.from(data.IPv4).toString("base64");
        }
        if (apiUrl.includes("ipify.org") && data?.ip) {
          return Buffer.from(data.ip).toString("base64");
        }
        if (apiUrl.includes("httpbin.org") && data?.origin) {
          return Buffer.from(data.origin).toString("base64");
        }
      } catch {
        // try next API
      }
    }
  } catch {
    // fall through to fallback
  }

  const fallback = `fallback_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
  return Buffer.from(fallback).toString("base64");
};

export const buildCheckSeatsFormData = async ({
  subtripId,
  seatNumbers,
  journeyDate,
  ticketToken: existingToken,
  pickstand,
}) => {
  const ticketToken = existingToken || (await resolveTicketToken());
  const formData = new FormData();
  formData.append("subtrip_id", String(subtripId));
  formData.append("ticket_token", ticketToken);
  formData.append("seat_names", String(seatNumbers));
  formData.append("journey_date", String(journeyDate));
  if (pickstand != null && String(pickstand).trim() !== "") {
    formData.append("pickstand", String(pickstand).trim());
  }
  return { formData, ticketToken };
};

/**
 * Re-run checkseats so payment-process sees a fresh hold (extends temporarybooks).
 * Returns { ok, message } — does not throw.
 */
export const refreshSeatHold = async ({
  subtripId,
  seatnumbers,
  journeyDate,
  pickstand,
}) => {
  if (!subtripId || !seatnumbers || !journeyDate) {
    return { ok: false, message: "Missing booking details for seat hold." };
  }

  const storedToken = getStoredTicketToken();
  const { formData, ticketToken } = await buildCheckSeatsFormData({
    subtripId,
    seatNumbers: seatnumbers,
    journeyDate,
    ticketToken: storedToken,
    pickstand,
  });

  storeTicketHoldContext({ ticketToken, journeyDate });

  try {
    await fetch(
      `${process.env.REACT_APP_API_MODULE_DOMAIN}/tickets/checkseats/client`,
      { method: "POST", body: formData }
    );

    const response = await fetch(
      `${process.env.REACT_APP_API_MODULE_DOMAIN}/tickets/checkseats`,
      { method: "POST", body: formData }
    );

    const result = await response.json();

    if (result?.status === "success") {
      const temporaryBookId = extractTemporaryBookId(result);
      storeTicketHoldContext({
        ticketToken,
        journeyDate,
        temporaryBookId,
      });
      return { ok: true, ticketToken, temporaryBookId };
    }

    return {
      ok: false,
      message: result?.message || "Selected seats are no longer available.",
    };
  } catch (error) {
    return {
      ok: false,
      message: error?.message || "Could not verify seat availability.",
    };
  }
};

export const isSeatUnavailableMessage = (message) => {
  const m = String(message || "").toLowerCase();
  return (
    m.includes("no longer available") ||
    m.includes("already booked") ||
    m.includes("not available") ||
    m.includes("overlapping segment") ||
    m.includes("already processed")
  );
};

/** Map checkseats / hold API English messages to localized user-facing text. */
export const resolveBookingErrorMessage = (
  message,
  lang = "en",
  languageData = localLanguageData
) => {
  const strings = languageData || localLanguageData;
  const raw = String(message || "").trim();
  const m = raw.toLowerCase();
  const seatMatch = raw.match(/seat\s*(\d+)/i);
  const seat = seatMatch?.[1] || "";

  if (m.includes("overlapping segment") || m.includes("already processed")) {
    return getLangLabel(
      strings.booking_seat_overlapping_segment_error,
      lang,
      `Seat ${seat} is not available for this boarding point. Please choose another seat.`
    ).replace("{seat}", seat);
  }

  if (
    m.includes("already booked") ||
    m.includes("no longer available") ||
    (m.includes("not available") && m.includes("seat"))
  ) {
    return getLangLabel(
      strings.booking_seats_no_longer_available_error,
      lang,
      "Selected seats are no longer available. Please refresh and try again."
    );
  }

  if (m.includes("could not verify")) {
    return getLangLabel(
      strings.booking_seat_verify_failed_error,
      lang,
      "Could not verify seat availability. Please try again."
    );
  }

  if (raw) return raw;

  return getLangLabel(
    strings.booking_failed_error,
    lang,
    "Booking failed. Please try again."
  );
};

export class SeatHoldError extends Error {
  constructor(message) {
    super(message);
    this.name = "SeatHoldError";
    this.seatUnavailable = true;
  }
}

/** Re-validate / extend hold before payment-process. */
export const preparePaymentSeatHold = async ({
  bookingInfo,
  searchInfo,
  returnFirstJourneyInfo,
}) => {
  if (bookingInfo?.isRoundTrip && bookingInfo?.departure && bookingInfo?.return) {
    const departureHold = await refreshSeatHold({
      subtripId: bookingInfo.departure.subtripId,
      seatnumbers: bookingInfo.departure.seatnumbers,
      journeyDate: getOutboundSearchDate(returnFirstJourneyInfo),
      pickstand: bookingInfo.departure.pickstand,
    });
    if (!departureHold.ok) {
      return departureHold;
    }
    if (departureHold.temporaryBookId) {
      bookingInfo.departure.temporary_book_id = departureHold.temporaryBookId;
    }

    const returnHold = await refreshSeatHold({
      subtripId: bookingInfo.return.subtripId,
      seatnumbers: bookingInfo.return.seatnumbers,
      journeyDate: getReturnSearchDate(searchInfo),
      pickstand: bookingInfo.return.pickstand,
    });

    if (returnHold.ok && returnHold.temporaryBookId) {
      bookingInfo.return.temporary_book_id = returnHold.temporaryBookId;
    }

    try {
      localStorage.setItem("bookingInfo", JSON.stringify(bookingInfo));
    } catch {
      // quota / private mode
    }

    return returnHold;
  }

  return refreshSeatHold({
    subtripId: bookingInfo?.subtripId,
    seatnumbers: bookingInfo?.seatnumbers,
    journeyDate: getSearchJourneyDate(searchInfo),
    pickstand: bookingInfo?.pickstand,
  });
};

export const assertPaymentSeatHold = async (context) => {
  const hold = await preparePaymentSeatHold(context);
  if (!hold.ok) {
    throw new SeatHoldError(
      hold.message || "Selected seats are no longer available."
    );
  }
  return hold.ticketToken || getStoredTicketToken();
};

/**
 * POST /tickets/deleteHoldSeat/{seat_names}
 * Backend priority: temporary_book_id → ticket_token + subtrip_id → seat_names + subtrip_id
 *
 * Tab close / cancel must use a CORS-simple form body. application/json triggers a
 * preflight, and browsers drop that preflight on unload — so the hold never released.
 */
export const releaseSeatHold = async ({
  subtripId,
  seatnumbers,
  journeyDate,
  ticketToken,
  pickstand,
  temporaryBookId,
  useBeacon = false,
} = {}) => {
  if (!subtripId) return { ok: false };

  const base = process.env.REACT_APP_API_MODULE_DOMAIN;
  if (!base) return { ok: false };

  const seatNames = normalizeSeatNames(seatnumbers);
  const params = new URLSearchParams();
  params.set("subtrip_id", String(subtripId));

  // Do not send temporary_book_id. If that id is stale the API deletes 0 rows
  // and does not fall back to ticket_token / seat_names.
  if (ticketToken) params.set("ticket_token", ticketToken);
  if (seatNames) params.set("seat_names", seatNames);
  if (journeyDate) params.set("journey_date", String(journeyDate));
  if (pickstand != null && String(pickstand).trim() !== "") {
    params.set("pickstand", String(pickstand).trim());
  }

  const url = seatNames
    ? `${base}/tickets/deleteHoldSeat/${encodeURIComponent(seatNames)}`
    : `${base}/tickets/deleteHoldSeat`;
  const body = params.toString();

  if (useBeacon) {
    sendHoldReleaseBeacon(url, body);
    return { ok: true, beacon: true };
  }

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
      },
      body,
      keepalive: true,
    });
    const result = await response.json().catch(() => ({}));
    return {
      ok: response.ok && result?.status === "success",
      result,
    };
  } catch (error) {
    sendHoldReleaseBeacon(url, body);
    return { ok: false, error };
  }
};

const sendHoldReleaseBeacon = (url, body) => {
  try {
    if (navigator.sendBeacon) {
      const sent = navigator.sendBeacon(url, new URLSearchParams(body));
      if (sent) return;
    }
  } catch {
    // fall through
  }
  try {
    void fetch(url, {
      method: "POST",
      body: new URLSearchParams(body),
      keepalive: true,
    });
  } catch {
    // ignore
  }
};

/** Release hold(s) for one-way or round-trip booking stored in localStorage. */
export const releaseBookingHolds = async ({
  bookingData,
  searchInfo,
  useBeacon = false,
} = {}) => {
  if (!bookingData) return;

  const token = getStoredTicketToken();
  const search =
    searchInfo ||
    JSON.parse(localStorage.getItem("searchInfo") || "null") ||
    {};

  const releaseLeg = (leg, journeyDate) => {
    if (!leg?.subtripId || !leg?.seatnumbers) return null;
    return releaseSeatHold({
      subtripId: leg.subtripId,
      seatnumbers: leg.seatnumbers,
      journeyDate,
      ticketToken: token,
      pickstand: leg.pickstand,
      temporaryBookId: leg.temporary_book_id,
      useBeacon,
    });
  };

  if (bookingData.isRoundTrip && bookingData.departure && bookingData.return) {
    await releaseLeg(
      bookingData.departure,
      getOutboundSearchDate(search) || localStorage.getItem(HOLD_JOURNEY_KEY)
    );
    await releaseLeg(bookingData.return, getReturnSearchDate(search));
    return;
  }

  if (bookingData.seatnumbers && bookingData.subtripId) {
    await releaseSeatHold({
      subtripId: bookingData.subtripId,
      seatnumbers: bookingData.seatnumbers,
      journeyDate:
        getSearchJourneyDate(search) || localStorage.getItem(HOLD_JOURNEY_KEY),
      ticketToken: token,
      pickstand: bookingData.pickstand,
      temporaryBookId:
        bookingData.temporary_book_id || getStoredTemporaryBookId(),
      useBeacon,
    });
  }
};

export const appendHoldFieldsToPaymentPayload = (
  payload,
  { ticketToken, journeyDate, bookingInfo } = {}
) => {
  const next = { ...payload };
  if (ticketToken) {
    next.ticket_token = ticketToken;
  }
  const jd = journeyDate || localStorage.getItem(HOLD_JOURNEY_KEY);
  if (jd) {
    next.journey_date = jd;
  }

  if (bookingInfo?.isRoundTrip && bookingInfo?.departure && bookingInfo?.return) {
    const depBookId =
      bookingInfo.departure.temporary_book_id || getStoredTemporaryBookId();
    const retBookId = bookingInfo.return.temporary_book_id;
    if (depBookId && !next.temporary_book_id) {
      next.temporary_book_id = depBookId;
    }
    if (retBookId) {
      next.return_temporary_book_id = retBookId;
    }
  } else {
    const bookId = getStoredTemporaryBookId();
    if (bookId && !next.temporary_book_id) {
      next.temporary_book_id = bookId;
    }
  }

  return next;
};

const PAYMENT_PATHS = ["/payment", "/check-payment", "/geidea"];

const isPaymentPath = (path = "") =>
  PAYMENT_PATHS.some((prefix) => String(path).startsWith(prefix));

/**
 * Release every open hold (tab close, cancel, next visit).
 * Form-urlencoded so the request is not dropped on browser close.
 */
const collectOpenSeatHolds = () => {
  const readJson = (key) => {
    try {
      return JSON.parse(localStorage.getItem(key) || "null");
    } catch {
      return null;
    }
  };

  const search = readJson("searchInfo") || {};
  const returnFirst = readJson("returnFirstJourneyInfo");
  const token = getStoredTicketToken();
  const legs = [];

  const push = (data, journeyDate) => {
    if (!data?.subtripId || !data?.seatnumbers) return;
    legs.push({
      subtripId: data.subtripId,
      seatnumbers: data.seatnumbers,
      journeyDate: journeyDate || localStorage.getItem(HOLD_JOURNEY_KEY) || "",
      ticketToken: token || data.ticket_token || data.ticketToken || "",
      pickstand: data.pickstand,
    });
  };

  const departure = readJson("departureBookingInfo");
  push(departure, getSearchJourneyDate(returnFirst || search));

  const booking = readJson("bookingInfo");
  if (booking?.isRoundTrip && booking.departure && booking.return) {
    push(booking.departure, getOutboundSearchDate(search));
    push(booking.return, getReturnSearchDate(search));
  } else {
    push(booking, getSearchJourneyDate(search));
  }

  const journey = readJson("journeyInfo");
  push(journey, getSearchJourneyDate(search));

  readReleaseQueue().forEach((leg) => {
    legs.push({
      ...leg,
      ticketToken: leg.ticketToken || token,
    });
  });

  const seen = new Set();
  return legs.filter((leg) => {
    const key = `${leg.subtripId}|${normalizeSeatNames(leg.seatnumbers)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

export const releaseRememberedSeatHolds = async ({ useBeacon = false } = {}) => {
  if (isSeatHoldPaymentLocked()) return { ok: false, skipped: true };
  const legs = collectOpenSeatHolds();
  if (!legs.length) return { ok: true, empty: true };

  if (useBeacon) {
    flushSeatHoldReleaseSync();
    return { ok: true, beacon: true };
  }

  const results = await Promise.all(
    legs.map((leg) =>
      releaseSeatHold({
        subtripId: leg.subtripId,
        seatnumbers: leg.seatnumbers,
        journeyDate: leg.journeyDate,
        ticketToken: leg.ticketToken,
        pickstand: leg.pickstand,
        useBeacon: false,
      })
    )
  );
  const ok = results.every((result) => result?.ok);
  if (ok) {
    writeReleaseQueue([]);
  }
  return { ok };
};

/** Synchronous release for tab close. Must not await — the browser kills async work. */
export const flushSeatHoldReleaseSync = () => {
  if (typeof window === "undefined") return;
  if (isSeatHoldPaymentLocked()) return;
  collectOpenSeatHolds().forEach((leg) => {
    if (!leg?.subtripId) return;
    const base = process.env.REACT_APP_API_MODULE_DOMAIN;
    if (!base) return;
    const seatNames = normalizeSeatNames(leg.seatnumbers);
    const params = new URLSearchParams();
    params.set("subtrip_id", String(leg.subtripId));
    if (leg.ticketToken) params.set("ticket_token", leg.ticketToken);
    if (seatNames) params.set("seat_names", seatNames);
    if (leg.journeyDate) params.set("journey_date", String(leg.journeyDate));
    if (leg.pickstand != null && String(leg.pickstand).trim() !== "") {
      params.set("pickstand", String(leg.pickstand).trim());
    }
    const url = seatNames
      ? `${base}/tickets/deleteHoldSeat/${encodeURIComponent(seatNames)}`
      : `${base}/tickets/deleteHoldSeat`;
    sendHoldReleaseBeacon(url, params.toString());
  });
};

let unloadReleaseInstalled = false;

/** Global tab-close / refresh release. Works even if checkout is unmounted. */
export const installSeatHoldUnloadRelease = () => {
  if (typeof window === "undefined" || unloadReleaseInstalled) return;
  unloadReleaseInstalled = true;

  const releaseOnLeave = () => {
    flushSeatHoldReleaseSync();
  };

  window.addEventListener("pagehide", releaseOnLeave);
  window.addEventListener("beforeunload", releaseOnLeave);
};

/**
 * If a previous visit closed without a successful release, free those seats now.
 * Skips payment-return routes and an in-progress payment lock.
 */
export const releaseAbandonedSeatHoldsOnBoot = () => {
  if (typeof window === "undefined") return;
  if (isSeatHoldPaymentLocked()) return;
  const path = window.location.pathname || "";
  if (isPaymentPath(path)) return;
  void releaseRememberedSeatHolds({ useBeacon: false });
};
