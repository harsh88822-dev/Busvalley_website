/**
 * Guest confirmation: show register-for-wallet-bonus only when
 * user is not logged in and new-user bonus is active.
 *
 * Amount always comes from Wallet Settings (API) — never hardcode a fixed
 * bonus (e.g. 100). Optional env is only a temporary mirror of those settings
 * when GET /wallet/registration-bonus is not deployed yet.
 */

import { BOOKING_ID_KEY } from "./appCache.js";

const apiBase = () => process.env.REACT_APP_API_MODULE_DOMAIN;

const envFallback = (currencyHint = "") => {
  const enabled =
    String(process.env.REACT_APP_NEW_USER_BONUS_ENABLED || "")
      .trim()
      .toLowerCase() === "true" ||
    String(process.env.REACT_APP_NEW_USER_BONUS_ENABLED || "").trim() === "1";
  // Must match admin Wallet Settings amount — do not invent a default.
  const amount = Number(process.env.REACT_APP_NEW_USER_BONUS_AMOUNT || 0);
  const currency =
    process.env.REACT_APP_NEW_USER_BONUS_CURRENCY ||
    currencyHint ||
    "";

  if (!enabled || !(amount > 0)) {
    return { active: false, amount: 0, currency, source: "env" };
  }

  return { active: true, amount, currency, source: "env" };
};

export const isGuestUser = () => {
  const token = localStorage.getItem("token");
  if (!token || !String(token).trim()) return true;

  try {
    const profile = JSON.parse(localStorage.getItem("userProfileInfo") || "null");
    if (!profile) return true;
  } catch {
    return true;
  }

  return false;
};

/**
 * Contact fields for signup prefill (booking passenger / ticket).
 */
export const getGuestBookingContact = (ticketData = null) => {
  let passenger = null;
  try {
    passenger = JSON.parse(localStorage.getItem("passengerInformation") || "null");
  } catch {
    passenger = null;
  }

  const email =
    ticketData?.email ||
    ticketData?.login_email ||
    passenger?.login_email ||
    passenger?.email ||
    "";
  const mobile =
    ticketData?.mobile ||
    ticketData?.login_mobile ||
    passenger?.login_mobile ||
    passenger?.mobile ||
    "";
  const firstName =
    ticketData?.first_name ||
    passenger?.first_name ||
    String(ticketData?.fullName || "")
      .trim()
      .split(/\s+/)[0] ||
    "";
  const lastName =
    ticketData?.last_name ||
    passenger?.last_name ||
    String(ticketData?.fullName || "")
      .trim()
      .split(/\s+/)
      .slice(1)
      .join(" ") ||
    "";

  return {
    email: String(email || "").trim(),
    mobile: String(mobile || "").trim(),
    firstName: String(firstName || "").trim(),
    lastName: String(lastName || "").trim(),
    bookingId: String(
      ticketData?.booking_id || localStorage.getItem(BOOKING_ID_KEY) || ""
    ).trim(),
  };
};

/**
 * @param {number} [companyId]
 * @param {{ currencyHint?: string }} [options] site currency when API omits it
 * @returns {Promise<{active: boolean, amount: number, currency: string, source: string}>}
 */
export async function fetchRegistrationBonusPromo(
  companyId = 0,
  { currencyHint = "" } = {}
) {
  try {
    const params = new URLSearchParams({ company_id: String(companyId) });
    const response = await fetch(
      `${apiBase()}/wallet/registration-bonus?${params}`,
      { headers: { Accept: "application/json" } }
    );

    if (!response.ok) {
      return envFallback(currencyHint);
    }

    let body = null;
    try {
      body = await response.json();
    } catch {
      return envFallback(currencyHint);
    }

    const data = body?.data ?? body;
    // Wallet Settings `new_user_bonus_amount` — whatever admin configured.
    const amount = Number(data?.amount ?? 0);
    const active = Boolean(data?.active) && amount > 0;

    return {
      active,
      amount: amount > 0 ? amount : 0,
      currency: data?.currency || currencyHint || "",
      source: "api",
    };
  } catch {
    return envFallback(currencyHint);
  }
}

export const formatBonusAmount = (amount, currency = "", lang = "en") => {
  const num = Number(amount);
  if (!Number.isFinite(num) || num <= 0) return "";
  const formatted = Number.isInteger(num) ? String(num) : num.toFixed(2);
  const code = String(currency || "").trim();
  if (!code) return formatted;
  if (lang === "ar" && (code === "EGP" || code === "ج.م")) {
    return `${formatted} ج.م`;
  }
  return `${formatted} ${code}`;
};
