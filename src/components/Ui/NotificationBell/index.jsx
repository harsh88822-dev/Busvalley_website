import { useCallback, useEffect, useState } from "react";
import { useHistory } from "react-router-dom";
import { useSelector } from "react-redux";
import { FaBell } from "react-icons/fa";
import { readStoredToken } from "../../../helpers/authSession";
import languageData from "../../../lib/lang.config.json";
import { notificationCopy } from "../Notifications";
import {
  fetchUnreadNotificationCount,
  fetchUserNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  navigateToNotificationUrl,
  readPushUserId,
} from "../../../services/pushNotifications";

const NotificationBell = ({ userProfileInfo }) => {
  const history = useHistory();
  const { webSettingData } = useSelector((state) => state.busLists);
  const lang = webSettingData?.language || localStorage.getItem("lang") || "en";
  const label = (key, fallback) => languageData?.[key]?.[lang] || fallback;
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);
  const [items, setItems] = useState([]);

  const userId = readPushUserId(userProfileInfo);

  const loadCount = useCallback(async () => {
    const token = readStoredToken();
    if (!token || !userId) return;
    try {
      const next = await fetchUnreadNotificationCount(token, userId);
      setCount(Number(next) || 0);
    } catch (error) {
      setCount(0);
    }
  }, [userId]);

  const loadList = useCallback(async () => {
    const token = readStoredToken();
    if (!token || !userId) return;
    try {
      const next = await fetchUserNotifications(token, userId);
      setItems(next);
    } catch (error) {
      setItems([]);
    }
  }, [userId]);

  useEffect(() => {
    loadCount();
    const timer = window.setInterval(loadCount, 60000);
    return () => window.clearInterval(timer);
  }, [loadCount]);

  const toggle = async () => {
    const next = !open;
    setOpen(next);
    if (next) await loadList();
  };

  const openItem = async (item) => {
    const token = readStoredToken();
    // mark-read/{id} expects notifications.id, not the user_notifications row id.
    const id = item?.notification_id || item?.id;
    if (token && id) {
      try {
        await markNotificationRead(token, userId, id);
      } catch (error) {
        /* the list still closes */
      }
    }
    setOpen(false);
    await loadCount();
    const url = item?.url || item?.data?.url || item?.link;
    if (url) navigateToNotificationUrl(url, history);
  };

  const markAll = async () => {
    const token = readStoredToken();
    if (!token) return;
    try {
      await markAllNotificationsRead(token, userId);
    } catch (error) {
      return;
    }
    setCount(0);
    setItems((current) => current.map((item) => ({ ...item, read: 1, is_read: 1 })));
  };

  return (
    <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
      <button
        type="button"
        aria-label={label("tickets_page_navigation_notifications_btn", "Notifications")}
        onClick={toggle}
        style={{
          position: "relative",
          width: 40,
          height: 40,
          borderRadius: "50%",
          border: "none",
          background: "#fff",
          color: "#0f172a",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
        }}
      >
        <FaBell size={16} />
        {count > 0 ? (
          <span
            style={{
              position: "absolute",
              top: 2,
              right: 2,
              minWidth: 16,
              height: 16,
              borderRadius: 999,
              background: "#ef4444",
              color: "#fff",
              fontSize: 10,
              fontWeight: 700,
              lineHeight: "16px",
              padding: "0 4px",
            }}
          >
            {count > 9 ? "9+" : count}
          </span>
        ) : null}
      </button>
      {open ? (
        <div
          style={{
            position: "absolute",
            top: 48,
            right: document.documentElement.dir === "rtl" ? "auto" : 0,
            left: document.documentElement.dir === "rtl" ? 0 : "auto",
            width: "min(420px, calc(100vw - 24px))",
            maxHeight: "70vh",
            overflow: "auto",
            background: "#fff",
            color: "#0f172a",
            borderRadius: 12,
            boxShadow: "0 16px 40px rgba(15,23,42,0.18)",
            zIndex: 4000,
            textAlign: "left",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 12px", borderBottom: "1px solid #e2e8f0" }}>
            <strong style={{ fontSize: 14 }}>
              {label("tickets_page_navigation_notifications_btn", "Notifications")}
            </strong>
            <button type="button" onClick={markAll} style={{ border: "none", background: "transparent", color: "#2563eb", fontWeight: 600, cursor: "pointer" }}>
              {label("notifications_page_mark_all", "Mark all read")}
            </button>
          </div>
          {items.length === 0 ? (
            <p style={{ margin: 0, padding: 16, color: "#64748b", fontSize: 13 }}>
              {label("notifications_bell_empty", "No notifications")}
            </p>
          ) : (
            items.map((item, index) => {
              const { title: heading, arabic, english } = notificationCopy(item);
              const unread =
                Number(item?.is_read ?? item?.read ?? 1) === 0 || item?.read === false;
              return (
                <button
                  key={item?.id || item?.notification_id || index}
                  type="button"
                  onClick={() => openItem(item)}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    border: "none",
                    borderBottom: "1px solid #f1f5f9",
                    background: unread ? "#eff6ff" : "#fff",
                    padding: "10px 12px",
                    cursor: "pointer",
                  }}
                >
                  {heading ? (
                    <div dir="auto" style={{ fontWeight: 700, fontSize: 13, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{heading}</div>
                  ) : null}
                  {arabic ? (
                    <div dir="auto" style={{ fontSize: 12, color: "#475569", marginTop: heading ? 2 : 0, whiteSpace: "normal", overflowWrap: "break-word" }}>
                      {arabic}
                    </div>
                  ) : null}
                  {english ? (
                    <div dir="ltr" style={{ fontSize: 12, color: "#475569", marginTop: 4, whiteSpace: "normal", overflowWrap: "break-word" }}>
                      {english}
                    </div>
                  ) : null}
                </button>
              );
            })
          )}
        </div>
      ) : null}
    </div>
  );
};

export default NotificationBell;
