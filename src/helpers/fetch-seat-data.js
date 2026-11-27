/**
 * GET /tickets/seatnew/{tripId}/{searchJourneyDate}?pickstand=
 * searchJourneyDate = user search date (never boarding_date / busStartDate).
 */
import dayjs from "dayjs";
import {
  mergeNoStoreFetchInit,
  withCacheBust,
} from "./fetchWithNoCache.js";
import { normalizeSeatLayout } from "./seatFlags.js";

const isValidJourneyDate = (date) => {
  if (date == null || String(date).trim() === "") return false;
  const raw = String(date).trim();
  if (raw.toLowerCase().includes("invalid")) return false;
  return dayjs(raw).isValid();
};

const fetchSeatData = async (date, tripId, pickstand = null) => {
  if (!tripId) {
    throw new Error("Missing trip id for seat map");
  }

  if (!isValidJourneyDate(date)) {
    throw new Error("Invalid journey date - please search again");
  }

  const journeyDate = dayjs(date).format("YYYY-MM-DD");

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    let url = `${process.env.REACT_APP_API_MODULE_DOMAIN}/tickets/seatnew/${tripId}/${journeyDate}`;
    if (pickstand != null && String(pickstand).trim() !== "") {
      url += `?pickstand=${encodeURIComponent(String(pickstand).trim())}`;
    }
    url = withCacheBust(url);

    const response = await fetch(
      url,
      mergeNoStoreFetchInit({
        signal: controller.signal,
      })
    );

    clearTimeout(timeoutId);

    let result = null;
    try {
      result = await response.json();
    } catch {
      result = null;
    }

    if (!response.ok) {
      const apiMessage =
        result?.message || result?.error || `HTTP error! status: ${response.status}`;
      throw new Error(apiMessage);
    }

    if (!result) {
      throw new Error("No data received from server");
    }

    // Some backends wrap payload as { status, data: { seatlayout... } }
    let payload = result;
    if (
      result?.data &&
      typeof result.data === "object" &&
      !Array.isArray(result.data) &&
      (result.data.seatlayout || result.data.layout)
    ) {
      payload = result.data;
    }

    if (payload?.seatlayout) {
      return {
        ...payload,
        seatlayout: normalizeSeatLayout(payload.seatlayout),
      };
    }

    return payload;
  } catch (error) {
    console.error("Error fetching seat data:", error);

    if (error.name === "AbortError") {
      throw new Error("Request timeout - please try again");
    }

    throw error instanceof Error
      ? error
      : new Error("Failed to load seat data - please try again");
  }
};

export default fetchSeatData;
