
import React, {
  useCallback,
  useEffect,
  useRef,
  useState
} from "react";

import { useNavigate } from "react-router-dom";
import { useLanguage } from "./LanguageContext";
import { translations } from "./translations";
import { API_BASE } from "./apiConfig";

import "./NotificationCenter.css";

const API = `${API_BASE}/notifications`;

function getNotificationMessage(notification, t, isArabic) {
  const actorName =
    notification.actor?.name ||
    (isArabic ? "مستخدم آخر" : "Someone");

  const clothingName =
    notification.clothing?.description ||
    (isArabic ? "قطعة الملابس" : "clothing item");

  if (notification.type === "piece_liked") {
    return isArabic
      ? `${actorName} أعجب بقطعتك "${clothingName}".`
      : `${actorName} liked your "${clothingName}".`;
  }

  const messages = {
    swap_request: t.notificationSwapRequest,
    swap_accepted: t.notificationSwapAccepted,
    swap_rejected: t.notificationSwapRejected,
    destination_confirmation: t.notificationDestinationConfirmation,
    exchange_completed: t.notificationExchangeCompleted,
    new_match: isArabic
      ? "لديك توافق جديد مع {name}."
      : "You matched with {name}!"
  };

  const template =
    messages[notification.type] ||
    (isArabic ? "لديك إشعار جديد." : "You have a new notification.");

  return template.replace("{name}", actorName);
}

function getNotificationDestination(notification, isArabic) {
  if (!notification.destination) return "";

  return isArabic
    ? `الوجهة: ${notification.destination}`
    : `Destination: ${notification.destination}`;
}

function getNotificationRoute(type) {
  if (type === "swap_request") {
    return "/exchanges?tab=received";
  }

  if (type === "swap_accepted" || type === "swap_rejected") {
    return "/exchanges?tab=sent";
  }

  if (type === "destination_confirmation") {
    return "/exchanges?tab=active";
  }

  if (type === "exchange_completed") {
    return "/exchanges?tab=history";
  }

  if (type === "new_match") {
    return "/swipe?tab=matches";
  }

  return "/exchanges";
}

function NotificationCenter() {
  const { language } = useLanguage();
  const isArabic = language === "ar";
  const t = translations[language];

  const navigate = useNavigate();
  const rootRef = useRef(null);

  const token = localStorage.getItem("token");

  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");

  const loadNotifications = useCallback(async () => {
    if (!token) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    try {
      const response = await fetch(API, {
        headers: {
          Authorization: `Bearer ${token}`
        },
        cache: "no-store"
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Could not load notifications."
        );
      }

      setNotifications(
        Array.isArray(data.notifications)
          ? data.notifications
          : []
      );

      setUnreadCount(Number(data.unreadCount) || 0);
      setLoadError("");
    } catch (error) {
      console.error("Notification loading failed:", error);
      setLoadError(t.notificationLoadError);
    }
  }, [token, t.notificationLoadError]);

  useEffect(() => {
    if (!token) return undefined;

    loadNotifications();

    const intervalId = window.setInterval(
      loadNotifications,
      15000
    );

    return () => window.clearInterval(intervalId);
  }, [token, loadNotifications]);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const markAsRead = async (notification) => {
    if (notification.readAt) return;

    setNotifications((previous) =>
      previous.map((item) =>
        item._id === notification._id
          ? { ...item, readAt: new Date().toISOString() }
          : item
      )
    );

    setUnreadCount((previous) => Math.max(0, previous - 1));

    try {
      const response = await fetch(
        `${API}/${notification._id}/read`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error("Could not mark notification as read.");
      }
    } catch (error) {
      console.error(error);
      loadNotifications();
    }
  };

  const markAllAsRead = async () => {
    setNotifications((previous) =>
      previous.map((item) => ({
        ...item,
        readAt: item.readAt || new Date().toISOString()
      }))
    );

    setUnreadCount(0);

    try {
      const response = await fetch(`${API}/read-all`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error("Could not mark notifications as read.");
      }
    } catch (error) {
      console.error(error);
      loadNotifications();
    }
  };

  const openNotification = async (notification) => {
    await markAsRead(notification);
    setOpen(false);
    navigate(getNotificationRoute(notification.type));
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return "";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "";

    return new Intl.DateTimeFormat(
      isArabic ? "ar-EG" : "en-GB",
      {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit"
      }
    ).format(date);
  };

  const formatCount = (value) => {
    const displayValue = value > 99 ? "99+" : String(value);

    if (!isArabic) return displayValue;

    const arabicIndicDigits = "٠١٢٣٤٥٦٧٨٩";

    return displayValue.replace(
      /[0-9]/g,
      (digit) => arabicIndicDigits[Number(digit)]
    );
  };

  if (!token) return null;

  return (
    <div
      className="notification-center"
      ref={rootRef}
      dir={isArabic ? "rtl" : "ltr"}
    >
      <button
        type="button"
        className="notification-bell"
        aria-label={`${t.notifications}${unreadCount ? `, ${formatCount(unreadCount)} ${t.unread}` : ""}`}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => {
          setOpen((previous) => !previous);
          if (!open) {
            setLoading(true);
            loadNotifications().finally(() => setLoading(false));
          }
        }}
      >
        <svg
          viewBox="0 0 24 24"
          width="22"
          height="22"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
          <path d="M10 21h4" />
        </svg>

        {unreadCount > 0 && (
          <span className="notification-count">
            {formatCount(unreadCount)}
          </span>
        )}
      </button>

      {open && (
        <section
          className="notification-panel"
          role="dialog"
          aria-label={t.notifications}
        >
          <header className="notification-panel-header">
            <h2>{t.notifications}</h2>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="notification-mark-all"
              >
                {t.markAllRead}
              </button>
            )}
          </header>

          {loading && notifications.length === 0 ? (
            <p className="notification-empty">
              {t.loading}
            </p>
          ) : loadError && notifications.length === 0 ? (
            <p className="notification-empty" role="alert">
              {loadError}
            </p>
          ) : notifications.length === 0 ? (
            <p className="notification-empty">
              {t.noNotifications}
            </p>
          ) : (
            <div className="notification-list">
              {notifications.map((notification) => (
                <button
                  type="button"
                  key={notification._id}
                  className={`notification-item ${notification.readAt ? "is-read" : "is-unread"}`}
                  onClick={() => openNotification(notification)}
                >
                  <span className="notification-item-dot" />

                  <span className="notification-item-content">
                    <span className="notification-item-message">
                      {getNotificationMessage(
                        notification,
                        t,
                        isArabic
                      )}
                    </span>

                    {notification.destination && (
                      <span className="notification-item-destination">
                        {getNotificationDestination(
                          notification,
                          isArabic
                        )}
                      </span>
                    )}

                    <time
                      className="notification-item-time"
                      dateTime={notification.createdAt}
                    >
                      {formatDate(notification.createdAt)}
                    </time>
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default NotificationCenter;
