/**
 * Passenger tickets API (Bus Valley).
 * Base: {REACT_APP_API_MODULE_DOMAIN}/passangers
 * Auth: Authorization: Bearer {passenger_jwt}
 */

const passengersBase = () =>
  `${process.env.REACT_APP_API_MODULE_DOMAIN}/passangers`;

const authHeaders = (token, json = false) => {
  const headers = { Authorization: `Bearer ${token}` };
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

export const CANCEL_BLOCK_REASONS = {
  journey_passed: "journey_passed",
  already_cancelled: "already_cancelled",
  not_passenger_online_booking: "not_passenger_online_booking",
  invalid_seat_selection: "invalid_seat_selection",
  no_seats_selected: "no_seats_selected",
  journey_date_edited: "journey_date_edited",
};

/**
 * True when the passenger already changed the journey date / trip (ticket edit).
 * Those tickets are not eligible for cancellation on the website.
 */
export function isJourneyDateEditedTicket(ticket) {
  if (!ticket || typeof ticket !== "object") return false;

  if (
    ticket.is_rescheduled === true ||
    ticket.is_rescheduled === 1 ||
    ticket.is_rescheduled === "1"
  ) {
    return true;
  }

  const fromTrip = Number(ticket.rescheduled_from_trip_id);
  if (Number.isFinite(fromTrip) && fromTrip > 0) return true;

  if (
    ticket.rescheduled_from_date != null &&
    String(ticket.rescheduled_from_date).trim() !== ""
  ) {
    return true;
  }

  if (
    ticket.journey_date_edited === true ||
    ticket.journey_date_edited === 1 ||
    ticket.journey_date_edited === "1" ||
    ticket.date_changed === true ||
    ticket.date_changed === 1 ||
    ticket.date_changed === "1"
  ) {
    return true;
  }

  const fields =
    ticket.edited_fields ||
    ticket.changed_fields ||
    ticket.edit_changed_fields ||
    [];
  if (Array.isArray(fields)) {
    return fields.some((field) => {
      const key = String(field?.field || field || "")
        .toLowerCase()
        .replace(/-/g, "_");
      return (
        key === "journey_date" ||
        key === "boarding_date" ||
        key === "date" ||
        key.includes("journey_date")
      );
    });
  }

  return false;
}

/**
 * Whether My Tickets should show the Cancel action.
 * Journey-date-edited tickets are never cancellable on the website.
 */
export function canShowTicketCancelButton(ticket, { isPastTicket = false } = {}) {
  if (!ticket || isPastTicket) return false;

  const cancelStatus = ticket?.cancel_status;
  if (
    cancelStatus != null &&
    cancelStatus !== "" &&
    String(cancelStatus) !== "0"
  ) {
    return false;
  }

  if (isJourneyDateEditedTicket(ticket)) return false;

  if (ticket?.cancellation_preview?.can_cancel === false) return false;

  return true;
}

/**
 * Active (confirmed) seat numbers from ticket list / detail.
 * Prefer seat_rows; fall back to cancellation_preview.selectable_seats / seatnumber CSV.
 */
export function getActiveSeatsFromTicket(ticket) {
  const rows = ticket?.seat_rows;
  if (Array.isArray(rows) && rows.length > 0) {
    return rows
      .filter((row) => String(row?.status || "").toLowerCase() === "confirmed")
      .map((row) => String(row.seatnumber ?? "").trim())
      .filter(Boolean);
  }

  const selectable = ticket?.cancellation_preview?.selectable_seats;
  if (Array.isArray(selectable) && selectable.length > 0) {
    return selectable.map((s) => String(s).trim()).filter(Boolean);
  }

  return String(ticket?.seatnumber || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * GET /tickets — optional preview for badges; includes seat_rows / seat_summary when API provides them.
 */
export async function fetchPassengerTickets(token, { includeCancellationPreview = true } = {}) {
  const fetchList = async (withPreview) => {
    const query = withPreview ? "?include_cancellation_preview=1" : "";
    const response = await fetch(`${passengersBase()}/tickets${query}`, {
      headers: authHeaders(token),
    });
    const body = await parseJson(response);
    return { response, body };
  };

  if (includeCancellationPreview) {
    const withPreview = await fetchList(true);
    if (withPreview.body?.status === "success") {
      return withPreview;
    }
    return fetchList(false);
  }

  return fetchList(false);
}

/**
 * GET /tickets/cancel-preview?booking_id=&ticket_id=&seats[]=
 * When seats are sent, ticket_id is required (server rule).
 */
export async function fetchTicketCancelPreview(token, bookingId, ticketId, seats) {
  if (bookingId == null || bookingId === "") {
    return {
      response: { status: 400, ok: false },
      body: { status: "fail", message: "booking_id is required" },
    };
  }

  const hasSeats = Array.isArray(seats) && seats.length > 0;
  if (hasSeats && (ticketId == null || ticketId === "")) {
    return {
      response: { status: 422, ok: false },
      body: {
        status: "fail",
        response: 422,
        message: "ticket_id is required when seats are provided",
      },
    };
  }

  const params = new URLSearchParams({
    booking_id: String(bookingId),
  });
  if (ticketId != null && ticketId !== "") {
    params.set("ticket_id", String(ticketId));
  }
  if (hasSeats) {
    seats.forEach((seat) => {
      params.append("seats[]", String(seat));
    });
  }

  const response = await fetch(
    `${passengersBase()}/tickets/cancel-preview?${params.toString()}`,
    { headers: authHeaders(token) }
  );
  const body = await parseJson(response);
  return { response, body };
}

/** Resolve IDs from ticket list item (supports alternate API field names). */
export function resolveTicketCancelIds(ticket) {
  const bookingId =
    ticket?.booking_id ??
    ticket?.bookingId ??
    ticket?.bookingid ??
    null;
  const ticketId =
    ticket?.ticket_id ??
    ticket?.ticketId ??
    ticket?.id ??
    null;
  return { bookingId, ticketId };
}

/**
 * POST /tickets/cancel — JSON body; amounts come from response only.
 * Omit seats to cancel all remaining (legacy full cancel).
 */
export async function cancelPassengerTicket(
  token,
  { bookingId, ticketId, detail, seats }
) {
  if (bookingId == null || bookingId === "") {
    return {
      response: { status: 400, ok: false },
      body: { status: "fail", message: "booking_id is required" },
    };
  }
  if (ticketId == null || ticketId === "") {
    return {
      response: { status: 400, ok: false },
      body: { status: "fail", message: "ticket_id is required" },
    };
  }

  const payload = {
    booking_id: String(bookingId),
    ticket_id: String(ticketId),
  };

  if (detail != null && String(detail).trim() !== "") {
    payload.detail = String(detail).trim();
  }

  if (Array.isArray(seats) && seats.length > 0) {
    payload.seats = seats.map((s) => String(s));
  }

  const response = await fetch(`${passengersBase()}/tickets/cancel`, {
    method: "POST",
    headers: authHeaders(token, true),
    body: JSON.stringify(payload),
  });
  const body = await parseJson(response);
  return { response, body };
}

export const pickPreviewSummary = (data) => data?.summary ?? null;

export const getCancelBlockReason = (data) => {
  if (!data || data.can_cancel !== false) return null;
  const tickets = data.tickets;
  if (Array.isArray(tickets)) {
    const withReason = tickets.find((t) => t?.reason);
    if (withReason?.reason) return withReason.reason;
  }
  return data.reason ?? null;
};

export const pickPreviewTicketRow = (data, ticketId) => {
  const tickets = data?.tickets;
  if (!Array.isArray(tickets) || tickets.length === 0) return null;
  if (ticketId != null && ticketId !== "") {
    const match = tickets.find(
      (t) => String(t?.ticket_id) === String(ticketId)
    );
    if (match) return match;
  }
  return tickets[0];
};

export const previewAmountsChanged = (firstSummary, secondSummary) => {
  if (!firstSummary || !secondSummary) return false;
  return (
    String(firstSummary.cancel_fee ?? "") !== String(secondSummary.cancel_fee ?? "") ||
    String(firstSummary.refund_amount ?? "") !== String(secondSummary.refund_amount ?? "")
  );
};

export const isCancelPreviewSuccess = (body) => body?.status === "success";

export const isCancelPostSuccess = (body) => body?.status === "success";

/** Backend may return 404/fail when ticket was already cancelled (idempotent). */
export const isAlreadyCancelledResponse = (body, httpStatus) => {
  const reason = getCancelBlockReason(body?.data) || body?.data?.reason || body?.reason;
  if (reason === CANCEL_BLOCK_REASONS.already_cancelled) {
    return true;
  }

  const msg = String(body?.message || "").toLowerCase();
  const alreadyByMessage =
    msg.includes("already cancelled") ||
    msg.includes("already canceled") ||
    msg.includes("not found or already cancelled");

  return (
    alreadyByMessage ||
    (httpStatus === 404 && msg.includes("not found")) ||
    (body?.status === "fail" && alreadyByMessage)
  );
};

export const isCancelPostSuccessOrAlreadyDone = (body, httpStatus) =>
  isCancelPostSuccess(body) || isAlreadyCancelledResponse(body, httpStatus);

const REASON_LANG_KEYS = {
  journey_passed: "tickets_cancel_reason_journey_passed",
  already_cancelled: "tickets_cancel_reason_already_cancelled",
  not_passenger_online_booking: "tickets_cancel_reason_not_online",
  invalid_seat_selection: "tickets_cancel_reason_invalid_seats",
  no_seats_selected: "tickets_cancel_reason_no_seats",
  journey_date_edited: "tickets_cancel_reason_journey_date_edited",
};

/**
 * Map HTTP status / API body to a user-facing message (no client fee math).
 */
export function resolveCancelErrorMessage({
  httpStatus,
  body,
  lang = "en",
  languageData = {},
  blockReason = null,
}) {
  if (httpStatus === 401) {
    return (
      languageData?.tickets_cancel_error_login?.[lang] ||
      "Please log in to cancel your booking."
    );
  }
  if (blockReason && REASON_LANG_KEYS[blockReason]) {
    return (
      languageData?.[REASON_LANG_KEYS[blockReason]]?.[lang] ||
      body?.message ||
      languageData?.tickets_cancel_error_generic?.[lang]
    );
  }
  if (httpStatus === 400) {
    return (
      languageData?.tickets_cancel_error_journey_passed?.[lang] ||
      body?.message ||
      languageData?.tickets_cancel_error_generic?.[lang]
    );
  }
  if (httpStatus === 403) {
    return (
      languageData?.tickets_cancel_error_not_online?.[lang] ||
      body?.message ||
      languageData?.tickets_cancel_error_generic?.[lang]
    );
  }
  if (httpStatus === 404 && isAlreadyCancelledResponse(body, httpStatus)) {
    return (
      languageData?.tickets_cancel_already_done?.[lang] ||
      "This ticket has already been cancelled."
    );
  }
  if (httpStatus === 404) {
    return (
      languageData?.tickets_cancel_error_not_found?.[lang] ||
      body?.message ||
      languageData?.tickets_cancel_error_generic?.[lang]
    );
  }
  return (
    body?.message ||
    languageData?.tickets_cancel_error_generic?.[lang] ||
    "Could not cancel the ticket. Please try again."
  );
}

export function formatTicketMoney(amount, currencyCode = "") {
  if (amount == null || amount === "") return "—";
  const prefix = currencyCode ? `${currencyCode} ` : "";
  return `${prefix}${amount}`;
}

export function formatCancelDate(value, lang = "en") {
  if (!value) return "";
  try {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleDateString(lang === "ar" ? "ar-EG" : "en-GB", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return String(value);
  }
}
