/** Persist ticket snapshot across post-payment navigation. */

import { normalizeArabicDisplay } from "../helpers.js";
import {
  getOutboundSearchDate,
  getReturnSearchDate,
} from "./bookingJourney.js";
import {
  BOOKING_ID_KEY,
  POST_PAYMENT_CACHE_KEY,
  POST_PAYMENT_FLAG_KEY,
  clearPostPaymentTicketStorage,
  touchPostPaymentCacheTimestamp,
} from "./appCache.js";

const CACHE_KEY = POST_PAYMENT_CACHE_KEY;

const safeParse = (key) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

const hasValue = (value) =>
  value != null && String(value).trim() !== "" && String(value).trim() !== "0";

const pickAmount = (...values) => {
  for (const value of values) {
    const num = Number(value);
    if (!Number.isNaN(num) && num > 0) return num;
    if (hasValue(value) && Number.isNaN(num)) return value;
  }
  return "";
};

const resolveBookingLeg = (booking) => {
  if (booking?.isRoundTrip && booking?.departure) {
    return {
      isRoundTrip: true,
      departure: booking.departure,
      returnLeg: booking.return,
      primary: booking.departure,
    };
  }
  return {
    isRoundTrip: false,
    departure: null,
    returnLeg: null,
    primary: booking,
  };
};

const resolveFareFromBooking = (booking) => {
  const { isRoundTrip, departure, returnLeg, primary } = resolveBookingLeg(booking);
  if (!primary) return 0;

  const legFare = (leg) =>
    Number(leg?.grandtotal || leg?.totalprice || leg?.seatSummary?.grandTotal || 0);

  if (isRoundTrip && departure && returnLeg) {
    return legFare(departure) + legFare(returnLeg);
  }
  return legFare(primary);
};

/** API ticket fields must not wipe checkout snapshot when empty. */
const mergeTicketSnapshot = (snapshot, apiTicket) => {
  if (!apiTicket || typeof apiTicket !== "object" || Array.isArray(apiTicket)) {
    return snapshot;
  }

  const merged = { ...snapshot };

  Object.entries(apiTicket).forEach(([key, value]) => {
    if (value == null || value === "") return;

    const amountKeys = [
      "paidamount",
      "price",
      "totalprice",
      "grandtotal",
      "totaltax",
      "discount",
      "roundtrip_discount",
    ];
    if (amountKeys.includes(key)) {
      const apiNum = Number(value);
      const snapNum = Number(merged[key]);
      if (
        (!Number.isNaN(apiNum) && apiNum <= 0) &&
        (!Number.isNaN(snapNum) && snapNum > 0)
      ) {
        return;
      }
    }

    merged[key] = value;
  });

  merged.booking_id = snapshot.booking_id;
  merged.paidamount = pickAmount(
    apiTicket.paidamount,
    apiTicket.grandtotal,
    apiTicket.totalprice,
    snapshot.paidamount,
    snapshot.grandtotal,
    snapshot.totalprice
  );
  merged.price = pickAmount(
    apiTicket.price,
    apiTicket.paidamount,
    snapshot.price,
    snapshot.paidamount
  );
  merged.totalprice = pickAmount(
    apiTicket.totalprice,
    apiTicket.grandtotal,
    snapshot.totalprice,
    snapshot.paidamount
  );
  merged.created_at =
    apiTicket.created_at ||
    apiTicket.booking_date ||
    apiTicket.bookingdate ||
    snapshot.created_at;
  merged.journeydata =
    apiTicket.boarding_date ||
    apiTicket.boardingDate ||
    apiTicket.journeydata ||
    snapshot.journeydata;

  if (merged.company_name != null) {
    merged.company_name = normalizeArabicDisplay(merged.company_name);
  }
  if (merged.company != null) {
    merged.company = normalizeArabicDisplay(merged.company);
  }

  return merged;
};

/**
 * Build a display-ready ticket from checkout localStorage + API payload.
 */
