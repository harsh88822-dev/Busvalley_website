import { useCallback, useEffect, useState } from "react";
import { useHistory } from "react-router-dom";
import {
  PUSH_AUTH_EVENT,
  dismissPushBanner,
  enablePushFromUserGesture,
  listenForForegroundMessages,
  shouldShowPushBanner,
  syncPushIfPermitted,
} from "../../../services/pushNotifications";

const copy = () => {
  const lang = localStorage.getItem("lang") || "en";
  if (lang === "ar") {
    return {
      text: "فعّل الإشعارات ليصلك تأكيد الحجز وتحديثات الرحلة.",
      on: "تفعيل",
      later: "ليس الآن",
    };
  }
  return {
    text: "Turn on notifications for booking updates.",
    on: "Turn on",
    later: "Not now",
  };
};

const PushNotificationBanner = () => {
  const history = useHistory();
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const text = copy();

  const refresh = useCallback(() => {
    setVisible(shouldShowPushBanner());
    if (typeof Notification !== "undefined" && Notification.permission === "granted") {
      syncPushIfPermitted().catch(() => {});
    }
  }, []);

  useEffect(() => {
    refresh();
    const stop = listenForForegroundMessages(history);
    window.addEventListener(PUSH_AUTH_EVENT, refresh);
    return () => {
      stop();
      window.removeEventListener(PUSH_AUTH_EVENT, refresh);
    };
  }, [history, refresh]);

  if (!visible) return null;

  const turnOn = async () => {
    setBusy(true);
    try {
      await enablePushFromUserGesture();
    } catch (error) {
      console.warn("Push enable failed", error);
    } finally {
      setBusy(false);
      setVisible(shouldShowPushBanner());
    }
  };

  const later = () => {
    dismissPushBanner();
    setVisible(false);
  };

  return (
    <div
      role="region"
      aria-label={text.on}
      style={{
        position: "fixed",
        left: "50%",
        bottom: 20,
        transform: "translateX(-50%)",
        zIndex: 3500,
        width: "min(440px, calc(100% - 24px))",
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 14px",
        background: "#0f172a",
        color: "#fff",
        borderRadius: 14,
        boxShadow: "0 12px 32px rgba(15, 23, 42, 0.28)",
      }}
    >
      <p style={{ margin: 0, flex: 1, fontSize: 14, lineHeight: 1.4 }}>{text.text}</p>
      <button
        type="button"
        onClick={later}
        style={{
          border: "none",
          background: "transparent",
          color: "#cbd5e1",
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        {text.later}
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={turnOn}
        style={{
          border: "none",
          background: "#2563eb",
          color: "#fff",
          fontWeight: 700,
          borderRadius: 999,
          padding: "8px 14px",
          cursor: "pointer",
        }}
      >
        {text.on}
      </button>
    </div>
  );
};

export default PushNotificationBanner;
