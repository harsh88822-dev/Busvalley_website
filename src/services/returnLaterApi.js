/**
 * Round Trip – Return Date Later API client.
 * Base: {REACT_APP_API_MODULE_DOMAIN}
 * Public ticket endpoints + authenticated /passangers/return-later/*
 */

export const RETURN_LATER_TRIP_TYPE = "return_later";
export const RETURN_LATER_BOOKING_TYPE = "round_trip_return_date_later";

const apiBase = () =>
  String(process.env.REACT_APP_API_MODULE_DOMAIN || "").replace(/\/$/, "");

const passengersBase = () => `${apiBase()}/passangers`;

export const toNumber = (value) => {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (value == null || value === "" || typeof value === "boolean") return null;
  const parsed = Number(String(value).replace(/,/g, "").trim());
  return Number.isFinite(parsed) ? parsed : null;
};

export const siteLanguage = (language) =>
  String(language || "").toLowerCase().startsWith("ar") ? "ar" : "en";

const authHeaders = (token, language, json = false) => {
  const headers = {
    Accept: "application/json",
    "Accept-Language": siteLanguage(language),
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json) headers["Content-Type"] = "application/json";
  return headers;
};

const geideaBasicAuth = () => {
  const key = process.env.REACT_APP_GEIDEA_MERCHANT_PUBLIC_KEY || "";
  const secret = process.env.REACT_APP_GEIDEA_API_KEY || "";
  if (!key || !secret) return {};
  return {
    Authorization: `Basic ${btoa(`${key}:${secret}`)}`,
  };
};

const parseJson = async (response) => {
  try {
    return await response.json();
  } catch {
    return {};
  }
};

export const classifyReturnLaterError = (error) => {
  const status = Number(error?.status || error?.response?.status || 0);
  if (status === 401) return "unauthorized";
  if (status === 402) return "payment_required";
  if (status === 404) return "not_found";
  if (status === 409) return "conflict";
  if (status === 422) return "validation";
  return "generic";
};

const fail = (response, body) => {
  const error = new Error(
    body?.message || body?.error || `Request failed (${response.status})`
  );
  error.status = response.status || Number(body?.response) || 0;
  error.body = body;
  error.code = classifyReturnLaterError(error);
  return error;
};

/** True when pay_method is the passenger wallet (id or "wallet"). */
export const isWalletPayMethodValue = (payMethod) => {
  const raw = String(payMethod ?? "")
    .trim()
    .toLowerCase();
  if (!raw) return false;
  if (raw === "wallet") return true;
  const envId = String(
    process.env.REACT_APP_WALLET_PAY_METHOD_ID || "8"
  ).trim();
  return Boolean(envId) && raw === envId.toLowerCase();
};

async function request({
  url,
  method = "GET",
  body,
  token,
  language,
  useGeideaAuth = false,
}) {
  const headers = {
    ...authHeaders(token, language, method !== "GET" && body != null),
  };
  // Geidea Basic must not overwrite passenger Bearer — wallet debit needs JWT.
  if (useGeideaAuth && !headers.Authorization) {
    Object.assign(headers, geideaBasicAuth());
  }

  const response = await fetch(url, {
    method,
    headers,
    ...(body != null ? { body: JSON.stringify(body) } : {}),
  });
  const data = await parseJson(response);
  if (!response.ok || data?.status === "fail" || data?.status === "error") {
    throw fail(response, data);
  }
  return data;
}

const unwrap = (data) => data?.data ?? data;

/** GET company settings — try primary then fallback path. */
export async function fetchReturnLaterCompanySettings(companyId, language) {
  if (companyId == null || companyId === "") {
    return {
      return_date_later_enabled: false,
      return_date_later_days: 0,
      configured: false,
    };
  }
  const query = `company_id=${encodeURIComponent(String(companyId))}`;
  const paths = [
    `${apiBase()}/tickets/return-later/company-settings?${query}`,
    `${apiBase()}/company/return-later-settings?${query}`,
  ];

  let lastError = null;
  for (const url of paths) {
    try {
      const data = await request({ url, language });
      const payload = unwrap(data) || {};
      return {
        return_date_later_enabled: Boolean(
          payload.return_date_later_enabled === true ||
            payload.return_date_later_enabled === 1 ||
            payload.return_date_later_enabled === "1"
        ),
        return_date_later_days: toNumber(payload.return_date_later_days) || 0,
        configured: Boolean(
          payload.configured === true ||
            payload.configured === 1 ||
            payload.return_date_later_enabled
        ),
        raw: payload,
      };
    } catch (error) {
      lastError = error;
      if (error?.status && error.status !== 404) throw error;
    }
  }
  if (lastError?.status === 404) {
    return {
      return_date_later_enabled: false,
      return_date_later_days: 0,
      configured: false,
    };
  }
  throw lastError || new Error("Could not load return-later settings");
}

/** POST /tickets/return-later/quote (pre-auth outbound checkout quote). */
export async function quoteReturnLaterCheckout(payload, language) {
  const data = await request({
    url: `${apiBase()}/tickets/return-later/quote`,
    method: "POST",
    body: {
      trip_id: payload.trip_id,
      subtrip_id: payload.subtrip_id ?? payload.subtripId,
      subtripId: payload.subtripId ?? payload.subtrip_id,
      seatnumbers: payload.seatnumbers,
      journeyDate: payload.journeyDate || payload.journeydate,
      journeydate: payload.journeydate || payload.journeyDate,
      ...(payload.offerer != null ? { offerer: payload.offerer } : {}),
      ...(payload.tax != null ? { tax: payload.tax } : {}),
    },
    language,
  });
  return unwrap(data);
}

