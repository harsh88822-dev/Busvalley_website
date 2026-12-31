/**
 * Offers module helpers (WIN11 / SHARM10, etc.).
 * Payment-process validates `offerer` against offers with cap/min/max math —
 * coupon validation alone is not enough on staging/live.
 */

const apiBase = () =>
  String(process.env.REACT_APP_API_MODULE_DOMAIN || "").replace(/\/$/, "");

const asId = (value) => String(value ?? "").trim();

/** Normalize offer.subtrips from GET /offers or GET /offers/:id. */
export const offerAllowedSubtripIds = (offer) => {
  if (!offer || typeof offer !== "object") return [];
  const rows = Array.isArray(offer.subtrips) ? offer.subtrips : [];
  const ids = rows
    .map((row) => {
      if (row == null) return "";
      if (typeof row === "object") return asId(row.id ?? row.subtrip_id ?? row.sub_trip_id);
      return asId(row);
    })
    .filter(Boolean);
  return Array.from(new Set(ids));
};

export const isOfferActive = (offer, journeyDate) => {
  if (!offer) return false;
  if (offer.is_active === false || offer.is_active === 0 || offer.is_active === "0") {
    return false;
  }
  const day = String(journeyDate || "").trim();
  if (!day) return true;
  const start =
    offer.travel_start_date ||
    offer.booking_start_date ||
    offer.start_date ||
    "";
  const end =
    offer.travel_end_date || offer.booking_end_date || offer.end_date || "";
  if (start && day < String(start).slice(0, 10)) return false;
  if (end && day > String(end).slice(0, 10)) return false;
  return true;
};

export const isOfferAllowedForSubtrip = (offer, subtripId) => {
  const sid = asId(subtripId);
  if (!sid) return false;
  const allowed = offerAllowedSubtripIds(offer);
  // Empty subtrips = scope unknown (LIVE SHARM10 often returns []). Do not
  // block here — coupon_details / payment-process still enforce the route.
  if (!allowed.length) return true;
  return allowed.includes(sid);
};

/** Discount record shape used by checkoutDiscount / localStorage. */
export const discountRecordFromOffer = (offer, fallbackCode = "") => {
  if (!offer || typeof offer !== "object") return null;
  const code = String(offer.code || fallbackCode || "").trim();
  if (!code) return null;
  const allowedSubtripIds = offerAllowedSubtripIds(offer);
  return {
    discount: offer.discount,
    discount_type: offer.discount_type,
    offerer: code,
    code,
    source: "offer",
    discount_cap: offer.discount_cap,
    min_discount: offer.min_discount,
    max_discount: offer.max_discount,
    min_passengers: offer.min_passengers ?? 1,
    ...(allowedSubtripIds.length ? { allowedSubtripIds } : {}),
  };
};

let offersCache = null;
let offersCacheAt = 0;
const OFFERS_TTL_MS = 60 * 1000;

export const fetchOffersCatalog = async ({ force = false } = {}) => {
  const base = apiBase();
  if (!base) return [];
  const now = Date.now();
  if (!force && offersCache && now - offersCacheAt < OFFERS_TTL_MS) {
    return offersCache;
  }
  const response = await fetch(`${base}/offers`, {
    headers: { Accept: "application/json" },
  });
  const raw = await response.json().catch(() => null);
  const list = raw?.data?.offers || raw?.offers || raw?.data || [];
  offersCache = Array.isArray(list) ? list : [];
  offersCacheAt = now;
  return offersCache;
};

export const fetchOfferByCode = async (code, { journeyDate } = {}) => {
  const needle = String(code || "").trim().toUpperCase();
  if (!needle) return null;
  const offers = await fetchOffersCatalog();
  const match = offers.find(
    (row) => String(row?.code || "").trim().toUpperCase() === needle
  );
  if (!match) return null;
  if (!isOfferActive(match, journeyDate)) return null;
  return match;
};

/**
 * Enrich a stored promo with offer cap/min/max + subtrip scope when the code
 * exists in /offers (coupon APIs often omit these fields).
 */
export const enrichDiscountFromOffersCatalog = async (
  discount,
  { journeyDate, subtripId, subtripIds } = {}
) => {
  if (!discount || typeof discount !== "object") return discount;
  if (discount.source === "round_trip") return discount;
  const code = String(
    discount.offerer || discount.code || discount.coupon_code || ""
  ).trim();
  if (!code || code === "0") return discount;

  const ids = (Array.isArray(subtripIds) && subtripIds.length
    ? subtripIds
    : subtripId != null
      ? [subtripId]
      : []
  )
    .map((id) => String(id ?? "").trim())
    .filter(Boolean);

  try {
    const offer = await fetchOfferByCode(code, { journeyDate });
    if (!offer) return discount;
    if (ids.length && ids.some((id) => !isOfferAllowedForSubtrip(offer, id))) {
      return null;
    }
    const fromOffer = discountRecordFromOffer(offer, code);
    return {
      ...discount,
      ...fromOffer,
      // Keep any tighter scope already stored from coupon_details.
      allowedSubtripIds:
        discount.allowedSubtripIds?.length > 0
          ? discount.allowedSubtripIds
          : fromOffer.allowedSubtripIds,
      source: discount.source || "offer",
    };
  } catch {
    return discount;
  }
};
