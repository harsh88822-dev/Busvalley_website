/**
 * Passenger ticket edit / reschedule (API V1).
 * Base: {REACT_APP_API_MODULE_DOMAIN}/passangers/tickets
 * Auth: Authorization: Bearer {passenger_jwt}
 *
 * @typedef {Object} EditField
 * @property {string} field
 * @property {string} label
 * @property {boolean} allowed
 * @property {string|null} reason
 * @property {number|null} remaining_edits
 * @property {string|null} locks_at
 *
 * @typedef {Object} EditQuote
 * @property {number|null} old_total
 * @property {number|null} new_total
 * @property {number|null} fare_difference
 * @property {number|null} change_fee
 * @property {number|null} to_collect
 * @property {number|null} to_refund
 * @property {string} refund_to
 * @property {string|null} offer_code
 * @property {boolean} offer_kept
 * @property {string} payment_status_after
 */

export const TICKET_EDIT_PAY_STORAGE_KEY = "busvalley_ticket_edit_pay";

const passengersBase = () =>
  `${process.env.REACT_APP_API_MODULE_DOMAIN}/passangers`;

export const toNumber = (value) => {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (value == null || value === "" || typeof value === "boolean") return null;
  const parsed = Number(String(value).replace(/,/g, "").trim());
  return Number.isFinite(parsed) ? parsed : null;
};

const asId = (value) => {
  const number = toNumber(value);
  return number == null ? value ?? null : number;
};

const asSeats = (value) => {
  if (Array.isArray(value)) return value.map((seat) => String(seat).trim()).filter(Boolean);
  return String(value || "")
    .split(",")
    .map((seat) => seat.trim())
    .filter(Boolean);
};

/** "01" and "1" are the same seat. Letters keep their exact label. */
export const seatKey = (value) => {
  const raw = String(value ?? "").trim();
  if (/^\d+$/.test(raw)) return String(Number(raw));
  return raw;
};

export const siteLanguage = (language) => (language === "ar" ? "ar" : "en");

const authHeaders = (token, language, json = false) => {
  const headers = {
    Accept: "application/json",
    Authorization: `Bearer ${token}`,
    "Accept-Language": siteLanguage(language),
  };
  if (json) headers["Content-Type"] = "application/json";
  return headers;
};

const parseJson = async (response) => {
  try {
    return await response.json();
  } catch {
    return {};
  }
};

const fail = (response, body) => {
  const error = new Error(body?.message || `Request failed (${response.status})`);
  error.status = response.status || Number(body?.response) || 0;
  error.body = body;
  error.errors = Array.isArray(body?.data?.errors) ? body.data.errors : [];
  return error;
};

async function apiRequest({ path, method = "GET", query, body, token, language }) {
  if (!token) {
    const error = new Error("Authentication required");
    error.status = 401;
    throw error;
  }

  let url = `${passengersBase()}/${path}`;
  const init = { method, headers: authHeaders(token, language, method !== "GET") };

  if (method === "GET") {
    const params = new URLSearchParams({ channel: "web" });
    Object.entries(query || {}).forEach(([key, value]) => {
      if (value != null && value !== "") params.set(key, String(value));
    });
    url += `?${params.toString()}`;
  } else {
    init.body = JSON.stringify({ channel: "web", ...(body || {}) });
  }

  const response = await fetch(url, init);
  const payload = await parseJson(response);
  if (!response.ok || payload?.status === "fail" || payload?.status === "error") {
    throw fail(response, payload);
  }
  return payload?.data ?? {};
}

const normalizeTicket = (ticket) => {
  if (!ticket || typeof ticket !== "object") return ticket;
  return {
    ...ticket,
    id: asId(ticket.id),
    trip_id: asId(ticket.trip_id),
    subtrip_id: asId(ticket.subtrip_id),
    pick_stand_id: asId(ticket.pick_stand_id),
    drop_stand_id: asId(ticket.drop_stand_id),
    total: toNumber(ticket.total),
    edit_count: toNumber(ticket.edit_count),
    rescheduled_from_trip_id:
      ticket.rescheduled_from_trip_id == null || ticket.rescheduled_from_trip_id === ""
        ? null
        : asId(ticket.rescheduled_from_trip_id),
    seats: asSeats(ticket.seats),
  };
};

const normalizeField = (field) => ({
  ...field,
  remaining_edits:
    field?.remaining_edits == null || field?.remaining_edits === ""
      ? null
      : toNumber(field.remaining_edits),
});

