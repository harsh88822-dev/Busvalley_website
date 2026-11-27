/**
 * Passenger wallet API.
 * Base: {REACT_APP_API_MODULE_DOMAIN}/wallet
 * Auth: Authorization: Bearer {passenger_jwt}
 */

import { normalizeWalletBalance } from "../helpers/walletPayMethod";

const walletBase = () => `${process.env.REACT_APP_API_MODULE_DOMAIN}/wallet`;

const authHeaders = (token, json = false) => {
  const headers = { Authorization: `Bearer ${token}` };
  if (json) headers["Content-Type"] = "application/json";
  return headers;
};

const getToken = () => localStorage.getItem("token") || "";

const parseJson = async (response) => {
  try {
    return await response.json();
  } catch {
    return {};
  }
};

const unwrap = async (response) => {
  const body = await parseJson(response);
  if (!response.ok || body?.status === "fail" || body?.status === "error") {
    const message =
      body?.message ||
      body?.error ||
      `Request failed (${response.status})`;
    const err = new Error(message);
    err.body = body;
    err.status = response.status;
    throw err;
  }
  return body;
};

/** GET /wallet/balance?company_id=0 */
export async function fetchWalletBalance(companyId = 0, token = getToken()) {
  if (!token) throw new Error("Authentication required");
  const params = new URLSearchParams({ company_id: String(companyId) });
  const response = await fetch(`${walletBase()}/balance?${params}`, {
    headers: authHeaders(token),
  });
  const body = await unwrap(response);
  return normalizeWalletBalance(body?.data ?? body);
}

/**
 * GET /paymethods — send JWT when logged in so wallet row includes
 * available / can_pay / can_recharge / wallet_status / disabled_reason.
 */
export async function fetchPayMethods(token = getToken()) {
  const headers = { Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(
    `${process.env.REACT_APP_API_MODULE_DOMAIN}/paymethods`,
    { headers }
  );
  const body = await parseJson(response);
  if (!response.ok || body?.status === "fail" || body?.status === "error") {
    const message =
      body?.message || body?.error || `Request failed (${response.status})`;
    const err = new Error(message);
    err.body = body;
    err.status = response.status;
    throw err;
  }
  const data = body?.data ?? body;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.paymethods)) return data.paymethods;
  return [];
}

/** GET /wallet/wallets */
export async function fetchWallets(token = getToken()) {
  if (!token) throw new Error("Authentication required");
  const response = await fetch(`${walletBase()}/wallets`, {
    headers: authHeaders(token),
  });
  const body = await unwrap(response);
  return body?.data ?? body;
}

/** GET /wallet/statement?page=&per_page=&company_id= */
export async function fetchWalletStatement({
  page = 1,
  perPage = 20,
  companyId = 0,
  token = getToken(),
} = {}) {
  if (!token) throw new Error("Authentication required");
  const params = new URLSearchParams({
    company_id: String(companyId),
    page: String(page),
    per_page: String(perPage),
  });
  const response = await fetch(`${walletBase()}/statement?${params}`, {
    headers: authHeaders(token),
  });
  const body = await unwrap(response);
  const payload = body?.data ?? body;
  const meta =
    (payload && typeof payload === "object" && !Array.isArray(payload)
      ? payload
      : null) ||
    body?.meta ||
    body?.pagination ||
    body ||
    {};
  return {
    data: payload,
    current_page: meta.current_page ?? meta.currentPage ?? meta.page ?? body?.current_page ?? page,
    last_page: meta.last_page ?? meta.lastPage ?? meta.total_pages ?? body?.last_page ?? body?.meta?.last_page,
    per_page: meta.per_page ?? meta.perPage ?? perPage,
    total: meta.total ?? body?.total ?? body?.meta?.total,
  };
}

/** GET /wallet/transaction/{transaction_id} */
export async function fetchWalletTransaction(
  transactionId,
  token = getToken()
) {
  if (!token) throw new Error("Authentication required");
  if (!transactionId) throw new Error("Transaction id required");
  const response = await fetch(
    `${walletBase()}/transaction/${encodeURIComponent(transactionId)}`,
    { headers: authHeaders(token) }
  );
  const body = await unwrap(response);
  return body?.data ?? body;
}

/**
 * POST /wallet/topup/init
 * Body: { amount, company_id, payment_method, language }
 */
export async function initWalletTopup({
  amount,
  companyId = 0,
  paymentMethod = "geidea",
  language = "en",
  token = getToken(),
} = {}) {
  if (!token) throw new Error("Authentication required");
  const response = await fetch(`${walletBase()}/topup/init`, {
    method: "POST",
    headers: authHeaders(token, true),
    body: JSON.stringify({
      amount: Number(amount),
      company_id: companyId,
      payment_method: paymentMethod,
      language,
    }),
  });
  const body = await unwrap(response);
  return body?.data ?? body;
}

/**
 * GET /tickets/bookingid/{booking_id} — operator company for booked/refund rows.
 */
export async function fetchTicketByBookingId(bookingId) {
  if (!bookingId) throw new Error("Booking id required");
  const response = await fetch(
    `${process.env.REACT_APP_API_MODULE_DOMAIN}/tickets/bookingid/${encodeURIComponent(
      bookingId
    )}`,
    { headers: { Accept: "application/json" } }
  );
  const body = await parseJson(response);
  if (!response.ok || body?.status === "fail" || body?.status === "error") {
    throw new Error(body?.message || "Ticket not found");
  }
  const data = body?.data ?? body;
  if (Array.isArray(data)) return data[0] || null;
  return data;
}

/**
 * POST /wallet/topup/confirm — client fallback after Geidea success.
 * Body: { reference, gateway_status }
 */
export async function confirmWalletTopup({
  reference,
  gatewayStatus = "success",
  token = getToken(),
} = {}) {
  if (!token) throw new Error("Authentication required");
  if (!reference) throw new Error("Top-up reference required");
  const response = await fetch(`${walletBase()}/topup/confirm`, {
    method: "POST",
    headers: authHeaders(token, true),
    body: JSON.stringify({
      reference: String(reference),
      gateway_status: gatewayStatus,
    }),
  });
  const body = await unwrap(response);
  return body?.data ?? body;
}

/**
 * POST /wallet/topup/cancel — user closed Geidea without paying.
 * Closes the pending row so it does not stay on the statement.
 */
export async function cancelWalletTopup({
  reference,
  token = getToken(),
} = {}) {
  if (!token) throw new Error("Authentication required");
  if (!reference) throw new Error("Top-up reference required");
  const response = await fetch(`${walletBase()}/topup/cancel`, {
    method: "POST",
    headers: authHeaders(token, true),
    body: JSON.stringify({
      reference: String(reference),
    }),
  });
  const body = await unwrap(response);
  return body?.data ?? body;
}