export const buildPostPaymentTicketSnapshot = (bookingId, apiTicket = null) => {
  const passenger = safeParse("passengerInformation");
  const booking = safeParse("bookingInfo");
  const search = safeParse("searchInfo");
  const returnFirstJourney = safeParse("returnFirstJourneyInfo");
  const { isRoundTrip, departure, returnLeg, primary } = resolveBookingLeg(booking);

  const first = passenger?.first_name || "";
  const last = passenger?.last_name || "";
  const fullName = `${first} ${last}`.trim();

  const outboundSeats = primary?.seatnumbers || "";
  const returnSeats = returnLeg?.seatnumbers || "";
  const combinedSeats =
    isRoundTrip && outboundSeats && returnSeats
      ? `${outboundSeats} / ${returnSeats}`
      : outboundSeats || apiTicket?.seatnumber || "";

  const outboundTotal = Number(primary?.totalseat || 0);
  const returnTotal = Number(returnLeg?.totalseat || 0);
  const combinedTotal = isRoundTrip
    ? outboundTotal + returnTotal || primary?.totalseat
    : primary?.totalseat;

  const combinedFare = resolveFareFromBooking(booking);

  const snapshot = {
    booking_id: String(bookingId),
    fullName: fullName || apiTicket?.fullName || "",
    mobile:
      passenger?.login_mobile ||
      passenger?.mobile ||
      apiTicket?.mobile ||
      "",
    email:
      passenger?.login_email ||
      passenger?.email ||
      apiTicket?.email ||
      "",
    seatnumber: combinedSeats || apiTicket?.seatnumber || "",
    totalseat: combinedTotal || apiTicket?.totalseat || "",
    journeydata:
      apiTicket?.boarding_date ||
      apiTicket?.boardingDate ||
      apiTicket?.journeydata ||
      getOutboundSearchDate(returnFirstJourney || search) ||
      "",
    trip_id: primary?.trip_id || apiTicket?.trip_id,
    subtrip_id: primary?.subtripId || apiTicket?.subtrip_id,
    pickstand: primary?.pickstand || apiTicket?.pickstand,
    dropstand: primary?.dropstand || apiTicket?.dropstand,
    pick_stand_id: primary?.pickstand || apiTicket?.pick_stand_id,
    drop_stand_id: primary?.dropstand || apiTicket?.drop_stand_id,
    pick_location_id:
      returnFirstJourney?.pickLocation ||
      search?.pickLocation ||
      apiTicket?.pick_location_id,
    drop_location_id:
      returnFirstJourney?.dropLocation ||
      search?.dropLocation ||
      apiTicket?.drop_location_id,
    totalprice: pickAmount(combinedFare, apiTicket?.totalprice, apiTicket?.grandtotal),
    paidamount: pickAmount(
      combinedFare,
      apiTicket?.paidamount,
      apiTicket?.grandtotal,
      apiTicket?.totalprice
    ),
    price: pickAmount(combinedFare, apiTicket?.price, apiTicket?.paidamount),
    created_at:
      apiTicket?.created_at ||
      apiTicket?.booking_date ||
      apiTicket?.bookingdate ||
      new Date().toISOString(),
    payment_status: apiTicket?.payment_status || "paid",
    cancel_status: apiTicket?.cancel_status ?? "0",
    refund: apiTicket?.refund ?? "0",
    isRoundTrip,
  };

  if (isRoundTrip && departure && returnLeg) {
    snapshot.departure = {
      ...departure,
      journeydate: getOutboundSearchDate(returnFirstJourney || search),
    };
    snapshot.return = {
      ...returnLeg,
      journeydate: getReturnSearchDate(search),
    };
    snapshot.return_journeydata =
      apiTicket?.return_boarding_date ||
      apiTicket?.returnJourneyDate ||
      getReturnSearchDate(search) ||
      "";
  }

  const preview =
    booking?.returnLaterEntitlementPreview ||
    booking?.return_later ||
    apiTicket?.return_later;
  if (preview && typeof preview === "object" && Object.keys(preview).length) {
    snapshot.return_later = preview;
    snapshot.booking_type =
      apiTicket?.booking_type ||
      booking?.booking_type ||
      "round_trip_return_date_later";
  }

  return mergeTicketSnapshot(snapshot, apiTicket);
};

export const savePostPaymentTicketCache = (ticketData, bookingId) => {
  const id =
    bookingId ||
    ticketData?.booking_id ||
    ticketData?.bookingId ||
    null;

  if (!id) return null;

  const normalizedTicket =
    Array.isArray(ticketData) && ticketData.length > 0
      ? ticketData[0]
      : ticketData;

  const payload = buildPostPaymentTicketSnapshot(
    id,
    normalizedTicket && typeof normalizedTicket === "object"
      ? normalizedTicket
      : null
  );

  try {
    localStorage.setItem(BOOKING_ID_KEY, String(id));
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
    touchPostPaymentCacheTimestamp();
    sessionStorage.setItem(POST_PAYMENT_FLAG_KEY, "1");
  } catch {
    // private mode / quota
  }

  return payload;
};

export const loadPostPaymentTicketCache = () => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }
    const bookingId = localStorage.getItem(BOOKING_ID_KEY);
    const needsEnrich =
      !parsed.fullName ||
      !parsed.paidamount ||
      !parsed.journeydata ||
      !parsed.created_at;

    if (bookingId && needsEnrich) {
      return buildPostPaymentTicketSnapshot(bookingId, parsed);
    }
    return parsed;
  } catch {
    return null;
  }
};

export const clearPostPaymentTicketCache = () => {
  clearPostPaymentTicketStorage();
};

export const isPostPaymentJustCompleted = () =>
  sessionStorage.getItem(POST_PAYMENT_FLAG_KEY) === "1";