const normalizeFee = (fee) => ({
  mode: fee?.mode || "fixed",
  fixed_fee: toNumber(fee?.fixed_fee),
  fee_if_changed_now: toNumber(fee?.fee_if_changed_now),
  refund_to: fee?.refund_to || "wallet",
  tiers: Array.isArray(fee?.tiers)
    ? fee.tiers.map((tier) => ({
        hours: toNumber(tier?.hours),
        charges_percent: toNumber(tier?.charges_percent),
      }))
    : [],
});

const normalizeQuote = (quote) => ({
  ...(quote || {}),
  old_total: toNumber(quote?.old_total),
  new_total: toNumber(quote?.new_total),
  fare_difference: toNumber(quote?.fare_difference),
  change_fee: toNumber(quote?.change_fee),
  to_collect: toNumber(quote?.to_collect) ?? 0,
  to_refund: toNumber(quote?.to_refund) ?? 0,
  refund_to: quote?.refund_to || "wallet",
});

const normalizeTrip = (trip) => ({
  ...trip,
  trip_id: asId(trip?.trip_id),
  subtrip_id: asId(trip?.subtrip_id),
  fleet_id: asId(trip?.fleet_id),
  adult_fair: toNumber(trip?.adult_fair),
  booked_seats: toNumber(trip?.booked_seats),
  eligible_pick_stand_ids: Array.isArray(trip?.eligible_pick_stand_ids)
    ? trip.eligible_pick_stand_ids.map(asId)
    : [],
  is_current: trip?.is_current === true || trip?.is_current === 1 || trip?.is_current === "1",
});

const normalizeSeatMap = (seatMap) => {
  const layoutSource = Array.isArray(seatMap?.layout)
    ? seatMap.layout
    : String(seatMap?.layout || "")
        .split("-")
        .filter(Boolean);
  return {
    seats: asSeats(seatMap?.seats),
    layout: layoutSource
      .map((count) => toNumber(count))
      .filter((count) => count != null && count > 0),
  };
};

const normalizeStand = (stand) => ({
  ...stand,
  id: asId(stand?.id),
  name: stand?.name || "",
  time: stand?.time || "",
});

export const classifyEditError = (error) => {
  const status = Number(error?.status || error?.body?.response || 0);
  const errors = Array.isArray(error?.errors)
    ? error.errors
    : Array.isArray(error?.body?.data?.errors)
      ? error.body.data.errors
      : [];
  const message = error?.message || error?.body?.message || "";
  if (status === 402) return { code: 402, kind: "wallet_low", message, errors };
  if (status === 409) return { code: 409, kind: "price_changed", message, errors };
  if (status === 422) return { code: 422, kind: "not_allowed", message, errors };
  if (status === 423) return { code: 423, kind: "frozen", message, errors };
  if (status === 502) return { code: 502, kind: "gateway", message, errors };
  return { code: status, kind: "other", message, errors };
};

export const isSeatSelectionComplete = (selected, requiredCount) => {
  const required = toNumber(requiredCount);
  return Array.isArray(selected) && required != null && required > 0 && selected.length === required;
};

/** Seats given up and seats gained, labelled and ordered the way the seat map draws them. */
export const diffSeatSelection = (originalSeats, selectedSeats, mapSeats) => {
  const order = new Map();
  const labelOf = new Map();
  asSeats(mapSeats).forEach((seat, index) => {
    const key = seatKey(seat);
    if (order.has(key)) return;
    order.set(key, index);
    labelOf.set(key, seat);
  });
  const byKey = (list) => {
    const seats = new Map();
    asSeats(list).forEach((seat) => {
      const key = seatKey(seat);
      if (!seats.has(key)) seats.set(key, labelOf.get(key) || seat);
    });
    return seats;
  };
  const original = byKey(originalSeats);
  const selected = byKey(selectedSeats);
  const mapOrder = (a, b) => (order.get(a) ?? Infinity) - (order.get(b) ?? Infinity);
  const missingFrom = (from, other) =>
    [...from.keys()]
      .filter((key) => !other.has(key))
      .sort(mapOrder)
      .map((key) => from.get(key));
  const released = missingFrom(original, selected);
  const added = missingFrom(selected, original);
  return { released, added, changed: released.length > 0 || added.length > 0 };
};

