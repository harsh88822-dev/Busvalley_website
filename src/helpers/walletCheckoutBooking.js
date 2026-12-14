/**
 * Book ticket with Wallet pay method.
 * Backend auto-debits — do NOT call POST /wallet/pay.
 */

import { toast } from "react-toastify";
import {
  getOutboundSearchDate,
  getReturnSearchDate,
  getRoundTripReturnLocationIds,
  getSearchJourneyDate,
} from "./bookingJourney.js";
import {
  assertPaymentSeatHold,
  getStoredTemporaryBookId,
  getStoredTicketToken,
} from "./seatHold.js";
import { clearCompletedBookingDraft, BOOKING_ID_KEY } from "./appCache.js";
import { extractBookingIdFromPayload } from "./bookingJourney.js";
import {
  collectPaymentSessionCandidates,
  getBookingIdWithRetry,
} from "./finalizePaymentBooking.js";
import { savePostPaymentTicketCache } from "./postPaymentTicket.js";
import {
  regularBookingInformation,
  ticketTracking,
} from "../redux/action/busAction";
import languageData from "../lib/lang.config.json";
import { fetchWalletBalance } from "../services/passengerWalletApi";
import {
  canWalletPay,
  frozenWalletErrorMessage,
  isFrozenWalletApiError,
  isWalletFrozen,
  isWalletPayable,
} from "./walletPayMethod";
import {
  buildRoundTripPaymentPayload,
  resolveCheckoutDiscount,
} from "./checkoutDiscount.js";
import { ensureCouponEligibleForBooking } from "./couponEligibility.js";
import { appendHoldFieldsToPaymentPayload } from "./seatHold.js";
import {
  buildReturnLaterCheckoutPayload,
  mergeBookingApiReturnLater,
  readReturnLaterBookingFlag,
} from "./returnLater.js";
import { startReturnLaterPayment } from "../services/returnLaterApi.js";

const apiBase = () => process.env.REACT_APP_API_MODULE_DOMAIN;

const readJson = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch {
    return null;
  }
};

const appendHoldToForm = (form) => {
  const token = getStoredTicketToken();
  const bookId = getStoredTemporaryBookId();
  if (token) form.append("ticket_token", token);
  if (bookId) form.append("temporary_book_id", bookId);
};

/** Fields required by tickets/booking insert (vehicle_id is NOT NULL). */
const appendTripBookingFields = (form, leg) => {
  if (!leg) return;
  const vehicleId = leg.vehicle_id ?? leg.vehicleId ?? "";
  if (vehicleId === "" || vehicleId == null) {
    throw new Error(
      "Missing vehicle for this trip. Please go back and select seats again."
    );
  }
  form.append("vehicle_id", String(vehicleId));
  form.append("aseat", String(leg.aseat ?? ""));
  form.append("cseat", String(leg.cseat ?? ""));
  form.append("spseat", String(leg.spseat ?? ""));
  if (leg.totalprice != null && String(leg.totalprice).trim() !== "") {
    form.append("totalprice", String(leg.totalprice));
  } else if (
    leg.seatSummary?.grandTotal != null &&
    String(leg.seatSummary.grandTotal).trim() !== ""
  ) {
    form.append("totalprice", String(leg.seatSummary.grandTotal));
  }
  if (leg.companyId != null || leg.company_id != null) {
    form.append(
      "company_id",
      String(leg.companyId ?? leg.company_id ?? "")
    );
  }
};

const postBooking = async (form, bearerToken) => {
  const headers = {};
  if (bearerToken) {
    headers.Authorization = `Bearer ${bearerToken}`;
  }
  const response = await fetch(`${apiBase()}/tickets/booking`, {
    method: "POST",
    headers,
    body: form,
  });
  let result = {};
  try {
    result = await response.json();
  } catch {
    result = {};
  }
  if (!response.ok || result?.status !== "success") {
    const message =
      result?.message ||
      result?.error ||
      `Booking failed (${response.status})`;
    const err = new Error(message);
    err.body = result;
    err.status = response.status;
    throw err;
  }
  return result;
};

const appendPassengerFields = (form, passengerInfo) => {
  const email = passengerInfo?.login_email || passengerInfo?.email || "";
  const mobile = passengerInfo?.login_mobile || passengerInfo?.mobile || "";
  const first = passengerInfo?.first_name || "";
  const last = passengerInfo?.last_name || "";

  form.append("login_email", email);
  form.append("email", email);
  form.append("login_mobile", mobile);
  form.append("mobile", mobile);
  form.append("first_name", first);
  form.append("last_name", last);
  form.append("country_id", passengerInfo?.country_id || "");
  form.append("id_type", passengerInfo?.id_type || "nid");
  form.append("id_number", passengerInfo?.id_number || "");
  form.append("address", passengerInfo?.address || "");
  form.append("city", passengerInfo?.city || "");
  form.append("zip_code", passengerInfo?.zip_code || "");
  form.append("user_id", passengerInfo?.user_id || passengerInfo?.id || "");

  form.append(
    "first_name_new",
    JSON.stringify(Object.assign({}, [first]))
  );
  form.append(
    "last_name_new",
    JSON.stringify(Object.assign({}, [last]))
  );
  form.append(
    "login_mobile_new",
    JSON.stringify(Object.assign({}, [mobile]))
  );
  form.append(
    "id_number_new",
    JSON.stringify(Object.assign({}, [passengerInfo?.id_number || ""]))
  );
};

