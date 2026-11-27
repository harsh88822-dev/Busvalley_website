/**
 * Round Trip – Return Date Later UI helpers.
 * Entitlement status, date bounds, fare display. IDs stay untouched.
 */

import dayjs from "dayjs";
import {
  RETURN_LATER_BOOKING_TYPE,
  RETURN_LATER_TRIP_TYPE,
  toNumber,
} from "../services/returnLaterApi.js";

export { RETURN_LATER_BOOKING_TYPE, RETURN_LATER_TRIP_TYPE };

export const isReturnLaterTripType = (value) =>
  value === RETURN_LATER_TRIP_TYPE ||
  value === "round_trip_return_date_later" ||
  value === true;

export const entitlementStatus = (entitlement) =>
  String(entitlement?.entitlement_status || entitlement?.status || "")
    .trim()
    .toLowerCase();

export const isPendingEntitlement = (entitlement) =>
  entitlementStatus(entitlement) === "pending";

export const isUsedEntitlement = (entitlement) =>
  entitlementStatus(entitlement) === "used";

export const isClosedEntitlement = (entitlement) => {
  const status = entitlementStatus(entitlement);
  return status === "expired" || status === "cancelled";
};

export const canAddReturn = (entitlement) =>
  Boolean(entitlement?.can_add_return) && isPendingEntitlement(entitlement);

export const canModifyReturn = (entitlement) =>
  Boolean(entitlement?.can_modify_return) && isUsedEntitlement(entitlement);

export const moneyAmount = (value) => {
  const n = toNumber(value);
  return n == null ? 0 : n;
};

export const formatReturnLaterMoney = (value, currency = "") => {
  const amount = moneyAmount(value);
  const formatted = amount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return currency ? `${formatted} ${currency}` : formatted;
};

/** Return journey date must be after outbound and on/before valid_until (inclusive). */
export const isValidReturnLaterDate = ({
  returnDate,
  outboundJourneyDate,
  validUntil,
}) => {
  const ret = dayjs(returnDate).startOf("day");
  const outbound = dayjs(outboundJourneyDate).startOf("day");
  const until = dayjs(validUntil).startOf("day");
  if (!ret.isValid() || !outbound.isValid()) return false;
  if (!ret.isAfter(outbound)) return false;
  if (until.isValid() && ret.isAfter(until)) return false;
  return true;
};

export const returnLaterMinDate = (outboundJourneyDate) => {
  const outbound = dayjs(outboundJourneyDate).startOf("day");
  if (!outbound.isValid()) return dayjs().add(1, "day").toDate();
  return outbound.add(1, "day").toDate();
};

export const returnLaterMaxDate = (validUntil) => {
  const until = dayjs(validUntil).startOf("day");
  if (!until.isValid()) return null;
  return until.toDate();
};

