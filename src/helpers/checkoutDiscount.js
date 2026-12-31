/**
 * Round-trip savings and coupon offers are different API fields.
 * Laravel treats `discount` as an offer/coupon only.
 * Round-trip percent must be `roundTripDiscount` on
 * POST /tickets/round-trip-payment-process.
 *
 * Round-trip savings are ONLY records with `source: "round_trip"`
 * (set by BusSeat). Never treat a percentage coupon as round-trip savings.
 */

import {
  couponCodeOf,
  extractAllowedSubtripIds,
} from "./couponEligibility.js";

export { couponCodeOf } from "./couponEligibility.js";

/**
 * Normalize coupon validation / localStorage discount payloads.
 * Coupon APIs often wrap fields in `{ status, data }` or omit offerer —
 * keep the typed promo code as offerer when needed.
 * Also persist allowed subtrip IDs from coupon_details so wrong routes
 * (e.g. SHARM10 on القاهرة→الطور) cannot stay applied in localStorage.
 */
export const normalizeDiscountRecord = (raw, fallbackCode = "") => {
  if (!raw || typeof raw !== "object") return null;
  if (raw.status === "fail" || raw.status === "error") return null;

  const nested =
    raw.data && typeof raw.data === "object" && !Array.isArray(raw.data)
      ? raw.data
      : null;
  const source = nested || raw;

  const discountValue = source.discount ?? raw.discount;
  if (discountValue == null || discountValue === "") return null;

  const explicitSource = source.source || raw.source || "";
  const offerer =
    couponCodeOf(source) ||
    couponCodeOf(raw) ||
    String(fallbackCode || "").trim();

  const allowedSubtripIds = extractAllowedSubtripIds(raw).length
    ? extractAllowedSubtripIds(raw)
    : extractAllowedSubtripIds(source);

  const discountCap =
    source.discount_cap ?? source.discountCap ?? raw.discount_cap ?? raw.discountCap;
  const minDiscount =
    source.min_discount ?? source.minDiscount ?? raw.min_discount ?? raw.minDiscount;
  const maxDiscount =
    source.max_discount ?? source.maxDiscount ?? raw.max_discount ?? raw.maxDiscount;
  const minPassengers =
    source.min_passengers ?? source.minPassengers ?? raw.min_passengers ?? raw.minPassengers;

  return {
    ...source,
    discount: discountValue,
    discount_type: source.discount_type ?? raw.discount_type,
    offerer: offerer && offerer !== "0" ? offerer : explicitSource === "round_trip" ? "" : offerer,
    source:
      explicitSource ||
      (offerer && offerer !== "0" ? "coupon" : undefined),
    ...(allowedSubtripIds.length ? { allowedSubtripIds } : {}),
    ...(discountCap != null && discountCap !== ""
      ? { discount_cap: discountCap }
      : {}),
    ...(minDiscount != null && minDiscount !== ""
      ? { min_discount: minDiscount }
      : {}),
    ...(maxDiscount != null && maxDiscount !== ""
      ? { max_discount: maxDiscount }
      : {}),
    ...(minPassengers != null && minPassengers !== ""
      ? { min_passengers: minPassengers }
      : {}),
  };
};

/** Group offers apply only when the booking meets min_passengers. */
export const offerMinimumPassengers = (discount) => {
  const minimum = Number(discount?.min_passengers ?? discount?.minPassengers ?? 1);
  if (!Number.isFinite(minimum) || minimum <= 1) return 1;
  return Math.floor(minimum);
};

export const offerMeetsMinimumPassengers = (discount, seatCount, seatnumbers) => {
  const seats = resolveDiscountSeatCount(seatCount, seatnumbers);
  return seats >= offerMinimumPassengers(discount);
};

/** Percent stored when both legs are the same company. Not a coupon. */
export const isRoundTripSavingsDiscount = (discount) => {
  if (!discount) return false;
  // Only trust the explicit marker from BusSeat — percentage coupons are NOT RT savings.
  return discount.source === "round_trip";
};