/** Keeps "3, 4" in reading order inside Arabic sentences. */
export const formatSeatList = (labels) =>
  Array.isArray(labels) && labels.length ? `\u2066${labels.join(", ")}\u2069` : "—";

export const seatLabel = (seat) => {
  if (seat == null) return "";
  if (typeof seat !== "object") return String(seat).trim();
  return String(seat.seatName ?? seat.seatNumber ?? seat.seat_no ?? seat.seat ?? "").trim();
};

export const applyUnavailableToRows = (rows, unavailable) => {
  const blocked = new Set((unavailable || []).map((seat) => String(seat)));
  return (rows || []).map((row) => {
    const cells = Array.isArray(row) ? row : [row];
    return cells.map((cell) => {
      if (cell == null || cell === "") return null;
      const label = seatLabel(cell);
      if (!label) {
        return typeof cell === "object" ? { ...cell, isBooked: false, isHold: false } : null;
      }
      const base = typeof cell === "object" ? cell : { seatName: label };
      return {
        ...base,
        seatName: label,
        isBooked: blocked.has(label),
        isHold: false,
      };
    });
  });
};

export const rowsFromSeatApi = (payload, unavailable) => {
  const layout = payload?.seatlayout;
  if (!Array.isArray(layout) || layout.length === 0) return null;
  const rows = Array.isArray(layout[0]) ? layout : [layout];
  return applyUnavailableToRows(rows, unavailable);
};

/** On the same bus run the ticket's own seats stay selectable. */
export function unavailableForEdit({ unavailable, ticketSeats, sameRun }) {
  const blocked = (unavailable || []).map((seat) => String(seat).trim()).filter(Boolean);
  if (!sameRun) return blocked;
  const own = new Set((ticketSeats || []).map(seatKey));
  return blocked.filter((seat) => !own.has(seatKey(seat)));
}

const layoutGroups = (seatMap) => {
  const source = Array.isArray(seatMap?.layout)
    ? seatMap.layout
    : String(seatMap?.layout || "").split("-");
  return source.map((count) => toNumber(count)).filter((count) => count != null && count > 0);
};

/** Same row chunking the admin Book Ticket layout uses before it draws the coach. */
export function buildPhpSeatRows(seats, groups) {
  const names = (seats || []).map((seat) => String(seat).trim()).filter(Boolean);
  const pattern = groups.length ? groups : [Math.max(names.length, 1)];
  const perRow = pattern.reduce((sum, count) => sum + count, 0) || 1;
  const padTo = perRow + pattern.length - 3;
  const rows = [];
  for (let index = 0; index < names.length; index += perRow) {
    const slice = names.slice(index, index + perRow);
    const row = [];
    let currentTotalIndex = 0;
    const layoutCopy = [...pattern];
    slice.forEach((label, offset) => {
      const seatRowIndex = offset + 1;
      row.push({ seatName: label });
      const group = layoutCopy[0];
      if (seatRowIndex !== slice.length && group != null && group + currentTotalIndex === seatRowIndex) {
        row.push(null);
        currentTotalIndex += group;
        layoutCopy.shift();
      }
    });
    while (padTo > 0 && row.length < padTo) row.push(null);
    rows.push(row);
  }
  if (rows.length > 1 && rows[1] && rows[rows.length - 1].length !== rows[1].length) {
    rows[rows.length - 2] = rows[rows.length - 2].concat(rows.pop());
  }
  return rows;
}

/**
 * Admin Book Ticket drawing.
 * default3 (2-2 and the usual coach): seat 1 beside the driver, then a 4-column
 * flow with the door after the third remaining seat and an aisle every three seats.
 */
export function buildAdminSeatLayout(seatMap) {
  const seats = asSeats(seatMap?.seats);
  const groups = layoutGroups(seatMap);
  const code = groups.join("-");
  const rows = buildPhpSeatRows(seats, groups);
  if (!rows.length) return { kind: "empty", firstSeat: null, cells: [], rows: [] };
  if (code === "1-2" || code === "2-1") {
    return { kind: "rows", firstSeat: null, cells: [], rows };
  }
  const firstSeat = rows[0]?.[0]?.seatName || null;
  const cells = [];
  let cursor = 0;
  let aisleAt = 4;
  const seatTotal = seats.length - 4;
  rows.forEach((row, rowIndex) => {
    const slice = rowIndex === 0 ? row.slice(1) : row;
    slice.forEach((sheet) => {
      if (!sheet?.seatName) return;
      cells.push({ type: "seat", seatName: String(sheet.seatName) });
      if (cursor === 2) cells.push({ type: "door" });
      if (cursor === aisleAt && aisleAt !== seatTotal) {
        cells.push({ type: "gap" });
        aisleAt += 3;
      }
      cursor += 1;
    });
  });
  return { kind: "default3", firstSeat, cells, rows };
}