/**
 * POST /tickets/return-later/payment-process
 * Card/Geidea: Basic auth. Wallet: passenger Bearer JWT (required by API).
 */
export async function startReturnLaterPayment(payload, language, options = {}) {
  const walletPay = isWalletPayMethodValue(payload?.pay_method);
  const token =
    options.token ||
    (walletPay
      ? typeof localStorage !== "undefined"
        ? localStorage.getItem("token") || ""
        : ""
      : "");
  if (walletPay && !token) {
    throw fail(
      { status: 401 },
      {
        message: "Please log in to pay with your wallet.",
        status: "fail",
        response: 401,
        data: null,
      }
    );
  }
  const data = await request({
    url: `${apiBase()}/tickets/return-later/payment-process`,
    method: "POST",
    body: payload,
    language,
    token: token || undefined,
    useGeideaAuth: !walletPay,
  });
  return unwrap(data);
}

/** POST /tickets/return-later/upgrade-payment-process */
export async function startReturnLaterUpgradePayment(payload, language, options = {}) {
  const walletPay = isWalletPayMethodValue(payload?.pay_method);
  const token =
    options.token ||
    (walletPay
      ? typeof localStorage !== "undefined"
        ? localStorage.getItem("token") || ""
        : ""
      : "");
  const data = await request({
    url: `${apiBase()}/tickets/return-later/upgrade-payment-process`,
    method: "POST",
    body: payload,
    language,
    token: token || undefined,
    useGeideaAuth: !walletPay,
  });
  return unwrap(data);
}

/** POST /tickets/return-later/modify-payment-process */
export async function startReturnLaterModifyPayment(payload, language, options = {}) {
  const walletPay = isWalletPayMethodValue(payload?.pay_method);
  const token =
    options.token ||
    (walletPay
      ? typeof localStorage !== "undefined"
        ? localStorage.getItem("token") || ""
        : ""
      : "");
  const data = await request({
    url: `${apiBase()}/tickets/return-later/modify-payment-process`,
    method: "POST",
    body: payload,
    language,
    token: token || undefined,
    useGeideaAuth: !walletPay,
  });
  return unwrap(data);
}

export async function listReturnLaterEntitlements({ token, language }) {
  const data = await request({
    url: `${passengersBase()}/return-later`,
    token,
    language,
  });
  const payload = unwrap(data);
  return Array.isArray(payload) ? payload : payload?.items || [];
}

export async function getReturnLaterEntitlement({ id, token, language }) {
  const data = await request({
    url: `${passengersBase()}/return-later/${encodeURIComponent(String(id))}`,
    token,
    language,
  });
  return unwrap(data);
}

export async function getReturnLaterByBooking({ bookingId, token, language }) {
  const data = await request({
    url: `${passengersBase()}/return-later/by-booking/${encodeURIComponent(
      String(bookingId)
    )}`,
    token,
    language,
  });
  return unwrap(data);
}

export async function searchReturnLaterTrips({
  entitlementId,
  journeyDate,
  token,
  language,
}) {
  const data = await request({
    url: `${passengersBase()}/return-later/search`,
    method: "POST",
    token,
    language,
    body: {
      entitlement_id: entitlementId,
      journeydate: journeyDate,
      journeyDate,
    },
  });
  const payload = unwrap(data);
  const trips = Array.isArray(payload)
    ? payload
    : payload?.trips || payload?.data || [];
  return {
    trips: Array.isArray(trips) ? trips : [],
    return_later: payload?.return_later || payload?.entitlement || null,
    raw: payload,
  };
}

export async function fetchReturnLaterSeatmap({
  entitlementId,
  tripId,
  subtripId,
  journeyDate,
  token,
  language,
}) {
  const data = await request({
    url: `${passengersBase()}/return-later/seatmap`,
    method: "POST",
    token,
    language,
    body: {
      entitlement_id: entitlementId,
      trip_id: tripId,
      subtrip_id: subtripId,
      subtripId,
      journeydate: journeyDate,
      journeyDate,
    },
  });
  return unwrap(data);
}

export async function fetchReturnLaterClasses({
  entitlementId,
  tripId,
  subtripId,
  journeyDate,
  pickLocationId,
  dropLocationId,
  pickstand,
  token,
  language,
}) {
  const data = await request({
    url: `${passengersBase()}/return-later/classes`,
    method: "POST",
    token,
    language,
    body: {
      entitlement_id: entitlementId,
      trip_id: tripId,
      subtrip_id: subtripId,
      journeydate: journeyDate,
      journeyDate,
      pick_location_id: pickLocationId,
      drop_location_id: dropLocationId,
      ...(pickstand != null && pickstand !== ""
        ? { pickstand }
        : {}),
    },
  });
  return unwrap(data);
}

export async function quoteReturnLaterClass({
  entitlementId,
  classId,
  token,
  language,
}) {
  const data = await request({
    url: `${passengersBase()}/return-later/quote`,
    method: "POST",
    token,
    language,
    body: {
      entitlement_id: entitlementId,
      class_id: classId,
      seat_class_id: classId,
    },
  });
  return unwrap(data);
}

export async function confirmReturnLater({ payload, token, language }) {
  const data = await request({
    url: `${passengersBase()}/return-later/confirm`,
    method: "POST",
    token,
    language,
    body: payload,
  });
  return unwrap(data);
}

export async function previewReturnLaterModify({ payload, token, language }) {
  const data = await request({
    url: `${passengersBase()}/return-later/modify-preview`,
    method: "POST",
    token,
    language,
    body: payload,
  });
  return unwrap(data);
}

export async function modifyReturnLater({ payload, token, language }) {
  const data = await request({
    url: `${passengersBase()}/return-later/modify`,
    method: "POST",
    token,
    language,
    body: payload,
  });
  return unwrap(data);
}
