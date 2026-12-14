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

/**
 * RT percent only (e.g. 10). Money amounts like 160 must not be sent as percent —
 * that triggers "Payment amount does not match…".
 */
export const normalizeReturnLaterRoundTripPercent = (value) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  if (parsed > 100) return 0;
  return Math.round(parsed);
};

/**
 * Prefer trip/localStorage RT %, else derive from quote money ÷ seat fares.
 * Mirrors Flutter CheckOutController._returnLaterDiscountPercent.
 */
export const resolveReturnLaterRoundTripPercent = ({
  quote,
  tripRoundTripDiscount,
  discount,
} = {}) => {
  const fromTrip = normalizeReturnLaterRoundTripPercent(
    tripRoundTripDiscount ??
      (discount && discount.source === "round_trip"
        ? discount.discount
        : null)
  );
  if (fromTrip > 0) return fromTrip;

  const fromQuotePercent = normalizeReturnLaterRoundTripPercent(
    quote?.roundtrip_discount_percent ?? quote?.roundTripDiscount
  );
  if (fromQuotePercent > 0) return fromQuotePercent;

  const outbound = moneyAmount(
    quote?.outbound_fare ??
      quote?.locked_outbound_fare ??
      quote?.outbound?.list_price
  );
  const returnFare = moneyAmount(
    quote?.return_fare ?? quote?.locked_return_fare
  );
  const seatTotal = outbound + returnFare;
  const money = moneyAmount(quote?.roundtrip_discount);
  if (seatTotal > 0 && money > 0) {
    return normalizeReturnLaterRoundTripPercent((money / seatTotal) * 100);
  }
  return 0;
};

const readStoredDiscount = () => {
  try {
    return JSON.parse(localStorage.getItem("discount") || "null");
  } catch {
    return null;
  }
};

/**
 * Pay body for return-later checkout (wallet + Geidea).
 * Same field rules as the app: payable = quote grand_total, totalprice =
 * outbound+return seat fares, roundTripDiscount = percent only, discount = 0
 * (never RT money), offerer = "0" when no coupon/offer.
 */
export const buildReturnLaterCheckoutPayload = ({
  bookingInfo,
  searchInfo,
  passengerInfo,
  quote,
  payMethod,
  discount,
  tripRoundTripDiscount,
  geideaExtras = {},
}) => {
  const lockedQuote = quote || bookingInfo?.returnLaterQuote || {};
  const outbound = moneyAmount(
    lockedQuote.outbound_fare ??
      lockedQuote.locked_outbound_fare ??
      lockedQuote.outbound?.list_price
  );
  const returnFare = moneyAmount(
    lockedQuote.return_fare ?? lockedQuote.locked_return_fare
  );
  const seatFareTotal = outbound + returnFare;
  const amount = moneyAmount(
    lockedQuote.grand_total ??
      lockedQuote.grandtotal ??
      bookingInfo?.grandtotal
  );
  const storedDiscount =
    discount !== undefined ? discount : readStoredDiscount();
  const rtPercent = resolveReturnLaterRoundTripPercent({
    quote: lockedQuote,
    tripRoundTripDiscount:
      tripRoundTripDiscount ??
      bookingInfo?.roundTripDiscount ??
      bookingInfo?.round_trip_discount,
    discount: storedDiscount,
  });

  // Coupon/offer code only — never treat round-trip savings as offerer.
  let offerer = "0";
  if (storedDiscount && storedDiscount.source !== "round_trip") {
    const code = String(
      storedDiscount.code ||
        storedDiscount.offerer ||
        storedDiscount.name ||
        ""
    ).trim();
    if (code && code !== "0") offerer = code;
  } else {
    const bookingOffer = String(bookingInfo?.offerer || "").trim();
    if (bookingOffer && bookingOffer !== "0") offerer = bookingOffer;
  }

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
    totalprice: seatFareTotal,
    fare: outbound,
    tax: moneyAmount(lockedQuote.tax),
    outbound_fare: outbound,
    locked_outbound_fare: outbound,
    return_fare: returnFare,
    locked_return_fare: returnFare,
    // Percent only (e.g. 10) — never quote money 160.
    roundTripDiscount: rtPercent,
    roundtrip_discount: rtPercent,
    // Coupon amount only; RT savings stay in roundTripDiscount.
    discount: 0,
    offerer: offerer || "0",
    booking_type: RETURN_LATER_BOOKING_TYPE,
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
    pay_method: payMethod,
    ...geideaExtras,
  };
};