export const buildRowsFromSeatMap = (seatMap, unavailable) => {
  const seats = asSeats(seatMap?.seats);
  const groups = Array.isArray(seatMap?.layout)
    ? seatMap.layout.map((count) => toNumber(count)).filter((count) => count != null && count > 0)
    : [];
  const pattern = groups.length ? groups : [Math.max(seats.length, 1)];
  const perRow = pattern.reduce((sum, count) => sum + count, 0) || 1;
  const rows = [];
  for (let index = 0; index < seats.length; index += perRow) {
    const slice = seats.slice(index, index + perRow);
    const row = [];
    let cursor = 0;
    pattern.forEach((count, groupIndex) => {
      if (groupIndex > 0) row.push(null);
      for (let column = 0; column < count; column += 1) {
        const label = slice[cursor];
        cursor += 1;
        row.push(label ? { seatName: label } : null);
      }
    });
    rows.push(row);
  }
  return applyUnavailableToRows(rows, unavailable);
};

/** Keep "04:00 PM" in one piece next to an Arabic stand name. */
export function formatStandLabel(stand) {
  const name = String(stand?.name || "").trim();
  const time = String(stand?.time || "")
    .trim()
    .replace(/(\d)\s*(am|pm)\b/i, "$1 $2")
    .replace(/\s+/g, " ");
  if (time && name) return `\u2066${time}\u2069 \u2068${name}\u2069`;
  return name || `\u2066${time}\u2069`;
}

