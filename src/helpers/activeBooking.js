import {
  getReturnSearchDate,
  getSearchJourneyDate,
} from "./bookingJourney.js";
import { clearBookingHoldTimer } from "./bookingHoldTimer.js";
import {
  clearStoredTicketHold,
  getStoredTemporaryBookId,
  getStoredTicketToken,
  releaseBookingHolds,
  releaseRememberedSeatHolds,
  releaseSeatHold,
} from "./seatHold.js";

/** Stable id for which trip seat panel is open on the booking page. */
export const getTripPanelId = (tripData) =>
  String(tripData?.subtripId ?? tripData?.id ?? "");

export const getDepartureBookingInfo = () => {
  try {
    return JSON.parse(localStorage.getItem("departureBookingInfo") || "null");
  } catch {
    return null;
  }
};

export const isReturnTripSelectionPhase = () => Boolean(getDepartureBookingInfo());

const readJson = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch {
    return null;
  }
};

/**
 * Clear in-progress seat draft when user switches buses on the booking page.
 * During return-trip selection, keeps departure leg hold + departureBookingInfo intact.
 */
export const clearActiveBookingDraft = async () => {
  const departureBookingInfo = getDepartureBookingInfo();
  const bookingInfo = readJson("bookingInfo");
  const searchInfo = readJson("searchInfo");

  if (departureBookingInfo) {
    const returnDraftHasSeats =
      bookingInfo?.seatnumbers &&
      bookingInfo?.subtripId &&
      String(bookingInfo.subtripId) !==
        String(departureBookingInfo.subtripId);

    if (returnDraftHasSeats) {
      const token = getStoredTicketToken();
      await releaseSeatHold({
        subtripId: bookingInfo.subtripId,
        seatnumbers: bookingInfo.seatnumbers,
        journeyDate: getReturnSearchDate(searchInfo),
        ticketToken: token,
        pickstand: bookingInfo.pickstand,
        temporaryBookId:
          bookingInfo.temporary_book_id || getStoredTemporaryBookId(),
      });
    }
    return;
  }

  if (
    bookingInfo &&
    (bookingInfo.seatnumbers ||
      bookingInfo.temporary_book_id ||
      bookingInfo.seatSummary)
  ) {
    await releaseBookingHolds({ bookingData: bookingInfo, searchInfo });
  }

  clearStoredTicketHold();
};

export const writeTripBookingShell = (tripData) => {
  localStorage.setItem(
    "bookingInfo",
    JSON.stringify({
      trip_id: tripData.trip_id,
      subtripId: tripData.subtripId,
      vehicle_id: tripData.vehicle_id,
      cseat: String(tripData.child_seat ?? ""),
      spseat: String(tripData.special_seat ?? ""),
      companyId:
        tripData.companyId || tripData.company_id || tripData.fleet_id || "",
    })
  );
};

/**
 * Release any held seats and clear hold timer/token.
 * Call when user cancels booking, goes home, or starts a new search.
 */
export const releaseIncompleteBookingHolds = async ({
  useBeacon = false,
} = {}) => {
  const departureBookingInfo = getDepartureBookingInfo();
  const bookingInfo = readJson("bookingInfo");
  const searchInfo = readJson("searchInfo");
  const returnFirstJourneyInfo = readJson("returnFirstJourneyInfo");
  const journeyInfo = readJson("journeyInfo");

  try {
    await releaseRememberedSeatHolds({ useBeacon });

    if (departureBookingInfo?.seatnumbers && departureBookingInfo?.subtripId) {
      await releaseBookingHolds({
        bookingData: departureBookingInfo,
        searchInfo: returnFirstJourneyInfo || searchInfo,
        useBeacon,
      });
    }

    if (
      bookingInfo?.isRoundTrip &&
      bookingInfo?.departure &&
      bookingInfo?.return
    ) {
      await releaseBookingHolds({
        bookingData: bookingInfo,
        searchInfo,
        useBeacon,
      });
    } else if (bookingInfo?.seatnumbers && bookingInfo?.subtripId) {
      await releaseBookingHolds({
        bookingData: bookingInfo,
        searchInfo,
        useBeacon,
      });
    } else if (
      journeyInfo?.seatnumbers &&
      journeyInfo?.subtripId &&
      !bookingInfo?.seatnumbers
    ) {
      await releaseBookingHolds({
        bookingData: journeyInfo,
        searchInfo,
        useBeacon,
      });
    }
  } catch {
    // Best-effort before clearing storage.
  }

  clearBookingHoldTimer();
  // Keep the release queue on tab close so a dropped request can be retried
  // the next time this browser opens the site.
  clearStoredTicketHold({ keepReleaseQueue: useBeacon });
};

export const getRoundTripSearchContext = () => {
  const departureBookingInfo = getDepartureBookingInfo();
  if (!departureBookingInfo) return null;

  const returnFirstJourneyInfo = readJson("returnFirstJourneyInfo");
  const searchInfo = readJson("searchInfo");

  return {
    departureBookingInfo,
    returnFirstJourneyInfo,
    searchInfo,
    outboundJourneyDate: getSearchJourneyDate(returnFirstJourneyInfo),
    returnJourneyDate: getReturnSearchDate(searchInfo),
  };
};