export const seatCountMatches = (seatnumbers, requiredCount) => {
  const seats = Array.isArray(seatnumbers)
    ? seatnumbers.map((s) => String(s).trim()).filter(Boolean)
    : String(seatnumbers || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
  const need = toNumber(requiredCount);
  if (need == null) return seats.length > 0;
  return seats.length === need;
};

export const extractEntitlementFromTicket = (ticket) => {
  if (!ticket || typeof ticket !== "object") return null;
  const direct =
    ticket.return_later ||
    ticket.returnLater ||
    ticket.entitlement ||
    ticket.return_later_entitlement ||
    ticket.returnLaterEntitlementPreview;
  if (direct && typeof direct === "object" && Object.keys(direct).length) {
    return direct;
  }
  if (ticket.booking_type === RETURN_LATER_BOOKING_TYPE) return ticket;
  return null;
};

/**
 * bookingid / generate-pdf APIs often put return_later on the envelope,
 * not only on data. Merge into the ticket object for UI consumers.
 */
export const mergeBookingApiReturnLater = (ticket, apiResult) => {
  const base =
    ticket && typeof ticket === "object" && !Array.isArray(ticket)
      ? { ...ticket }
      : {};
  const candidates = [
    apiResult?.return_later,
    base.return_later,
    apiResult?.data?.return_later,
    apiResult?.round_trip?.return_later,
    apiResult?.data?.round_trip?.return_later,
  ];
  const returnLater = candidates.find(
    (row) => row && typeof row === "object" && Object.keys(row).length
  );
  if (!returnLater) return base;
  return {
    ...base,
    return_later: returnLater,
    booking_type: base.booking_type || RETURN_LATER_BOOKING_TYPE,
    verify_url: base.verify_url || apiResult?.verify_url,
    qr_url: base.qr_url || apiResult?.qr_url,
  };
};

/** Egypt invoice date: dd-mm-yyyy (matches EticketViewData::displayTicketDate). */
export const formatEgyptInvoiceDate = (value, empty = "—") => {
  if (value == null || value === "") return empty;
  const raw = String(value).trim();
  if (!raw) return empty;
  // Already display-formatted.
  if (/^\d{2}-\d{2}-\d{4}$/.test(raw)) return raw;
  const iso = raw.slice(0, 10);
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return `${m[3]}-${m[2]}-${m[1]}`;
  const d = dayjs(raw);
  if (d.isValid()) return d.format("DD-MM-YYYY");
  return empty === "—" ? raw : empty;
};

/**
 * Normalize entitlement for invoice UI (dates dd-mm-yyyy).
 * Empty / missing entitlement → null (do not render panel).
 */
export const normalizeReturnLaterForDisplay = (entitlement) => {
  if (!entitlement || typeof entitlement !== "object") return null;
  const keys = Object.keys(entitlement);
  if (!keys.length) return null;
  // Require at least one invoice field so empty stubs don't break UI.
  const hasInvoiceSignal =
    entitlement.locked_return_fare != null ||
    entitlement.return_from ||
    entitlement.return_to ||
    entitlement.valid_until ||
    entitlement.entitlement_status ||
    entitlement.entitlement_id ||
    entitlement.id;
  if (!hasInvoiceSignal) return null;

  const next = { ...entitlement };
  ["valid_until", "validity_start", "outbound_journey_date"].forEach((key) => {
    if (next[key]) next[key] = formatEgyptInvoiceDate(next[key], String(next[key]));
  });
  return next;
};

export const returnLaterSelectPath = (entitlement, bookingId) => {
  const id = entitlement?.entitlement_id || entitlement?.id;
  if (id) return `/account/return-later/${id}`;
  const bid =
    bookingId ||
    entitlement?.outbound_booking_id ||
    entitlement?.booking_id;
  if (bid) return `/account/return-later/booking/${bid}`;
  return null;
};

export const readReturnLaterBookingFlag = (bookingInfo, searchInfo) =>
  Boolean(
    bookingInfo?.returnDateLater ||
      bookingInfo?.return_date_later ||
      isReturnLaterTripType(bookingInfo?.tripType) ||
      isReturnLaterTripType(searchInfo?.tripType)
  );

export const buildReturnLaterCheckoutPayload = ({
  bookingInfo,
  searchInfo,
  passengerInfo,
  quote,
  payMethod,
  geideaExtras = {},
}) => {
  const amount =
    quote?.grand_total ??
    quote?.grandtotal ??
    bookingInfo?.returnLaterQuote?.grand_total ??
    bookingInfo?.grandtotal;

  return {
    trip_id: bookingInfo?.trip_id,
    subtrip_id: bookingInfo?.subtripId ?? bookingInfo?.subtrip_id,
    pick_location_id: searchInfo?.pickLocation,
    drop_location_id: searchInfo?.dropLocation,
    pickstand: bookingInfo?.pickstand,
    dropstand: bookingInfo?.dropstand,
    seatnumbers: bookingInfo?.seatnumbers,
    totalseat: bookingInfo?.totalseat,
    journeyDate: searchInfo?.journeydate || searchInfo?.journeyDate,
    journeydate: searchInfo?.journeydate || searchInfo?.journeyDate,
    amount,
    grandtotal: amount,
    tax: quote?.tax ?? 0,
    discount: quote?.roundtrip_discount ?? quote?.discount ?? 0,
    offerer: bookingInfo?.offerer || "0",
    email: passengerInfo?.login_email || passengerInfo?.email || "",
    mobile: passengerInfo?.login_mobile || passengerInfo?.mobile || "",
    first_name: passengerInfo?.first_name || "",
    last_name: passengerInfo?.last_name || "",
    country_id: passengerInfo?.country_id || "",
    user_id: passengerInfo?.user_id || passengerInfo?.id || "",
    vehicle_id: bookingInfo?.vehicle_id,
    aseat: bookingInfo?.aseat,
    cseat: bookingInfo?.cseat,
    spseat: bookingInfo?.spseat,
    company_id: bookingInfo?.companyId || bookingInfo?.company_id,
    totalprice: quote?.outbound_fare ?? bookingInfo?.totalprice,
    pay_method: payMethod,
    ...geideaExtras,
  };
};
