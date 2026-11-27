/**
 * Coupon / offer eligibility helpers.
 *
 * LIVE Laravel accepts `offerer` on /tickets/payment-process without re-checking
 * route scope (SHARM10 was accepted on القاهرة→الطور). Coupon validation
 * `/coupons/validation/{code}/{subtripId}/{date}` is the source of truth for
 * which subtrips a code may use — enforce that on the website before pay.
 */

const apiBase = () =>
  String(process.env.REACT_APP_API_MODULE_DOMAIN || "").replace(/\/$/, "");

const asIdList = (value) => {
  if (value == null || value === "") return [];
  if (Array.isArray(value)) {
    return value.map((v) => String(v).trim()).filter(Boolean);
  }
  if (typeof value === "number" && Number.isFinite(value)) {
    return [String(value)];
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith("[")) {
      try {
        return asIdList(JSON.parse(trimmed));
      } catch {
        /* fall through */
      }
    }
    return trimmed
      .split(",")
      .map((part) => part.trim().replace(/^["']|["']$/g, ""))
      .filter(Boolean);
  }
  return [];
};

/** Parse coupon validation `data` (object, array, or JSON string). */
export const parseCouponValidationRows = (raw) => {
  if (raw == null) return [];
  let value = raw;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return [];
    try {
      value = JSON.parse(trimmed);
    } catch {
      return [];
    }
  }
  if (Array.isArray(value)) return value.filter((row) => row && typeof row === "object");
  if (value && typeof value === "object") return [value];
  return [];
};

/** Collect allowed subtrip IDs from a coupon validation payload or stored discount. */
export const extractAllowedSubtripIds = (payload) => {
  if (!payload || typeof payload !== "object") return [];
  const direct = [
    ...asIdList(payload.allowedSubtripIds),
    ...asIdList(payload.allowed_subtrip_ids),
    ...asIdList(payload.subtripIds),
    ...asIdList(payload.sub_trip_ids),
  ];
  const rows = [
    ...parseCouponValidationRows(payload.data),
    ...(Array.isArray(payload.coupon_details) ? payload.coupon_details : []),
  ];
  const fromRows = rows.flatMap((row) => [
    ...asIdList(row.sub_trip_id),
    ...asIdList(row.subtrip_id),
    ...asIdList(row.sub_trip_ids),
    ...asIdList(row.allowedSubtripIds),
  ]);
  return Array.from(new Set([...direct, ...fromRows]));
};

export const couponCodeOf = (discount) => {
  if (!discount || typeof discount !== "object") return "";
  const raw =
    discount.offerer ??
    discount.code ??
    discount.coupon ??
    discount.coupon_code ??
    discount.offer_code ??
    discount.promo_code ??
    discount.promocode ??
    "";
  const value = String(raw || "").trim();
  if (!value || value === "0") return "";
  return value;
};

export const isRoundTripSavingsMarker = (discount) =>
  Boolean(discount && discount.source === "round_trip");

/** Subtrip id(s) on the current booking (one-way or both RT legs). */
export const bookingSubtripIds = (bookingInfo) => {
  if (!bookingInfo || typeof bookingInfo !== "object") return [];
  const ids = [];
  const push = (value) => {
    if (value == null || value === "") return;
    ids.push(String(value));
  };
  if (bookingInfo.isRoundTrip && bookingInfo.departure && bookingInfo.return) {
    push(bookingInfo.departure.subtripId ?? bookingInfo.departure.subtrip_id);
    push(bookingInfo.return.subtripId ?? bookingInfo.return.subtrip_id);
  } else {
    push(bookingInfo.subtripId ?? bookingInfo.subtrip_id);
    if (bookingInfo.departure) {
      push(bookingInfo.departure.subtripId ?? bookingInfo.departure.subtrip_id);
    }
  }
  return Array.from(new Set(ids));
};

/**
 * Sync eligibility: when the coupon stores allowed subtrips, every booking
 * subtrip must be in that list. No stored scope → unknown (not a sync reject).
 * Round-trip savings markers are never treated as coupons here.
 */
export const isCouponEligibleForSubtrips = (discount, subtripIds) => {
  if (!discount || isRoundTripSavingsMarker(discount)) return true;
  const code = couponCodeOf(discount);
  if (!code) return true;

  const bookingIds = (Array.isArray(subtripIds) ? subtripIds : [subtripIds])
    .map((id) => String(id ?? "").trim())
    .filter(Boolean);
  if (!bookingIds.length) return false;

  const allowed = extractAllowedSubtripIds(discount);
  if (!allowed.length) {
    // No scope stored yet — unknown; payment path must revalidate via API.
    return true;
  }
  return bookingIds.every((id) => allowed.includes(String(id)));
};

export const clearCouponDiscountStorage = () => {
  try {
    localStorage.removeItem("discount");
    window.dispatchEvent(new Event("discountUpdated"));
  } catch {
    /* ignore */
  }
};

/**
 * Drop a stored coupon when it is not scoped to the current booking subtrip(s).
 * Keeps round-trip savings records.
 * @returns {object|null} remaining discount (or null if cleared)
 */
export const reconcileStoredCouponDiscount = (bookingInfo, discount) => {
  let stored = discount;
  if (stored === undefined) {
    try {
      stored = JSON.parse(localStorage.getItem("discount") || "null");
    } catch {
      stored = null;
    }
  }
  if (!stored || isRoundTripSavingsMarker(stored)) return stored;
  if (!couponCodeOf(stored)) return stored;

  const ids = bookingSubtripIds(bookingInfo);
  if (isCouponEligibleForSubtrips(stored, ids)) return stored;

  clearCouponDiscountStorage();
  return null;
};

export const fetchCouponValidation = async (code, subtripId, date) => {
  const base = apiBase();
  const safeCode = encodeURIComponent(String(code || "").trim());
  const safeSub = encodeURIComponent(String(subtripId || "").trim());
  const safeDate = encodeURIComponent(String(date || "").trim());
  if (!base || !safeCode || !safeSub || !safeDate) {
    return { ok: false, status: "fail", raw: null };
  }
  const response = await fetch(
    `${base}/coupons/validation/${safeCode}/${safeSub}/${safeDate}`
  );
  const raw = await response.json().catch(() => null);
  const ok = raw?.status === "success";
  return { ok, status: raw?.status, raw };
};

/**
 * Re-check coupon against current booking before payment-process.
 * payment-process does not enforce route scope — this must reject SHARM10 on Tor.
 *
 * @returns {{ discount: object|null, rejected: boolean, reason?: string }}
 */
export const ensureCouponEligibleForBooking = async ({
  discount,
  bookingInfo,
  searchInfo,
  journeyInfo,
} = {}) => {
  let current = discount;
  if (current === undefined) {
    try {
      current = JSON.parse(localStorage.getItem("discount") || "null");
    } catch {
      current = null;
    }
  }
  if (!current || isRoundTripSavingsMarker(current)) {
    return { discount: current, rejected: false };
  }
  const code = couponCodeOf(current);
  if (!code) return { discount: current, rejected: false };

  const subtripIds = bookingSubtripIds(bookingInfo);
  if (!subtripIds.length) {
    clearCouponDiscountStorage();
    return { discount: null, rejected: true, reason: "missing_subtrip" };
  }

  const date =
    searchInfo?.journeydate ||
    searchInfo?.journeyDate ||
    journeyInfo?.journeydate ||
    "";

  // Prefer offers catalog for cap/min/max + route scope (WIN11 / SHARM10).
  try {
    const { enrichDiscountFromOffersCatalog } = await import("./offerLookup.js");
    const enriched = await enrichDiscountFromOffersCatalog(current, {
      journeyDate: date,
      subtripIds,
    });
    if (enriched === null) {
      clearCouponDiscountStorage();
      return { discount: null, rejected: true, reason: "offer_not_allowed" };
    }
    if (enriched) current = enriched;
  } catch {
    /* offers catalog optional */
  }

  const storedAllowed = extractAllowedSubtripIds(current);
  if (storedAllowed.length) {
    if (isCouponEligibleForSubtrips(current, subtripIds)) {
      try {
        localStorage.setItem("discount", JSON.stringify(current));
        window.dispatchEvent(new Event("discountUpdated"));
      } catch {
        /* ignore */
      }
      return { discount: current, rejected: false };
    }
    clearCouponDiscountStorage();
    return { discount: null, rejected: true, reason: "subtrip_not_allowed" };
  }

  for (const subtripId of subtripIds) {
    try {
      const { ok, raw } = await fetchCouponValidation(code, subtripId, date);
      if (!ok) {
        // Offer-only codes (e.g. WIN11) fail coupon validation — keep enriched offer.
        if (current?.source === "offer" && extractAllowedSubtripIds(current).length) {
          continue;
        }
        clearCouponDiscountStorage();
        return { discount: null, rejected: true, reason: "validation_failed" };
      }
      const allowed = extractAllowedSubtripIds(raw);
      if (allowed.length && !allowed.includes(String(subtripId))) {
        clearCouponDiscountStorage();
        return { discount: null, rejected: true, reason: "subtrip_not_allowed" };
      }
      // Enrich stored discount with scope for later sync checks.
      current = {
        ...current,
        allowedSubtripIds: allowed.length ? allowed : [String(subtripId)],
        offerer: code,
        source: current.source || "coupon",
        discount: current.discount ?? raw?.discount,
        discount_type: current.discount_type ?? raw?.discount_type,
      };
    } catch {
      clearCouponDiscountStorage();
      return { discount: null, rejected: true, reason: "validation_error" };
    }
  }

  try {
    localStorage.setItem("discount", JSON.stringify(current));
    window.dispatchEvent(new Event("discountUpdated"));
  } catch {
    /* ignore */
  }
  return { discount: current, rejected: false };
};
