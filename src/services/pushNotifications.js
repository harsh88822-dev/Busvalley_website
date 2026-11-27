import { deleteToken, getToken, onMessage } from "firebase/messaging";
import { toast } from "react-toastify";
import {
  firebaseConfig,
  firebaseVapidKey,
  getFirebaseMessaging,
  isFirebaseConfigured,
} from "../lib/firebase";
import { clearAuthSession, readStoredToken } from "../helpers/authSession";

const FCM_TOKEN_KEY = "busvalley_fcm_token";
const FCM_USER_KEY = "busvalley_fcm_user";
const DISMISS_KEY = "busvalley_push_dismissed_at";
const DISMISS_MS = 7 * 24 * 60 * 60 * 1000;

export const PUSH_AUTH_EVENT = "busvalley-auth";

const passengersBase = () =>
  `${String(process.env.REACT_APP_API_MODULE_DOMAIN || "").replace(/\/$/, "")}/passangers`;

const moduleBase = () =>
  String(process.env.REACT_APP_API_MODULE_DOMAIN || "").replace(/\/$/, "");

const readProfile = () => {
  try {
    return JSON.parse(localStorage.getItem("userProfileInfo") || "null");
  } catch (error) {
    return null;
  }
};

export const readPushUserId = (profile = readProfile()) =>
  profile?.user_id || profile?.id || "";

const authHeaders = (token, json = false) => {
  const headers = { Authorization: `Bearer ${token}` };
  if (json) headers["Content-Type"] = "application/json";
  return headers;
};

export const isIosBrowser = () => {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  const classic = /iPad|iPhone|iPod/.test(ua);
  const iPadOs = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  return classic || iPadOs;
};

export const isInstalledWebApp = () => {
  if (typeof window === "undefined") return false;
  const standalone = window.matchMedia?.("(display-mode: standalone)")?.matches;
  return Boolean(standalone || window.navigator.standalone === true);
};

/** iOS Safari only delivers web push for a Home Screen app on iOS 16.4+. */
export const canUseWebPush = () => {
  if (typeof window === "undefined") return false;
  if (!("Notification" in window) || !("serviceWorker" in navigator)) return false;
  if (!isFirebaseConfigured()) return false;
  if (isIosBrowser() && !isInstalledWebApp()) return false;
  return true;
};

export const isPushBannerDismissed = () => {
  const raw = Number(localStorage.getItem(DISMISS_KEY) || 0);
  if (!raw) return false;
  return Date.now() - raw < DISMISS_MS;
};

export const dismissPushBanner = () => {
  localStorage.setItem(DISMISS_KEY, String(Date.now()));
};

export const shouldShowPushBanner = () => {
  if (!canUseWebPush()) return false;
  if (!readStoredToken() || !readPushUserId()) return false;
  if (Notification.permission !== "default") return false;
  if (isPushBannerDismissed()) return false;
  return true;
};

const registerServiceWorker = async () => {
  const params = new URLSearchParams({
    apiKey: firebaseConfig.apiKey,
    authDomain: firebaseConfig.authDomain,
    projectId: firebaseConfig.projectId,
    messagingSenderId: firebaseConfig.messagingSenderId,
    appId: firebaseConfig.appId,
  });
  const registration = await navigator.serviceWorker.register(
    `/firebase-messaging-sw.js?${params.toString()}`
  );
  await navigator.serviceWorker.ready;
  return registration;
};

const postDevice = async (path, token, body) => {
  const response = await fetch(`${passengersBase()}${path}`, {
    method: "POST",
    headers: authHeaders(token, true),
    body: JSON.stringify(body),
  });
  return response;
};

/**
 * Ask for permission, then register this browser with user_devices.
 * Call only from a click handler.
 */
export const enablePushFromUserGesture = async () => {
  if (!canUseWebPush()) return { ok: false, reason: "unsupported" };
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return { ok: false, reason: permission };
  return registerCurrentDevice();
};

/** Register when permission is already granted. Does not prompt. */
export const syncPushIfPermitted = async () => {
  if (!canUseWebPush()) return { ok: false, reason: "unsupported" };
  if (Notification.permission !== "granted") return { ok: false, reason: Notification.permission };
  return registerCurrentDevice();
};

