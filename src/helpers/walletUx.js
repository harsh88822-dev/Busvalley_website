/**
 * Website wallet UX helpers — one platform wallet (company_id = 0).
 * Operator names come from the ticket, never from the wallet company stamp.
 */

const PLATFORM_NAMES = new Set([
  "busvalley",
  "bus valley",
  "باص فالي",
  "busvalley.com",
  "0",
]);

export const WALLET_COMPANY_ID = 0;

export const TYPE_FILTER = {
  all: "all",
  recharge: "recharge",
  booked: "booked",
  refund: "refund",
};

export const STATUS_FILTER = {
  all: "all",
  completed: "completed",
  rejected: "rejected",
  canceled: "canceled",
};

const asObject = (value) =>
  value && typeof value === "object" && !Array.isArray(value) ? value : null;

export const txnTypeKey = (row) => String(row?.type || "").trim().toLowerCase();

export const txnStatusKey = (row) =>
  String(row?.status || "").trim().toLowerCase();

export const isRechargeType = (row) => {
  const t = txnTypeKey(row);
  return t === "topup" || t === "recharge";
};

export const isBookedType = (row) => {
  const t = txnTypeKey(row);
  return t === "payment" || t === "ticket" || t === "booked";
};

export const isRefundType = (row) => txnTypeKey(row) === "refund";

export const isOperatorTxn = (row) => isBookedType(row) || isRefundType(row);

export const displayTypeKey = (row) => {
  if (isRechargeType(row)) return "wallet_type_recharge";
  if (isBookedType(row)) return "wallet_type_booked";
  if (isRefundType(row)) return "wallet_type_refund";
  if (txnTypeKey(row) === "promo") return "wallet_type_promo";
  if (txnTypeKey(row) === "adjustment") return "wallet_type_adjustment";
  return "wallet_type_payment";
};

export const displayStatusKey = (row) => {
  const s = txnStatusKey(row);
  if (s === "completed" || s === "ok" || s === "success") {
    return "wallet_status_completed";
  }
  if (s === "failed" || s === "rejected") return "wallet_status_rejected";
  if (s === "closed" || s === "canceled" || s === "cancelled") {
    return "wallet_status_canceled";
  }
  if (s === "pending") return "wallet_status_pending";
  return "wallet_status_pending";
};

export const isPendingStatus = (row) =>
  displayStatusKey(row) === "wallet_status_pending";

/** Incomplete online top-ups must not appear on the passenger statement. */
export const isIncompleteTopupRow = (row) => {
  if (!isRechargeType(row)) return false;
  const s = txnStatusKey(row);
  return s === "pending" || s === "failed" || s === "closed" || s === "canceled" || s === "cancelled";
};

export const isPassengerVisibleStatementRow = (row) => !isIncompleteTopupRow(row);

export const matchesTypeFilter = (row, filter) => {
  if (!filter || filter === TYPE_FILTER.all) return true;
  if (filter === TYPE_FILTER.recharge) return isRechargeType(row);
  if (filter === TYPE_FILTER.booked) return isBookedType(row);
  if (filter === TYPE_FILTER.refund) return isRefundType(row);
  return true;
};

export const matchesStatusFilter = (row, filter) => {
  if (!filter || filter === STATUS_FILTER.all) return true;
  const s = txnStatusKey(row);
  if (filter === STATUS_FILTER.completed) {
    return s === "completed" || s === "ok" || s === "success";
  }
  if (filter === STATUS_FILTER.rejected) {
    return s === "failed" || s === "rejected";
  }
  if (filter === STATUS_FILTER.canceled) {
    return s === "closed" || s === "canceled" || s === "cancelled";
  }
  return true;
};

export const isPlatformCompanyName = (name) => {
  const n = String(name || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
  if (!n) return true;
  return PLATFORM_NAMES.has(n);
};

const pickCompanyName = (value) => {
  if (value == null) return "";
  if (typeof value === "string") return value.trim();
  const obj = asObject(value);
  if (!obj) return "";
  return String(obj.name || obj.company_name || obj.companyName || "").trim();
};

/**
 * Operator name from ticket payload.
 * Prefer sibling `company.name`; ignore trip.company_name "0" and Busvalley.
 */
export const operatorNameFromTicket = (ticket) => {
  if (!ticket || typeof ticket !== "object") return "";

  const candidates = [
    pickCompanyName(ticket.company),
    ticket.company?.name,
    ticket.operator_name,
    ticket.operator,
    ticket.company_name,
    ticket.companyName,
  ]
    .map((v) => String(v || "").trim())
    .filter(Boolean);

  for (const name of candidates) {
    if (name !== "0" && !isPlatformCompanyName(name)) return name;
  }
  return "";
};

export const bookingIdFromTxn = (row) => {
  const id =
    row?.booking_id ||
    row?.bookingId ||
    row?.bookingid ||
    row?.ticket_booking_id ||
    "";
  const s = String(id).trim();
  if (!s || s === "0") return "";
  return s;
};

const operatorCache = new Map();

export async function resolveOperatorCompanyName(bookingId, ticketFetcher) {
  const id = String(bookingId || "").trim();
  if (!id) return "";
  if (operatorCache.has(id)) return operatorCache.get(id);

  try {
    const ticket = await ticketFetcher(id);
    const name = operatorNameFromTicket(ticket);
    operatorCache.set(id, name);
    return name;
  } catch {
    operatorCache.set(id, "");
    return "";
  }
}

/** Nested detail: data.transaction (+ ignore top-level steps). */
export const unwrapWalletTransaction = (payload, fallbackRow = null) => {
  if (!payload || typeof payload !== "object") {
    return fallbackRow || null;
  }
  const nested =
    asObject(payload.transaction) || asObject(payload.data?.transaction);
  const source = nested || asObject(payload.data) || payload;
  const { steps: _steps, ...rest } = source;
  if (
    rest.transaction_id ||
    rest.id ||
    rest.type ||
    rest.amount != null ||
    rest.reference_number
  ) {
    return rest;
  }
  return fallbackRow || null;
};

const PAID_STATUSES = new Set([
  "paid",
  "success",
  "successful",
  "captured",
  "completed",
  "000",
]);

export const isGeideaOrderPaid = (data) => {
  // Drop-in onSuccess is already a paid signal; only block if payload
  // explicitly says otherwise.
  if (!data || typeof data !== "object") return true;
  const candidates = [
    data.order?.status,
    data.order?.detailedStatus,
    data.orderStatus,
    data.detailedStatus,
    data.paymentStatus,
    data.responseCode,
    data.response?.orderStatus,
    data.response?.status,
    data.status,
  ]
    .map((value) => String(value || "").trim().toLowerCase())
    .filter(Boolean);

  if (candidates.length === 0) return true;

  const failed = ["failed", "cancelled", "canceled", "declined", "voided", "error"];
  if (candidates.some((s) => failed.includes(s))) return false;
  return candidates.some((s) => PAID_STATUSES.has(s));
};

export const customerFullName = (profile) =>
  `${profile?.first_name || ""} ${profile?.last_name || ""}`.trim();

export const emptyWalletFilters = () => ({
  type: TYPE_FILTER.all,
  company: "all",
  status: STATUS_FILTER.all,
});
