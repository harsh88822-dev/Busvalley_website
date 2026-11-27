/**
 * Shared post-payment booking finalization (Checkout + Payment pages).
 */

import { toast } from "react-toastify";
import {
  extractBookingIdFromPayload,
  isPaymentSessionReference,
} from "./bookingJourney.js";
import { savePostPaymentTicketCache } from "./postPaymentTicket.js";
import { clearCompletedBookingDraft, BOOKING_ID_KEY } from "./appCache.js";
import { mergeBookingApiReturnLater } from "./returnLater.js";
import {
  regularBookingInformation,
  ticketTracking,
} from "../redux/action/busAction";

const apiBase = () => process.env.REACT_APP_API_MODULE_DOMAIN;

/** Geidea merchantReferenceId: BV + session id, alphanumeric, max 32. */
export const geideaMerchantReferenceId = (sessionId) => {
  const compact = String(sessionId || "").replace(/[^a-zA-Z0-9]/g, "");
  const id = `BV${compact}`.slice(0, 32);
  return id.length >= 2 ? id : "BVSESSION";
};

const geideaOrderIdFromCallback = (callbackData) => {
  const candidates = [
    callbackData?.orderId,
    callbackData?.order_id,
    callbackData?.paymentIntentId,
    callbackData?.payment_intent_id,
    callbackData?.response?.orderId,
    callbackData?.response?.order_id,
  ];
  for (const value of candidates) {
    const id = String(value || "").trim();
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
      return id;
    }
  }
  return "";
};

/** Tell Laravel the Geidea payment succeeded so it can write the ticket. */
export const confirmGeideaPaymentSuccess = async ({
  sessionId,
  callbackData,
  amount,
}) => {
  const orderId = geideaOrderIdFromCallback(callbackData);
  if (!sessionId || !orderId) return null;

  const response = await fetch(`${apiBase()}/tickets/payment-sucess-static`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      session_id: sessionId,
      status: "sucess",
      payment_intent_id: orderId,
      paymentIntentId: orderId,
      order_id: orderId,
      orderId,
      payment_id: orderId,
      paymentId: orderId,
      id: orderId,
      ...(amount != null && amount !== "" ? { amount: String(amount) } : {}),
    }),
  });

  let body = {};
  try {
    body = await response.json();
  } catch {
    body = {};
  }
  if (!response.ok || body?.status === "fail" || body?.status === "error") {
    const err = new Error(
      body?.message || body?.error || `Payment confirm failed (${response.status})`
    );
    err.body = body;
    throw err;
  }
  return body;
};

export const collectPaymentSessionCandidates = (sessionId, callbackData) =>
  Array.from(
    new Set(
      [
        sessionId,
        callbackData?.sessionId,
        callbackData?.session_id,
        callbackData?.orderId,
        callbackData?.order_id,
        callbackData?.merchantReferenceId,
        callbackData?.merchant_reference_id,
        callbackData?.reference,
        callbackData?.paymentReference,
        callbackData?.response?.sessionId,
        callbackData?.response?.orderId,
      ]
        .filter(Boolean)
        .map((v) => String(v))
    )
  );

const normalizeTicketPayload = (ticketData) => {
  if (Array.isArray(ticketData) && ticketData.length > 0) {
    const primary = ticketData[0];
    if (ticketData.length > 1) {
      return {
        ...primary,
        isRoundTrip: true,
        returnTicket: ticketData[1],
        seatnumber: ticketData
          .map((t) => t?.seatnumber || t?.seatnumbers)
          .filter(Boolean)
          .join(" / "),
      };
    }
    return primary;
  }
  return ticketData;
};

export const getBookingId = async (
  sessionId,
  { silent = false, history, languageData, lang = "en" } = {}
) => {
  const response = await fetch(
    `${apiBase()}/tickets/get-booking-id/${sessionId}`,
    {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    }
  );

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const serverMessage =
      data?.message ||
      data?.error ||
      `HTTP error! status: ${response.status}`;
    throw new Error(serverMessage);
  }

  if (data?.is_exist === 0) {
    // Guest booking: always keep the ticket path — never force login/signup first.
    const guestBookingId =
      extractBookingIdFromPayload(data) ||
      localStorage.getItem(BOOKING_ID_KEY) ||
      null;

    if (guestBookingId && String(guestBookingId).trim()) {
      const id = String(guestBookingId).trim();
      savePostPaymentTicketCache({ booking_id: id }, id);
      localStorage.setItem(BOOKING_ID_KEY, id);
      return id;
    }

    // No booking id yet — still send guest to confirmation (promo + retry load).
    if (history && !silent) {
      history.push("/ticket-traking");
    }

    return null;
  }

  if (data?.status === "success") {
    const bookingId = extractBookingIdFromPayload(data);
    if (bookingId) return String(bookingId);
  }

  throw new Error(data?.message || "Failed to get booking ID");
};

export const getBookingIdWithRetry = async (
  sessionCandidates,
  { maxAttempts = 8, delayMs = 900, ...guestOpts } = {}
) => {
  let lastError = null;
  const list = Array.isArray(sessionCandidates)
    ? sessionCandidates.filter(Boolean).map(String)
    : sessionCandidates
      ? [String(sessionCandidates)]
      : [];

  const unique = Array.from(new Set(list));

  if (unique.length === 0) {
    throw new Error("No valid payment session ID found");
  }

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    for (const candidateSessionId of unique) {
      try {
        return await getBookingId(candidateSessionId, {
          silent: true,
          ...guestOpts,
        });
      } catch (error) {
        lastError = error;
        const msg = String(error?.message || "").toLowerCase();
        const isEventuallyConsistentError =
          msg.includes("no booking found") ||
          msg.includes("failed to get booking id") ||
          msg.includes("status: 404");

        if (!isEventuallyConsistentError || attempt === maxAttempts) {
          throw error;
        }
      }
    }

    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }

  throw lastError || new Error("Failed to get booking ID");
};