const optionalMoney = (value) => {
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

/**
 * Seat/passenger units for offer math. Laravel applies cap/min/max per seat,
 * then sums (2×500 with WIN11 → 40+40=80, not one 40 on 1000).
 */
export const resolveDiscountSeatCount = (seatCount, seatnumbers) => {
  const fromCount = Number(seatCount);
  if (Number.isFinite(fromCount) && fromCount > 0) {
    return Math.floor(fromCount);
  }
  if (typeof seatnumbers === "string" && seatnumbers.trim()) {
    const parts = seatnumbers
      .split(/[,\s]+/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length) return parts.length;
  }
  if (Array.isArray(seatnumbers) && seatnumbers.length) {
    return seatnumbers.length;
  }
  return 1;
};

/**
 * Match Laravel offer/coupon fare math on ONE seat/unit fare:
 * percent or flat → clamp by discount_cap → enforce min_discount → clamp by max_discount → fare.
 * Example (WIN11): 10% of 500 = 50, cap 5 → 5, min 40 → 40.
 */
export const computeOfferDiscountAmount = (fare, discount) => {
  const base = Number(fare) || 0;
  if (!discount || base <= 0) return 0;
  const value = Number(discount.discount) || 0;
  if (value <= 0) return 0;

  let amount =
    String(discount.discount_type) === "2" || String(discount.discount_type) === "2.0"
      ? (base * value) / 100
      : value;

  // Avoid float noise (500 * 10% → 50.0000000001) before comparing to server.
  amount = Math.round(amount * 100) / 100;

  const cap = optionalMoney(
    discount.discount_cap ?? discount.discountCap ?? discount.cap
  );
  const minDiscount = optionalMoney(
    discount.min_discount ?? discount.minDiscount
  );
  const maxDiscount = optionalMoney(
    discount.max_discount ?? discount.maxDiscount
  );

  if (cap != null) amount = Math.min(amount, cap);
  if (minDiscount != null) amount = Math.max(amount, minDiscount);
  if (maxDiscount != null) amount = Math.min(amount, maxDiscount);

  amount = Math.min(amount, base);
  if (amount < 0) return 0;
  return Math.round(amount * 100) / 100;
};

/**
 * Total offer discount for a booking fare. With cap/min/max, Laravel evaluates
 * each seat’s fare separately then sums — not once on the trip total.
 */
export const computeOfferDiscountForBooking = (
  fare,
  discount,
  { seatCount = 1, seatnumbers } = {}
) => {
  const total = Number(fare) || 0;
  if (!discount || total <= 0) return 0;
  const seats = resolveDiscountSeatCount(seatCount, seatnumbers);
  if (seats <= 1) return computeOfferDiscountAmount(total, discount);

  const hasBounds =
    optionalMoney(discount.discount_cap ?? discount.discountCap ?? discount.cap) !=
      null ||
    optionalMoney(discount.min_discount ?? discount.minDiscount) != null ||
    optionalMoney(discount.max_discount ?? discount.maxDiscount) != null;

  if (!hasBounds) {
    // Plain percent/flat on the total matches per-seat when fares are equal.
    return computeOfferDiscountAmount(total, discount);
  }

  const unitFare = total / seats;
  const perSeat = computeOfferDiscountAmount(unitFare, discount);
  return Math.round(perSeat * seats * 100) / 100;
};

const moneyDiscount = (fare, discount, options) =>
  computeOfferDiscountForBooking(fare, discount, options);

/**
 * @param {number} fare pre-discount combined fare
 * @param {object|null} discount localStorage "discount"
 * @param {{ isRoundTrip?: boolean, seatCount?: number, seatnumbers?: string }} options
 */
export const resolveCheckoutDiscount = (
  fare,
  discount,
  { isRoundTrip = false, seatCount, seatnumbers } = {}
) => {
  const normalized = normalizeDiscountRecord(discount) || discount;
  const totalprice = Number(fare) || 0;
  const roundTripSavings =
    isRoundTrip && isRoundTripSavingsDiscount(normalized);
  const roundTripPercent = roundTripSavings
    ? Number(normalized?.discount) || 0
    : 0;
  const roundTripAmount = roundTripSavings
    ? Math.min((totalprice * roundTripPercent) / 100, totalprice)
    : 0;

  let couponAmount = 0;
  let offerer = "";
  if (!isRoundTripSavingsDiscount(normalized) && normalized) {
    if (offerMeetsMinimumPassengers(normalized, seatCount, seatnumbers)) {
      offerer = couponCodeOf(normalized);
      couponAmount = moneyDiscount(totalprice, normalized, {
        seatCount,
        seatnumbers,
      });
    }
  }

  const payable = Math.max(totalprice - roundTripAmount - couponAmount, 0);
  return {
    totalprice,
    roundTripPercent,
    roundTripAmount,
    couponAmount,
    offerer,
    payable,
  };
};

const legFare = (leg) =>
  Number(leg?.seatSummary?.grandTotal ?? leg?.totalprice ?? 0) || 0;

/**
 * Resolve payable for the current bookingInfo shape (one-way or round-trip).
 * Keeps FareSummery / wallet / payment on the same per-seat offer math.
 */
export const resolveBookingCheckoutDiscount = (bookingInfo, discount) => {
  const isRoundTripBooking = Boolean(
    bookingInfo?.isRoundTrip && bookingInfo?.departure && bookingInfo?.return
  );

  if (isRoundTripBooking) {
    const dep = bookingInfo.departure || {};
    const ret = bookingInfo.return || {};
    const combined = legFare(dep) + legFare(ret);
    const rtFare = resolveCheckoutDiscount(combined, discount, {
      isRoundTrip: true,
    });
    if (isRoundTripSavingsDiscount(discount)) {
      return rtFare;
    }
    const depOffer = resolveCheckoutDiscount(legFare(dep), discount, {
      isRoundTrip: false,
      seatCount: dep.totalseat,
      seatnumbers: dep.seatnumbers,
    });
    const retOffer = resolveCheckoutDiscount(legFare(ret), discount, {
      isRoundTrip: false,
      seatCount: ret.totalseat,
      seatnumbers: ret.seatnumbers,
    });
    const legsMeetMinimum =
      offerMeetsMinimumPassengers(discount, dep.totalseat, dep.seatnumbers) &&
      offerMeetsMinimumPassengers(discount, ret.totalseat, ret.seatnumbers);
    const couponAmount = legsMeetMinimum
      ? depOffer.couponAmount + retOffer.couponAmount
      : 0;
    return {
      ...rtFare,
      totalprice: combined,
      couponAmount,
      offerer: legsMeetMinimum ? depOffer.offerer || retOffer.offerer || "" : "",
      payable: Math.max(combined - rtFare.roundTripAmount - couponAmount, 0),
    };
  }

  const total =
    Number(
      bookingInfo?.seatSummary?.grandTotal ?? bookingInfo?.totalprice ?? 0
    ) || 0;
  return resolveCheckoutDiscount(total, discount, {
    isRoundTrip: false,
    seatCount: bookingInfo?.totalseat,
    seatnumbers: bookingInfo?.seatnumbers,
  });
};

/**
 * Body for POST /tickets/round-trip-payment-process.
 * `discount` is the coupon amount only. Round-trip percent is `roundTripDiscount`.
 */
export const buildRoundTripPaymentPayload = ({
  bookingInfo,
  searchInfo,
  returnFirstJourneyInfo,
  passengerInfo,
  discount,
  outboundJourneyDate,
  returnJourneyDate,
  returnPickLocationId,
  returnDropLocationId,
  payMethod,
  locationName = () => "",
}) => {
  const dep = bookingInfo?.departure || {};
  const ret = bookingInfo?.return || {};
  const combined = legFare(dep) + legFare(ret);
  // Round-trip % is on the combined fare; offer/coupon caps are per seat per leg.
  const rtFare = resolveCheckoutDiscount(combined, discount, { isRoundTrip: true });
  const depOffer = resolveCheckoutDiscount(legFare(dep), discount, {
    isRoundTrip: false,
    seatCount: dep.totalseat,
    seatnumbers: dep.seatnumbers,
  });
  const retOffer = resolveCheckoutDiscount(legFare(ret), discount, {
    isRoundTrip: false,
    seatCount: ret.totalseat,
    seatnumbers: ret.seatnumbers,
  });
  const legsMeetMinimum =
    offerMeetsMinimumPassengers(discount, dep.totalseat, dep.seatnumbers) &&
    offerMeetsMinimumPassengers(discount, ret.totalseat, ret.seatnumbers);
  const couponAmount = isRoundTripSavingsDiscount(discount) || !legsMeetMinimum
    ? 0
    : depOffer.couponAmount + retOffer.couponAmount;
  const offerer = isRoundTripSavingsDiscount(discount) || !legsMeetMinimum
    ? ""
    : depOffer.offerer || retOffer.offerer || "";
  const payable = Math.max(combined - rtFare.roundTripAmount - couponAmount, 0);
  const fare = {
    ...rtFare,
    totalprice: combined,
    couponAmount,
    offerer,
    payable,
  };
  const email = passengerInfo?.login_email || passengerInfo?.email || "";
  const mobile = passengerInfo?.login_mobile || passengerInfo?.mobile || "";

  const payload = {
    amount: fare.payable,
    user_id: passengerInfo?.user_id || passengerInfo?.id || "",
    trip_id: dep.trip_id,
    subtrip_id: dep.subtripId,
    pick_location_id: returnFirstJourneyInfo?.pickLocation,
    drop_location_id: returnFirstJourneyInfo?.dropLocation,
    pick_location_name: locationName(returnFirstJourneyInfo?.pickLocation),
    drop_location_name: locationName(returnFirstJourneyInfo?.dropLocation),
    pickstand: dep.pickstand,
    dropstand: dep.dropstand,
    discount: fare.couponAmount,
    roundTripDiscount: fare.roundTripPercent,
    tax: 0,
    seatnumbers: dep.seatnumbers,
    totalseat: dep.totalseat,
    journeyDate: outboundJourneyDate,
    totalprice: fare.totalprice,
    grandtotal: fare.payable,
    email,
    mobile,
    first_name: passengerInfo?.first_name || "",
    last_name: passengerInfo?.last_name || "",
    country_id: passengerInfo?.country_id || "",
    first_name_new: [passengerInfo?.first_name || ""],
    last_name_new: [passengerInfo?.last_name || ""],
    login_mobile_new: [passengerInfo?.login_mobile || ""],
    return_trip_id: ret.trip_id,
    return_subtrip_id: ret.subtripId,
    return_pick_location_id: returnPickLocationId,
    return_drop_location_id: returnDropLocationId,
    return_pick_location_name: locationName(returnPickLocationId),
    return_drop_location_name: locationName(returnDropLocationId),
    return_pickstand: ret.pickstand,
    return_dropstand: ret.dropstand,
    return_seatnumbers: ret.seatnumbers,
    return_totalseat: ret.totalseat,
    return_journeyDate: returnJourneyDate,
    fare: legFare(dep),
    return_fare: legFare(ret),
  };

  // paystatusgeidea.offerer is NOT NULL. "0" means no coupon.
  payload.offerer = fare.offerer || "0";
  if (payMethod != null && String(payMethod).trim() !== "") {
    payload.pay_method = String(payMethod);
  }
  return payload;
};
