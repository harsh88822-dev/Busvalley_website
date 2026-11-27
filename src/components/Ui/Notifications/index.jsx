import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import ReactPaginate from "react-paginate";
import dayjs from "dayjs";
import languageData from "../../../lib/lang.config.json";
import { getLangLabel } from "../../../helpers/langLabel";
import { useRTLContext } from "../../RTLProvider";
import { readPushUserId } from "../../../services/pushNotifications";
import {
  deleteAllNotifications,
  fetchUserNotificationPage,
  markAllNotificationsRead,
  markNotificationRead,
} from "../../../services/pushNotifications";
import {
  Actions,
  DeleteAll,
  Empty,
  Header,
  Item,
  ItemBody,
  ItemTime,
  ItemTitle,
  List,
  MarkAll,
  Pager,
  Panel,
  Title,
} from "./Notifications.styles";

const PAGE_SIZE = 5;

const isUnread = (item) => {
  const value = item?.is_read ?? item?.read;
  return value === 0 || value === "0" || value === false;
};

const isBrandOnly = (line) => {
  if (!/busvalley/i.test(line)) return false;
  const withoutBrand = line
    .replace(/busvalley/gi, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
  const words = withoutBrand.split(/\s+/).filter(Boolean);
  return words.length <= 5;
};

const cleanLine = (line) =>
  line
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/\s*BusValley\s*/gi, " ")
    .replace(/\s+(على|مع|إلى|with|on)\s*(?=[.!?،]|$)/gi, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([.!?،])/g, "$1")
    .trim();

const isArabicText = (text) => /[\u0600-\u06FF]/.test(text);

const arabicFirstTitle = (title) => {
  const parts = title.split(/\s+[—–-]\s+/).map((part) => part.trim()).filter(Boolean);
  if (parts.length < 2) return title;
  const arabic = parts.filter(isArabicText);
  const english = parts.filter((part) => !isArabicText(part));
  if (!arabic.length || !english.length) return title;
  return `${arabic.join(" ")} — ${english.join(" ")}`;
};

const notificationCopy = (item) => {
  const rawTitle = String(item?.subject || item?.title || "").trim();
  const title = /^busvalley$/i.test(rawTitle) ? "" : arabicFirstTitle(rawTitle);
  const lines = String(item?.message || item?.body || "")
    .replace(/\u2028|\u2029/g, "\n")
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[\u200B-\u200D\uFEFF]/g, "").trim())
    .filter((line) => line && !isBrandOnly(line) && !/رحلتك تبدأ من هنا/.test(line))
    .map(cleanLine)
    .filter(Boolean);
  const arabic = lines.filter(isArabicText).join(" ");
  const english = lines.filter((line) => !isArabicText(line)).join(" ");
  return {
    title,
    arabic,
    english,
    body: [arabic, english].filter(Boolean).join(" "),
  };
};

export { notificationCopy };

const itemTime = (item) => {
  const raw = item?.sent_at || item?.notification_date || item?.created_at;
  if (!raw) return "";
  const parsed = dayjs(raw);
  return parsed.isValid() ? parsed.format("DD/MM/YYYY HH:mm") : String(raw);
};

