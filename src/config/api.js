/**
 * BusValley API V1 configuration (Create React App env names).
 * REACT_APP_API_MODULE_DOMAIN → module root; REACT_APP_API_DOMAIN → frontend CMS root.
 */

/** Module root, e.g. …/modules/api/v1 */
export const getApiModuleBaseUrl = () =>
  String(process.env.REACT_APP_API_MODULE_DOMAIN || "").replace(/\/$/, "");

/** Frontend CMS root, e.g. …/modules/api/v1/frontend */
export const getApiFrontendBaseUrl = () =>
  String(process.env.REACT_APP_API_DOMAIN || "").replace(/\/$/, "");

export const buildModuleUrl = (path = "") => {
  const base = getApiModuleBaseUrl();
  if (!base) return path;
  const segment = String(path).replace(/^\//, "");
  return segment ? `${base}/${segment}` : base;
};

export const buildFrontendUrl = (path = "") => {
  const base = getApiFrontendBaseUrl();
  if (!base) return path;
  const segment = String(path).replace(/^\//, "");
  return segment ? `${base}/${segment}` : base;
};

/** Auth-related paths that may legitimately return 401 without forcing logout. */
export const PUBLIC_AUTH_PATHS = [
  "/passangers/login",
  "/passangers/signup",
  "/passangers/register",
  "/passangers/claim",
  "/passangers/mobile/lookup",
  "/passangers/mobile",
  "/passangers/auth/social",
  "/passangers/auth/social/mobile",
  "/website/emails/check/email/pass",
  "/website/emails/reset/pass",
];

export const isPublicAuthApiUrl = (url) => {
  if (!url) return false;
  try {
    const pathname = new URL(url, window.location.origin).pathname.toLowerCase();
    return PUBLIC_AUTH_PATHS.some((segment) => pathname.includes(segment));
  } catch {
    return false;
  }
};
