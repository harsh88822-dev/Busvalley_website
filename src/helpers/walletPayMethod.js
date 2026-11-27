/**
 * Wallet pay method + freeze rules (mirror Flutter / Laravel API).
 *
 * Balance: status, can_pay, can_recharge
 * Paymethods wallet row: type:"wallet", available, can_pay, can_recharge,
 *   wallet_status, disabled_reason
 *
 * Never silently accept frozen pay/top-up; treat HTTP 403 + frozen as final.
 */

const ENV_WALLET_PAY_METHOD_ID = (
  process.env.REACT_APP_WALLET_PAY_METHOD_ID || ""
).trim();

/** Default matches seeded `paymethods` row name=Wallet. */
const FALLBACK_WALLET_PAY_METHOD_ID = "8";

/** PHP/"0"|"1"/true/false → boolean; nullish → defaultValue. */
export const asWalletFlag = (value, defaultValue = true) => {
  if (value === undefined || value === null || value === "") {
    return defaultValue;
  }
  if (value === true || value === 1 || value === "1") return true;
  if (value === false || value === 0 || value === "0") return false;
  const s = String(value).trim().toLowerCase();
  if (s === "true" || s === "yes") return true;
  if (s === "false" || s === "no") return false;
  return defaultValue;
};

export const walletStatusKey = (walletBalance) =>
  String(walletBalance?.status || walletBalance?.wallet_status || "")
    .trim()
    .toLowerCase();

/** Status is explicitly frozen. */
export const isWalletFrozen = (walletBalance) =>
  walletStatusKey(walletBalance) === "frozen";

/** May debit wallet for booking (active + can_pay). */
export const canWalletPay = (walletBalance) => {
  if (!walletBalance) return false;
  if (isWalletFrozen(walletBalance)) return false;
  if (!asWalletFlag(walletBalance.can_pay, true)) return false;
  const status = walletStatusKey(walletBalance);
  if (status && status !== "active") return false;
  return true;
};

/** May credit wallet via top-up (active + can_recharge). */
export const canWalletRecharge = (walletBalance) => {
  if (!walletBalance) return false;
  if (isWalletFrozen(walletBalance)) return false;
  if (!asWalletFlag(walletBalance.can_recharge, true)) return false;
  const status = walletStatusKey(walletBalance);
  if (status && status !== "active") return false;
  return true;
};

/**
 * Normalize GET /wallet/balance payload so UI always sees
 * status, can_pay, can_recharge as reliable fields.
 */
export const normalizeWalletBalance = (raw) => {
  if (!raw || typeof raw !== "object") return raw;
  const status = walletStatusKey(raw) || "active";
  const frozen = status === "frozen";
  return {
    ...raw,
    status: frozen ? "frozen" : status || "active",
    balance: Number(raw.balance),
    can_pay: frozen ? false : asWalletFlag(raw.can_pay, true),
    can_recharge: frozen ? false : asWalletFlag(raw.can_recharge, true),
  };
};

/** True if row is the passenger BusValley wallet pay method. */
export const isWalletPayMethodRow = (row) => {
  if (!row || typeof row !== "object") return false;
  const type = String(row.type || "").trim().toLowerCase();
  if (type === "wallet") return true;
  const name = String(row.name || row.title || "")
    .trim()
    .toLowerCase();
  return name === "wallet" || name.includes("busvalley wallet");
};

/** Find wallet row from GET /paymethods list. */
export const findWalletPayMethod = (paymethods) => {
  if (!Array.isArray(paymethods)) return null;
  return paymethods.find(isWalletPayMethodRow) || null;
};

/**
 * Normalize wallet paymethods row for UI.
 * Prefer API: available, can_pay, can_recharge, wallet_status, disabled_reason.
 */
export const normalizeWalletPayMethod = (row) => {
  if (!row || typeof row !== "object") return null;
  const walletStatus =
    String(row.wallet_status || row.status || "")
      .trim()
      .toLowerCase() || "";
  const frozen = walletStatus === "frozen";
  const canPay = frozen ? false : asWalletFlag(row.can_pay, true);
  const canRecharge = frozen ? false : asWalletFlag(row.can_recharge, true);
  const availableExplicit = row.available;
  const available =
    availableExplicit === undefined || availableExplicit === null
      ? !frozen && canPay
      : asWalletFlag(availableExplicit, true) && !frozen && canPay;

  const id = row.id ?? row.pay_method_id ?? row.paymethod_id;
  return {
    ...row,
    id: id != null ? String(id) : null,
    type: "wallet",
    wallet_status: frozen ? "frozen" : walletStatus || "active",
    can_pay: canPay,
    can_recharge: canRecharge,
    available,
    disabled_reason:
      String(row.disabled_reason || "").trim() ||
      (frozen || !available ? "Frozen — not available" : ""),
  };
};

/** Resolve paymethods.id for wallet bookings. */
export const resolveWalletPayMethodId = (paymethods) => {
  if (ENV_WALLET_PAY_METHOD_ID) {
    return ENV_WALLET_PAY_METHOD_ID;
  }

  const row = normalizeWalletPayMethod(findWalletPayMethod(paymethods));
  if (row?.id) return row.id;

  if (Array.isArray(paymethods)) {
    const byName = paymethods.find(
      (item) => String(item?.name || "").trim().toLowerCase() === "wallet"
    );
    if (byName) {
      const id = byName.id ?? byName.pay_method_id ?? byName.paymethod_id;
      if (id != null && String(id).trim() !== "") {
        return String(id);
      }
    }
  }

  return FALLBACK_WALLET_PAY_METHOD_ID;
};