const NotificationsPanel = ({ token, userProfileInfo }) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const { isRTL } = useRTLContext();
  const lang = webSettingData?.language || "en";
  const userId = readPushUserId(userProfileInfo);
  const [items, setItems] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const label = (key, fallback) => getLangLabel(languageData?.[key], lang, fallback);
  const pageCount = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const load = useCallback(async () => {
    if (!token || !userId) {
      setLoading(false);
      return;
    }
    setError("");
    setLoading(true);
    try {
      const result = await fetchUserNotificationPage(token, userId, {
        limit: PAGE_SIZE,
        offset: page * PAGE_SIZE,
      });
      const pages = Math.max(1, Math.ceil(result.totalCount / PAGE_SIZE));
      if (page > 0 && page >= pages) {
        setPage(pages - 1);
        return;
      }
      setUnreadCount(result.unreadCount);
      setItems(result.notifications);
      setTotalCount(result.totalCount);
    } catch (loadError) {
      setError(loadError?.message || "Could not load notifications");
    } finally {
      setLoading(false);
    }
  }, [token, userId, page]);

  useEffect(() => {
    load();
  }, [load]);

  const openItem = async (item) => {
    if (!isUnread(item)) return;
    const id = item?.notification_id || item?.id;
    if (!id) return;
    try {
      await markNotificationRead(token, userId, id);
    } catch (markError) {
      return;
    }
    setItems((current) =>
      current.map((row) =>
        (row?.notification_id || row?.id) === id ? { ...row, is_read: 1 } : row
      )
    );
    setUnreadCount((count) => Math.max(0, count - 1));
  };

  const markAll = async () => {
    if (!unreadCount) return;
    try {
      await markAllNotificationsRead(token, userId);
    } catch (markError) {
      return;
    }
    setItems((current) => current.map((row) => ({ ...row, is_read: 1 })));
    setUnreadCount(0);
  };

  const removeAll = async () => {
    if (!totalCount || loading) return;
    const confirmed = window.confirm(
      label("notifications_page_delete_confirm", "Delete all notifications?")
    );
    if (!confirmed) return;
    setError("");
    try {
      await deleteAllNotifications(token, userId);
    } catch (deleteError) {
      setError(deleteError?.message || "Could not delete notifications");
      return;
    }
    setItems([]);
    setTotalCount(0);
    setUnreadCount(0);
    setPage(0);
  };

  return (
    <Panel $rtl={isRTL}>
      <Header>
        <Title>{label("tickets_page_navigation_notifications_btn", "Notifications")}</Title>
        <Actions>
          <MarkAll
            type="button"
            $color={webSettingData?.buttoncolor}
            disabled={!unreadCount || loading}
            onClick={markAll}
          >
            {label("notifications_page_mark_all", "Mark all read")}
          </MarkAll>
          <DeleteAll type="button" disabled={!totalCount || loading} onClick={removeAll}>
            {label("notifications_page_delete_all", "Delete all")}
          </DeleteAll>
        </Actions>
      </Header>

      {error ? <Empty>{error}</Empty> : null}
      {loading && items.length === 0 ? null : items.length === 0 && !error ? (
        <Empty>{label("notifications_page_empty", "No notifications yet")}</Empty>
      ) : items.length > 0 ? (
        <List>
          {items.map((item, index) => {
            const { title, arabic, english } = notificationCopy(item);
            return (
              <Item
                key={item?.id || item?.notification_id || index}
                $unread={isUnread(item)}
                onClick={() => openItem(item)}
              >
                {title ? <ItemTitle dir="auto">{title}</ItemTitle> : null}
                {arabic ? <ItemBody dir="auto">{arabic}</ItemBody> : null}
                {english ? <ItemBody dir="ltr">{english}</ItemBody> : null}
                <ItemTime>{itemTime(item)}</ItemTime>
              </Item>
            );
          })}
        </List>
      ) : null}

      {!loading && pageCount > 1 ? (
        <Pager $color={webSettingData?.buttoncolor}>
          <ReactPaginate
            previousLabel={label("pagination_previous", "Previous")}
            nextLabel={label("pagination_next", "Next")}
            pageCount={pageCount}
            forcePage={page}
            onPageChange={({ selected }) => setPage(selected)}
            pageRangeDisplayed={2}
            marginPagesDisplayed={1}
            containerClassName="paginationBttn"
            previousLinkClassName="previousBttn"
            nextLinkClassName="nextBttn"
            disabledClassName="paginationDisabled"
            activeClassName="active"
          />
        </Pager>
      ) : null}
    </Panel>
  );
};

export default NotificationsPanel;
