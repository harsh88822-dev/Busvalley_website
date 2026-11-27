/**
 * Checkout seat-hold timer — started on booking page after checkseats success.
 * Checkout only restores countdown from holdExpiry; never starts a new clock.
 */

export const HOLD_ACTIVE_KEY = "holdActive";
export const HOLD_EXPIRY_KEY = "holdExpiry";
const DEFAULT_HOLD_MINUTES = 10;

export const getHoldRemainingSeconds = () => {
  const expiry = localStorage.getItem(HOLD_EXPIRY_KEY);
  if (!expiry) return 0;
  const expiryMs = parseInt(expiry, 10);
  if (Number.isNaN(expiryMs)) return 0;
  return Math.max(0, Math.floor((expiryMs - Date.now()) / 1000));
};

export const hasActiveHoldTimer = () =>
  localStorage.getItem(HOLD_ACTIVE_KEY) === "true" &&
  getHoldRemainingSeconds() > 0;

export const clearBookingHoldTimer = () => {
  localStorage.removeItem(HOLD_ACTIVE_KEY);
  localStorage.removeItem(HOLD_EXPIRY_KEY);
};

/** Called only from booking page after successful checkseats. */
export const setBookingHoldTimer = (minutes) => {
  const mins =
    Number(minutes) > 0 ? Number(minutes) : DEFAULT_HOLD_MINUTES;
  const ms = mins * 60 * 1000;
  localStorage.setItem(HOLD_ACTIVE_KEY, "true");
  localStorage.setItem(HOLD_EXPIRY_KEY, String(Date.now() + ms));
  return mins * 60;
};

export const fetchHoldTimeMinutes = async () => {
  try {
    const response = await fetch(
      `${process.env.REACT_APP_API_MODULE_DOMAIN}/tickets/getHoldTime`
    );
    const data = await response.json();
    if (data.status === "success" && data.holdTime) {
      const minutes = parseInt(data.holdTime, 10);
      if (!Number.isNaN(minutes) && minutes > 0) return minutes;
    }
  } catch (error) {
    console.error("Error fetching hold time:", error);
  }
  return DEFAULT_HOLD_MINUTES;
};

export const startBookingHoldTimerFromApi = async () => {
  const minutes = await fetchHoldTimeMinutes();
  const seconds = setBookingHoldTimer(minutes);
  return { minutes, seconds };
};