/**
 * Whether passenger can pay this fare from wallet.
 * Requires active status, can_pay, and balance >= fare.
 */
export const isWalletPayable = (walletBalance, fare) => {
  if (!canWalletPay(walletBalance)) return false;
  const balance = Number(walletBalance.balance);
  const amount = Number(fare);
  if (!Number.isFinite(balance) || !Number.isFinite(amount) || amount <= 0) {
    return false;
  }
  return balance >= amount;
};

/** Balance > 0 (used to decide whether to show the wallet payment option). */
export const hasPositiveWalletBalance = (walletBalance) => {
  const balance = Number(walletBalance?.balance);
  return Number.isFinite(balance) && balance > 0;
};

/**
 * Combined gate: balance flags + optional paymethods wallet row.
 * Prefer flags before calling pay/top-up.
 */
export const isWalletPayBlocked = (walletBalance, walletPayMethod) => {
  if (isWalletFrozen(walletBalance) || !canWalletPay(walletBalance)) {
    return true;
  }
  if (walletPayMethod) {
    const method = normalizeWalletPayMethod(walletPayMethod) || walletPayMethod;
    if (method.wallet_status === "frozen") return true;
    if (method.available === false) return true;
    if (method.can_pay === false) return true;
  }
  return false;
};

export const isWalletTopupBlocked = (walletBalance, walletPayMethod) => {
  if (isWalletFrozen(walletBalance) || !canWalletRecharge(walletBalance)) {
    return true;
  }
  if (walletPayMethod) {
    const method = normalizeWalletPayMethod(walletPayMethod) || walletPayMethod;
    if (method.wallet_status === "frozen") return true;
    if (method.can_recharge === false) return true;
  }
  return false;
};

export const walletDisabledReasonText = (
  walletPayMethod,
  walletBalance,
  fallback = "Frozen — not available"
) => {
  const method = normalizeWalletPayMethod(walletPayMethod);
  if (method?.disabled_reason) return method.disabled_reason;
  if (isWalletPayBlocked(walletBalance, method)) return fallback;
  return fallback;
};

/**
 * Why wallet is not offered / not selectable at checkout.
 * @returns {'ok'|'no_token'|'no_balance'|'frozen'|'no_fare'|'insufficient'|'no_method'|'zero_balance'}
 */
export const getWalletCheckoutBlockReason = ({
  token,
  walletBalance,
  fare,
  walletPayMethodId,
  walletPayMethod,
} = {}) => {
  if (!token) return "no_token";
  if (!walletPayMethodId) return "no_method";
  if (!walletBalance) return "no_balance";
  if (isWalletPayBlocked(walletBalance, walletPayMethod)) {
    return "frozen";
  }
  const amount = Number(fare);
  if (!Number.isFinite(amount) || amount <= 0) return "no_fare";
  if (!hasPositiveWalletBalance(walletBalance)) return "zero_balance";
  if (!isWalletPayable(walletBalance, fare)) return "insufficient";
  return "ok";
};

/** HTTP 403 or message containing "frozen" — treat as final for that action. */
export const isFrozenWalletApiError = (error) => {
  if (!error) return false;
  if (Number(error.status) === 403 || Number(error?.body?.status_code) === 403) {
    return true;
  }
  const msg = String(
    error.message || error?.body?.message || error?.body?.error || ""
  ).toLowerCase();
  return msg.includes("frozen");
};

export const frozenWalletErrorMessage = (
  error,
  fallback = "Wallet is frozen and cannot be used for payment."
) => {
  const apiMsg = String(
    error?.message || error?.body?.message || error?.body?.error || ""
  ).trim();
  return apiMsg || fallback;
};

/** Fare used for wallet eligibility — Redux fareSummery or bookingInfo fallback. */
export const resolveCheckoutFareAmount = (fareSummery) => {
  const fromRedux = Number(fareSummery?.grandTotal);
  if (Number.isFinite(fromRedux) && fromRedux > 0) {
    return fromRedux;
  }

  try {
    const bookingInfo = JSON.parse(
      localStorage.getItem("bookingInfo") || "null"
    );
    if (!bookingInfo) return 0;

    if (bookingInfo.isRoundTrip && bookingInfo.departure && bookingInfo.return) {
      const dep = Number(
        bookingInfo.departure?.seatSummary?.grandTotal ??
          bookingInfo.departure?.totalprice ??
          0
      );
      const ret = Number(
        bookingInfo.return?.seatSummary?.grandTotal ??
          bookingInfo.return?.totalprice ??
          0
      );
      const sum =
        (Number.isFinite(dep) ? dep : 0) + (Number.isFinite(ret) ? ret : 0);
      return sum > 0 ? sum : 0;
    }

    const one = Number(
      bookingInfo?.seatSummary?.grandTotal ?? bookingInfo?.totalprice ?? 0
    );
    return Number.isFinite(one) && one > 0 ? one : 0;
  } catch {
    return 0;
  }
};