export const getTicketData = async (bookingId) => {
  const response = await fetch(
    `${apiBase()}/tickets/bookingid/${bookingId}`
  );
  const result = await response.json();

  if (result?.status === "success") {
    return normalizeTicketPayload(
      mergeBookingApiReturnLater(result.data, result)
    );
  }

  throw new Error(result.message || "Failed to get ticket data");
};

export const getTicketDataWithRetry = async (
  bookingId,
  { maxAttempts = 6, delayMs = 800 } = {}
) => {
  let lastError = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await getTicketData(bookingId);
    } catch (error) {
      lastError = error;
      const msg = String(error?.message || "").toLowerCase();
      const isEventuallyConsistentError =
        msg.includes("not found") ||
        msg.includes("failed to get ticket data") ||
        msg.includes("no ticket") ||
        msg.includes("no booking");

      if (!isEventuallyConsistentError || attempt === maxAttempts) {
        throw error;
      }

      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  throw lastError || new Error("Failed to get ticket data");
};

/**
 * Resolve booking id + ticket after Geidea success, persist cache, redirect.
 */
export const finalizePaymentAfterSuccess = async ({
  paymentCallbackData,
  sessionId,
  dispatch,
  history,
  languageData,
  lang = "en",
}) => {
  const sessionCandidates = collectPaymentSessionCandidates(
    sessionId,
    paymentCallbackData
  );

  const finalizingToastId = toast.info(
    languageData?.checkout_finalizing_booking_message?.[lang] ||
      "Finalizing your booking, please wait...",
    { autoClose: false, closeOnClick: false, draggable: false }
  );

  try {
    const currentBookingInfo = JSON.parse(
      localStorage.getItem("bookingInfo") || "null"
    );
    const isRoundTripFlow = Boolean(currentBookingInfo?.isRoundTrip);

    let bookingId = extractBookingIdFromPayload(paymentCallbackData);
    if (bookingId && isPaymentSessionReference(bookingId)) {
      bookingId = null;
    }

    await confirmGeideaPaymentSuccess({
      sessionId,
      callbackData: paymentCallbackData,
      amount:
        paymentCallbackData?.amount ??
        paymentCallbackData?.response?.amount,
    });

    if (!bookingId && sessionCandidates.length > 0) {
      bookingId = await getBookingIdWithRetry(sessionCandidates, {
        maxAttempts: isRoundTripFlow ? 18 : 8,
        delayMs: isRoundTripFlow ? 1200 : 900,
        history,
        languageData,
        lang,
      });
    }

    if (bookingId === null) {
      // Guest path without resolved id yet — still show confirmation (ticket cache / retry).
      toast.dismiss(finalizingToastId);
      clearCompletedBookingDraft();
      history.push("/ticket-traking");
      return { ok: true, reason: "guest_confirmation", partial: true };
    }

    if (!bookingId) {
      throw new Error("No booking ID returned after payment");
    }

    if (isPaymentSessionReference(bookingId)) {
      throw new Error("Received payment reference instead of booking ID");
    }

    localStorage.setItem(BOOKING_ID_KEY, bookingId);
    dispatch(regularBookingInformation(bookingId));

    let ticketData = null;
    try {
      ticketData = await getTicketDataWithRetry(bookingId, {
        maxAttempts: isRoundTripFlow ? 12 : 6,
        delayMs: isRoundTripFlow ? 1000 : 800,
      });
    } catch {
      ticketData = { booking_id: bookingId };
    }

    const ticketSnapshot = savePostPaymentTicketCache(ticketData, bookingId);
    dispatch(ticketTracking(ticketSnapshot));
    clearCompletedBookingDraft();

    toast.dismiss(finalizingToastId);
    history.push("/ticket-traking");
    return { ok: true, bookingId, ticketSnapshot };
  } catch (error) {
    toast.dismiss(finalizingToastId);

    const msg = String(error?.message || "").toLowerCase();
    const isLikelyFinalizingDelay =
      msg.includes("not found") ||
      msg.includes("failed to get ticket data") ||
      msg.includes("no ticket") ||
      msg.includes("no booking");

    toast[isLikelyFinalizingDelay ? "info" : "error"](
      isLikelyFinalizingDelay
        ? languageData?.checkout_booking_still_finalizing_message?.[lang] ||
            "Payment successful. Your ticket is still being finalized. Please check Track Ticket in a few seconds."
        : languageData?.checkout_payment_success_booking_fetch_failed?.[lang] ||
            "Payment successful but failed to retrieve booking details. Please contact support."
    );

    const fallbackId = localStorage.getItem(BOOKING_ID_KEY);
    if (fallbackId && fallbackId.trim() && fallbackId !== " ") {
      const snapshot = savePostPaymentTicketCache(
        { booking_id: fallbackId },
        fallbackId
      );
      dispatch(regularBookingInformation(fallbackId));
      dispatch(ticketTracking(snapshot));
      clearCompletedBookingDraft();
      history.push("/ticket-traking");
      return { ok: true, bookingId: fallbackId, partial: true };
    }

    if (sessionCandidates.length === 0) {
      toast.error(
        languageData?.checkout_payment_success_session_missing?.[lang] ||
          "Payment successful but no session ID found. Please contact support."
      );
    }

    history.push("/ticket-traking");
    return { ok: false, reason: "fetch_failed", error };
  }
};