export function cairoToday(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** GET passangers/tickets/edit-options */
export async function fetchEditOptions({ bookingId, token, language }) {
  const data = await apiRequest({
    path: "tickets/edit-options",
    query: { booking_id: bookingId },
    token,
    language,
  });
  return {
    ...data,
    editable: data?.editable === true,
    hours_to_departure: toNumber(data?.hours_to_departure),
    wallet_balance: toNumber(data?.wallet_balance),
    ticket: normalizeTicket(data?.ticket),
    fields: Array.isArray(data?.fields) ? data.fields.map(normalizeField) : [],
    fee: normalizeFee(data?.fee),
  };
}

/** GET passangers/tickets/edit-trips (list for a date) */
export async function fetchEditTrips({ bookingId, journeyDate, token, language }) {
  const data = await apiRequest({
    path: "tickets/edit-trips",
    query: { booking_id: bookingId, journey_date: journeyDate },
    token,
    language,
  });
  const trips = Array.isArray(data?.trips) ? data.trips : [];
  return trips.map(normalizeTrip);
}

/** GET passangers/tickets/edit-trips (stands + seat map for one boarding stand) */
export async function fetchEditTripDetail({
  bookingId,
  journeyDate,
  subtripId,
  pickStandId,
  token,
  language,
}) {
  const data = await apiRequest({
    path: "tickets/edit-trips",
    query: {
      booking_id: bookingId,
      journey_date: journeyDate,
      subtrip_id: subtripId,
      pick_stand_id: pickStandId,
    },
    token,
    language,
  });
  return {
    ...data,
    trip_id: asId(data?.trip_id),
    subtrip_id: asId(data?.subtrip_id),
    stands: {
      pick: Array.isArray(data?.stands?.pick) ? data.stands.pick.map(normalizeStand) : [],
      drop: Array.isArray(data?.stands?.drop) ? data.stands.drop.map(normalizeStand) : [],
    },
    unavailable_seats: asSeats(data?.unavailable_seats),
    seat_map: normalizeSeatMap(data?.seat_map),
  };
}

const selectionBody = (selection) => ({
  booking_id: selection.bookingId,
  journey_date: selection.journeyDate,
  subtrip_id: selection.subtripId,
  pick_stand_id: selection.pickStandId,
  drop_stand_id: selection.dropStandId,
  seats: selection.seats,
  note: selection.note ?? "",
});

const normalizePreview = (data) => ({
  ...data,
  ok: data?.ok !== false,
  errors: Array.isArray(data?.errors) ? data.errors : [],
  changed_fields: Array.isArray(data?.changed_fields) ? data.changed_fields : [],
  changes: data?.changes || {},
  quote: normalizeQuote(data?.quote),
  payment: {
    methods: Array.isArray(data?.payment?.methods) ? data.payment.methods : [],
    wallet_balance: toNumber(data?.payment?.wallet_balance),
    shortfall: toNumber(data?.payment?.shortfall) ?? 0,
  },
});

/** POST passangers/tickets/edit-preview */
export async function previewTicketEdit({ selection, token, language }) {
  const data = await apiRequest({
    path: "tickets/edit-preview",
    method: "POST",
    body: selectionBody(selection),
    token,
    language,
  });
  return normalizePreview(data);
}

/** POST passangers/tickets/edit — wallet confirm */
export async function confirmTicketEdit({ selection, quote, token, language }) {
  const data = await apiRequest({
    path: "tickets/edit",
    method: "POST",
    body: {
      ...selectionBody(selection),
      payment_method: "wallet",
      expected_to_collect: quote?.to_collect ?? 0,
      expected_to_refund: quote?.to_refund ?? 0,
    },
    token,
    language,
  });
  return {
    ...data,
    charged: toNumber(data?.charged),
    refunded: toNumber(data?.refunded),
    change_fee: toNumber(data?.change_fee),
    wallet_balance: toNumber(data?.wallet_balance),
    ticket: data?.ticket ? normalizeTicket(data.ticket) : null,
  };
}

/** POST passangers/tickets/edit-pay/init */
export async function initTicketEditPayment({ selection, token, language }) {
  const data = await apiRequest({
    path: "tickets/edit-pay/init",
    method: "POST",
    body: {
      ...selectionBody(selection),
      language: siteLanguage(language),
    },
    token,
    language,
  });
  return {
    ...data,
    hold_minutes: toNumber(data?.hold_minutes),
    payment: data?.payment || {},
    geidea: data?.geidea || {},
    preview: data?.preview ? normalizePreview(data.preview) : null,
  };
}

/** GET passangers/tickets/edit-pay/status */
export async function fetchEditPayStatus({ reference, token, language }) {
  const data = await apiRequest({
    path: "tickets/edit-pay/status",
    query: { reference },
    token,
    language,
  });
  const payment = data?.payment || data;
  return {
    ...data,
    payment: {
      ...payment,
      wallet_credited: toNumber(payment?.wallet_credited) ?? 0,
      amount: toNumber(payment?.amount),
    },
  };
}

/** POST passangers/tickets/edit-pay/cancel */
export async function cancelTicketEditPayment({ reference, token, language }) {
  return apiRequest({
    path: "tickets/edit-pay/cancel",
    method: "POST",
    body: { reference },
    token,
    language,
  });
}

/**
 * Poll until payment.status is no longer pending.
 * Stops at hold_expires_at or maxMs (default 2 minutes), whichever is sooner.
 */
export async function pollEditPaymentStatus({
  reference,
  token,
  language,
  holdExpiresAt,
  intervalMs = 3000,
  maxMs = 120000,
  fetchStatus = fetchEditPayStatus,
  sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  now = () => Date.now(),
}) {
  const started = now();
  const holdEnd = holdExpiresAt ? Date.parse(String(holdExpiresAt).replace(" ", "T")) : NaN;
  const limit = Number.isFinite(holdEnd) ? Math.min(started + maxMs, holdEnd) : started + maxMs;
  let last = null;

  for (;;) {
    if (last && now() >= limit) return last;
    last = await fetchStatus({ reference, token, language });
    const status = last?.payment?.status;
    if (status && status !== "pending") return last;
    if (now() >= limit || now() + intervalMs > limit) return last;
    await sleep(intervalMs);
  }
}

export const readEditPaySession = () => {
  try {
    const raw = sessionStorage.getItem(TICKET_EDIT_PAY_STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    if (!saved?.booking_id || !saved?.reference) return null;
    return saved;
  } catch {
    return null;
  }
};

export const writeEditPaySession = (value) => {
  sessionStorage.setItem(TICKET_EDIT_PAY_STORAGE_KEY, JSON.stringify(value));
};

export const clearEditPaySession = () => {
  sessionStorage.removeItem(TICKET_EDIT_PAY_STORAGE_KEY);
};
