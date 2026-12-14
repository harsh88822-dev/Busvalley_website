const KEY = "bv_referral_device_id";

export const getReferralDeviceId = () => {
  try {
    let id = localStorage.getItem(KEY);
    if (id) return id;
    id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
    localStorage.setItem(KEY, id);
    return id;
  } catch {
    return "";
  }
};

export const readReferralQuery = () => {
  try {
    return new URLSearchParams(window.location.search).get("ref") || "";
  } catch {
    return "";
  }
};
