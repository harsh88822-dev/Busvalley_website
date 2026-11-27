/**
 * Safe authenticated GET helpers.
 * Some hosts omit CORS headers on OPTIONS preflight for Authorization requests,
 * which surfaces as TypeError: Failed to fetch. Never let that crash the UI.
 */

export const fetchPassengerInfo = async (token) => {
  if (!token) return null;
  try {
    const response = await fetch(
      `${process.env.REACT_APP_API_MODULE_DOMAIN}/passangers/info`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    const result = await response.json().catch(() => null);
    if (result?.status === "success") {
      return result.data || null;
    }
  } catch (error) {
    console.error("Error loading passenger info:", error);
  }
  return null;
};

export const safeJsonGet = async (url, init = {}) => {
  try {
    const response = await fetch(url, init);
    return await response.json().catch(() => null);
  } catch (error) {
    console.error("Request failed:", url, error);
    return null;
  }
};