/**
 * Pay fare from passenger wallet via tickets/booking.
 * @returns {{ ok: true, bookingId: string }}
 */
export const bookTicketWithWallet = async ({
  walletPayMethodId,
  fareGrandTotal,
  dispatch,
  history,
  lang = "en",
}) => {
  const token = localStorage.getItem("token") || "";
  if (!token) {
    throw new Error(
      languageData?.wallet_checkout_login_required?.[lang] ||
        "Please log in to pay with wallet."
    );
  }
  if (!walletPayMethodId) {
    throw new Error(
      languageData?.wallet_checkout_method_missing?.[lang] ||
        "Wallet payment method is not configured."
    );
  }

  // Re-check balance immediately before debit — never silently pay when frozen.
  let liveBalance;
  try {
    liveBalance = await fetchWalletBalance(0, token);
  } catch {
    throw new Error(
      languageData?.wallet_checkout_balance_unavailable?.[lang] ||
        "Could not load wallet balance. Try again or use bank payment."
    );
  }
  if (isWalletFrozen(liveBalance) || !canWalletPay(liveBalance)) {
    const err = new Error(
      languageData?.wallet_checkout_frozen?.[lang] ||
        "Wallet is frozen and cannot be used for payment."
    );
    err.status = 403;
    err.code = "wallet_frozen";
    throw err;
  }
  if (!isWalletPayable(liveBalance, fareGrandTotal)) {
    throw new Error(
      languageData?.wallet_checkout_insufficient?.[lang] ||
        "Wallet balance is insufficient for this fare."
    );
  }

  const bookingInfo = readJson("bookingInfo");
  const searchInfo = readJson("searchInfo");
  const returnFirstJourneyInfo = readJson("returnFirstJourneyInfo");
  const passengerInfo =
    readJson("passengerInformation") ||
    readJson("userProfileInfo") ||
    {};

  await assertPaymentSeatHold({
    bookingInfo,
    searchInfo,
    returnFirstJourneyInfo,
  });

  const currentBookingInfo = readJson("bookingInfo") || bookingInfo;
  const isRoundTrip =
    currentBookingInfo?.isRoundTrip &&
    currentBookingInfo?.departure &&
    currentBookingInfo?.return;
  const isReturnLater =
    readReturnLaterBookingFlag(currentBookingInfo, searchInfo) && !isRoundTrip;

  const toastId = toast.info(
    languageData?.checkout_finalizing_booking_message?.[lang] ||
      "Finalizing your booking, please wait...",
    { autoClose: false, closeOnClick: false, draggable: false }
  );

  try {
    let bookingId = null;

    if (isReturnLater) {
      const quote = currentBookingInfo?.returnLaterQuote || {};
      const payload = appendHoldFieldsToPaymentPayload(
        buildReturnLaterCheckoutPayload({
          bookingInfo: currentBookingInfo,
          searchInfo,
          passengerInfo,
          quote,
          payMethod: walletPayMethodId,
        }),
        {
          ticketToken: getStoredTicketToken(),
          journeyDate: getSearchJourneyDate(searchInfo),
          bookingInfo: currentBookingInfo,
        }
      );
      const result = await startReturnLaterPayment(payload, lang, {
        token,
      });
      bookingId = extractBookingIdFromPayload(result);
      const sessionCandidates = collectPaymentSessionCandidates(
        result?.sessionId || result?.session_id,
        result
      );
      if (!bookingId && sessionCandidates.length > 0) {
        bookingId = await getBookingIdWithRetry(sessionCandidates, {
          history,
          languageData,
          lang,
        });
      }
      if (bookingId) {
        dispatch(regularBookingInformation(String(bookingId)));
      }
    } else if (isRoundTrip) {
      const outboundDate = getOutboundSearchDate(returnFirstJourneyInfo);
      const returnDate = getReturnSearchDate(searchInfo);
      const returnLocations = getRoundTripReturnLocationIds(
        returnFirstJourneyInfo
      );
      const couponGate = await ensureCouponEligibleForBooking({
        discount: readJson("discount"),
        bookingInfo: currentBookingInfo,
        searchInfo,
      });
      if (couponGate.rejected) {
        toast.error(
          languageData?.coupon_invalid_error?.[lang] || "coupon not valid"
        );
      }
      const storedDiscount = couponGate.rejected ? null : couponGate.discount;
      const roundTripPayload = appendHoldFieldsToPaymentPayload(
        buildRoundTripPaymentPayload({
          bookingInfo: currentBookingInfo,
          searchInfo,
          returnFirstJourneyInfo,
          passengerInfo,
          discount: storedDiscount,
          outboundJourneyDate: outboundDate,
          returnJourneyDate: returnDate,
          returnPickLocationId: returnLocations.return_pick_location_id,
          returnDropLocationId: returnLocations.return_drop_location_id,
          payMethod: walletPayMethodId,
        }),
        {
          ticketToken: getStoredTicketToken(),
          journeyDate: outboundDate,
          bookingInfo: currentBookingInfo,
        }
      );

      const response = await fetch(
        `${apiBase()}/tickets/round-trip-payment-process`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(roundTripPayload),
        }
      );
      let result = {};
      try {
        result = await response.json();
      } catch {
        result = {};
      }
      if (!response.ok || result?.status !== "success") {
        const message =
          result?.message ||
          result?.error ||
          `Booking failed (${response.status})`;
        const err = new Error(message);
        err.body = result;
        err.status = response.status;
        throw err;
      }
      bookingId = extractBookingIdFromPayload(result);
      const sessionCandidates = collectPaymentSessionCandidates(
        result?.data?.sessionId || result?.sessionId,
        result?.data || result
      );
      if (!bookingId && sessionCandidates.length > 0) {
        bookingId = await getBookingIdWithRetry(sessionCandidates, {
          history,
          languageData,
          lang,
        });
      }
      if (bookingId) {
        dispatch(regularBookingInformation(String(bookingId)));
      }
    } else {
      const form = new FormData();
      appendPassengerFields(form, passengerInfo);
      form.append("pick_location_id", searchInfo?.pickLocation || "");
      form.append("drop_location_id", searchInfo?.dropLocation || "");
      form.append("pickstand", currentBookingInfo?.pickstand || "");
      form.append("dropstand", currentBookingInfo?.dropstand || "");
      form.append("journeydate", getSearchJourneyDate(searchInfo) || "");
      form.append("returndate", "");
      form.append("partialpay", "");
      form.append("pay_method", String(walletPayMethodId));
      form.append("payment_status", "paid");
      form.append("seatnumbers", currentBookingInfo?.seatnumbers || "");
      form.append("totalseat", String(currentBookingInfo?.totalseat || ""));
      const baseFare =
        Number(
          currentBookingInfo?.seatSummary?.grandTotal ??
            currentBookingInfo?.totalprice ??
            fareGrandTotal
        ) || 0;
      const couponGate = await ensureCouponEligibleForBooking({
        discount: readJson("discount"),
        bookingInfo: currentBookingInfo,
        searchInfo,
      });
      if (couponGate.rejected) {
        toast.error(
          languageData?.coupon_invalid_error?.[lang] || "coupon not valid"
        );
      }
      const storedDiscount = couponGate.rejected ? null : couponGate.discount;
      const fare = resolveCheckoutDiscount(baseFare, storedDiscount, {
        isRoundTrip: false,
        seatCount: currentBookingInfo?.totalseat,
        seatnumbers: currentBookingInfo?.seatnumbers,
      });
      form.append("grandtotal", String(fare.payable));
      form.append("discount", String(fare.couponAmount));
      form.append("offerer", fare.offerer || "0");
      form.append("tax", "0");
      form.append("trip_id", currentBookingInfo?.trip_id || "");
      form.append("subtripId", currentBookingInfo?.subtripId || "");
      appendTripBookingFields(form, currentBookingInfo);
      appendHoldToForm(form);

      const result = await postBooking(form, token);
      bookingId = result?.data?.booking_id || result?.booking_id;
    }

    if (!bookingId) {
      throw new Error(
        languageData?.wallet_checkout_no_booking_id?.[lang] ||
          "Booking succeeded but no booking id was returned."
      );
    }

    const id = String(bookingId);
    localStorage.setItem(BOOKING_ID_KEY, id);
    dispatch(regularBookingInformation(id));

    let ticketData = { booking_id: id };
    try {
      const ticketRes = await fetch(`${apiBase()}/tickets/bookingid/${id}`);
      const ticketBody = await ticketRes.json();
      if (ticketBody?.status === "success" && ticketBody?.data) {
        ticketData = mergeBookingApiReturnLater(ticketBody.data, ticketBody);
      }
    } catch {
      // cache minimal snapshot
    }

    const snapshot = savePostPaymentTicketCache(ticketData, id);
    dispatch(ticketTracking(snapshot));
    clearCompletedBookingDraft();

    toast.dismiss(toastId);
    toast.success(
      languageData?.booking_done_success?.[lang] ||
        "Your booking has been done successfully"
    );
    history.push("/ticket-traking");
    return { ok: true, bookingId: id };
  } catch (error) {
    toast.dismiss(toastId);
    throw error;
  }
};