export const registerCurrentDevice = async () => {
  const token = readStoredToken();
  const userId = readPushUserId();
  if (!token || !userId) return { ok: false, reason: "signed-out" };

  const messaging = await getFirebaseMessaging();
  if (!messaging) return { ok: false, reason: "unsupported" };

  const registration = await registerServiceWorker();
  const deviceToken = await getToken(messaging, {
    vapidKey: firebaseVapidKey,
    serviceWorkerRegistration: registration,
  });
  if (!deviceToken) return { ok: false, reason: "no-token" };

  const previousToken = localStorage.getItem(FCM_TOKEN_KEY) || "";
  const previousUser = localStorage.getItem(FCM_USER_KEY) || "";
  if (previousToken !== deviceToken || previousUser !== String(userId)) {
    const response = await postDevice("/devices/register", token, {
      user_id: userId,
      device_token: deviceToken,
      device_type: "web",
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok || (body?.status && body.status !== "success")) {
      return { ok: false, reason: "register-failed" };
    }
    localStorage.setItem(FCM_TOKEN_KEY, deviceToken);
    localStorage.setItem(FCM_USER_KEY, String(userId));
  }

  return { ok: true, deviceToken };
};

export const navigateToNotificationUrl = (url, history) => {
  if (!url) return;
  try {
    const parsed = new URL(url, window.location.origin);
    if (parsed.origin === window.location.origin && history?.push) {
      history.push(`${parsed.pathname}${parsed.search}${parsed.hash}`);
      return;
    }
  } catch (error) {
    /* fall through to a full navigation */
  }
  window.location.assign(url);
};

let foregroundUnsubscribe = null;

export const listenForForegroundMessages = (history) => {
  if (foregroundUnsubscribe) return () => foregroundUnsubscribe();

  let cancelled = false;
  getFirebaseMessaging().then((messaging) => {
    if (!messaging || cancelled) return;
    foregroundUnsubscribe = onMessage(messaging, (payload) => {
      const rawTitle = String(
        payload?.notification?.title || payload?.data?.title || ""
      ).trim();
      const title = /^busvalley$/i.test(rawTitle) ? "" : rawTitle;
      const body = payload?.notification?.body || payload?.data?.body || "";
      const url = payload?.data?.url || payload?.fcmOptions?.link || "";
      const text = [title, body].filter(Boolean).join(" — ");
      if (!text) return;
      toast.info(text, {
        onClick: () => navigateToNotificationUrl(url, history),
      });
    });
  });

  return () => {
    cancelled = true;
    if (typeof foregroundUnsubscribe === "function") {
      foregroundUnsubscribe();
      foregroundUnsubscribe = null;
    }
  };
};

let logoutPromise = null;

/** Unregister this browser, drop the FCM token, then clear the passenger session. */
export const logoutUser = () => {
  if (logoutPromise) return logoutPromise;

  logoutPromise = (async () => {
    if (typeof window !== "undefined") window.__busvalleyLoggingOut = true;
    const token = readStoredToken();
    const userId = readPushUserId();
    const deviceToken = localStorage.getItem(FCM_TOKEN_KEY) || "";

    if (token && deviceToken) {
      try {
        await postDevice("/devices/unregister", token, {
          user_id: userId,
          device_token: deviceToken,
          device_type: "web",
        });
      } catch (error) {
        console.warn("Device unregister failed", error);
      }
    }

    try {
      const messaging = await getFirebaseMessaging();
      if (messaging) await deleteToken(messaging);
    } catch (error) {
      console.warn("FCM deleteToken failed", error);
    }

    localStorage.removeItem(FCM_TOKEN_KEY);
    localStorage.removeItem(FCM_USER_KEY);
    clearAuthSession();
  })().finally(() => {
    if (typeof window !== "undefined") window.__busvalleyLoggingOut = false;
    logoutPromise = null;
  });

  return logoutPromise;
};

export const notifyAuthChanged = () => {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(PUSH_AUTH_EVENT));
};

const notificationList = (body) => {
  const data = body?.data;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.notifications)) return data.notifications;
  return [];
};

export const fetchUnreadNotificationCount = async (token, userId) => {
  const response = await fetch(`${moduleBase()}/notifications/unread-count/${userId}`, {
    headers: authHeaders(token),
  });
  const body = await response.json().catch(() => ({}));
  const data = body?.data;
  if (typeof data === "number") return data;
  if (typeof data?.count === "number") return data.count;
  if (typeof data?.unread_count === "number") return data.unread_count;
  if (typeof body?.count === "number") return body.count;
  return 0;
};

export const fetchUserNotifications = async (token, userId) => {
  const response = await fetch(`${moduleBase()}/notifications/user/${userId}`, {
    headers: authHeaders(token),
  });
  const body = await response.json().catch(() => ({}));
  return notificationList(body);
};

export const fetchUserNotificationPage = async (
  token,
  userId,
  { limit = 20, offset = 0 } = {}
) => {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });
  const response = await fetch(
    `${moduleBase()}/notifications/user/${userId}?${params.toString()}`,
    { headers: authHeaders(token) }
  );
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(body?.message || "Could not load notifications");
  }
  const data = body?.data && typeof body.data === "object" ? body.data : {};
  return {
    notifications: notificationList(body),
    unreadCount: Number(data.unread_count || 0),
    totalCount: Number(data.total_count || notificationList(body).length),
  };
};

export const markNotificationRead = async (token, userId, notificationId) => {
  await fetch(
    `${moduleBase()}/notifications/mark-read/${encodeURIComponent(notificationId)}`,
    {
      method: "POST",
      headers: authHeaders(token, true),
      body: JSON.stringify({ user_id: userId }),
    }
  );
};

export const markAllNotificationsRead = async (token, userId) => {
  await fetch(`${moduleBase()}/notifications/mark-all-read`, {
    method: "POST",
    headers: authHeaders(token, true),
    body: JSON.stringify({ user_id: userId }),
  });
};

export const deleteAllNotifications = async (token, userId) => {
  const response = await fetch(`${moduleBase()}/notifications/delete-all`, {
    method: "POST",
    headers: authHeaders(token, true),
    body: JSON.stringify({ user_id: userId }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(body?.message || "Could not delete notifications");
  }
  return body;
};
