
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FaBell,
  FaShoppingBag,
  FaTruck,
  FaTag,
  FaUser,
  FaCheck,
  FaCheckDouble,
  FaCheckCircle,
  FaTrash,
  FaTimes,
  FaArrowRight,
  FaInbox,
  FaExclamationCircle
} from "react-icons/fa";

import "./Notifications.css";

export const NOTIFICATION_KEY = "freshcart_notifications";

export const getNotifications = () => {
  try {
    const data = JSON.parse(
      localStorage.getItem(NOTIFICATION_KEY) || "[]"
    );

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

export const saveNotifications = (notifications) => {
  localStorage.setItem(
    NOTIFICATION_KEY,
    JSON.stringify(notifications)
  );

  window.dispatchEvent(new Event("notificationsUpdated"));
};

// Reusable notification creator
export const addNotification = ({
  title,
  message,
  type = "account",
  link = "/",
}) => {
  const notifications = getNotifications();

  const newNotification = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title,
    message,
    type,
    link,
    isRead: false,
    createdAt: new Date().toISOString()
  };

  saveNotifications([newNotification, ...notifications]);

  return newNotification;
};

const getNotificationIcon = (type) => {
  switch (type) {
    case "order":
      return <FaShoppingBag />;

    case "delivery":
      return <FaTruck />;

    case "offer":
      return <FaTag />;

    default:
      return <FaUser />;
  }
};

const getTimeAgo = (date) => {
  const timestamp = new Date(date).getTime();

  if (Number.isNaN(timestamp)) return "Recently";

  const difference = Math.max(0, Date.now() - timestamp);
  const minutes = Math.floor(difference / 60000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours} hours ago`;

  const days = Math.floor(hours / 24);

  if (days < 7) return `${days} days ago`;

  return new Date(date).toLocaleDateString();
};

// Navbar Notification Popup
export function NotificationPopup() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const navigate = useNavigate();

  const loadNotifications = () => {
    setNotifications(getNotifications());
  };

  useEffect(() => {
    loadNotifications();

    const handleUpdate = () => loadNotifications();

    window.addEventListener("notificationsUpdated", handleUpdate);
    window.addEventListener("storage", handleUpdate);

    return () => {
      window.removeEventListener("notificationsUpdated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  const unreadCount = notifications.filter(
    (item) => !item.isRead
  ).length;

  const markAsRead = (id) => {
    const updated = notifications.map((item) =>
      item.id === id ? { ...item, isRead: true } : item
    );

    saveNotifications(updated);
  };

  const handleNotificationClick = (notification) => {
    markAsRead(notification.id);
    setOpen(false);
    navigate(notification.link || "/notifications");
  };

  const markAllAsRead = () => {
    saveNotifications(
      notifications.map((item) => ({
        ...item,
        isRead: true
      }))
    );
  };

  return (
    <div className="notification-popup-wrapper">

      <button
        type="button"
        className="notification-bell-btn"
        onClick={() => setOpen(!open)}
        title="Notifications"
        aria-label="Open notifications"
        aria-expanded={open}
      >
        <FaBell />

        {unreadCount > 0 && (
          <span className="notification-count">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <button
            className="notification-popup-backdrop"
            onClick={() => setOpen(false)}
            aria-label="Close notification popup"
          />

          <div className="notification-popup">

            <div className="notification-popup-header">
              <div>
                <h5>Notifications</h5>
                <span>
                  {unreadCount} unread messages
                </span>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="notification-close-btn"
                aria-label="Close"
              >
                <FaTimes />
              </button>
            </div>

            {unreadCount > 0 && (
              <div className="notification-popup-actions">
                <button onClick={markAllAsRead}>
                  <FaCheckDouble /> Mark all as read
                </button>
              </div>
            )}

            <div className="notification-popup-list">

              {notifications.length === 0 ? (
                <div className="notification-popup-empty">
                  <FaInbox />
                  <h6>No notifications yet</h6>
                  <p>We'll show your updates here.</p>
                </div>
              ) : (
                notifications.slice(0, 5).map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    className={`notification-popup-item ${!item.isRead ? "unread" : ""}`}
                    onClick={() => handleNotificationClick(item)}
                  >
                    <div className={`notification-type-icon ${item.type}`}>
                      {getNotificationIcon(item.type)}
                    </div>

                    <div className="notification-popup-text">
                      <strong>{item.title}</strong>
                      <p>{item.message}</p>
                      <span>{getTimeAgo(item.createdAt)}</span>
                    </div>

                    {!item.isRead && (
                      <span className="notification-unread-dot" />
                    )}
                  </button>
                ))
              )}

            </div>

            <Link
              to="/notifications"
              className="notification-popup-footer"
              onClick={() => setOpen(false)}
            >
              View All Notifications <FaArrowRight />
            </Link>

          </div>
        </>
      )}
    </div>
  );
}

// Full Notifications Page
function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  const loadNotifications = () => {
    setNotifications(getNotifications());
  };

  useEffect(() => {
    loadNotifications();

    const handleUpdate = () => loadNotifications();

    window.addEventListener("notificationsUpdated", handleUpdate);
    window.addEventListener("storage", handleUpdate);

    return () => {
      window.removeEventListener("notificationsUpdated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  const unreadCount = notifications.filter(
    (item) => !item.isRead
  ).length;

  const filters = [
    { id: "all", label: "All" },
    { id: "unread", label: "Unread" },
    { id: "order", label: "Orders" },
    { id: "delivery", label: "Delivery" },
    { id: "offer", label: "Offers" },
    { id: "account", label: "Account" }
  ];

  const filteredNotifications = notifications.filter((item) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "unread") return !item.isRead;

    return item.type === activeFilter;
  });

  const markAsRead = (id) => {
    saveNotifications(
      notifications.map((item) =>
        item.id === id ? { ...item, isRead: true } : item
      )
    );

    setMessage("Notification marked as read.");
  };

  const markAllAsRead = () => {
    saveNotifications(
      notifications.map((item) => ({
        ...item,
        isRead: true
      }))
    );

    setMessage("All notifications marked as read.");
  };

  const deleteNotification = (id) => {
    saveNotifications(
      notifications.filter((item) => item.id !== id)
    );

    setMessage("Notification deleted.");
  };

  const clearAll = () => {
    if (!notifications.length) return;

    if (window.confirm("Delete all notifications?")) {
      saveNotifications([]);
      setMessage("All notifications cleared.");
    }
  };

  const openNotification = (item) => {
    if (!item.isRead) {
      saveNotifications(
        notifications.map((notification) =>
          notification.id === item.id
            ? { ...notification, isRead: true }
            : notification
        )
      );
    }

    navigate(item.link || "/");
  };

  return (
    <div className="notifications-page">

      {/* Hero */}
      <section className="notifications-hero">
        <div className="container">
          <div className="notifications-hero-content">
            <div>
              <span className="notifications-hero-tag">
                <FaBell /> FreshCart Updates
              </span>

              <h1>My Notifications</h1>

              <p>
                Stay updated with your orders, delivery information
                and FreshCart announcements.
              </p>

              <div className="notifications-breadcrumb">
                <Link to="/">Home</Link>
                <span>/</span>
                <strong>Notifications</strong>
              </div>
            </div>

            <div className="notifications-hero-icon">
              <FaBell />
              {unreadCount > 0 && (
                <span>{unreadCount}</span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main */}
      <section className="notifications-main">
        <div className="container">

          {/* Summary */}
          <div className="notifications-summary">
            <div className="notifications-summary-icon">
              <FaBell />
            </div>

            <div>
              <span>Total Notifications</span>
              <h3>{notifications.length}</h3>
            </div>

            <div className="notifications-summary-divider" />

            <div>
              <span>Unread Notifications</span>
              <h3>{unreadCount}</h3>
            </div>

            <button
              className="notifications-mark-all"
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
            >
              <FaCheckDouble /> Mark All Read
            </button>
          </div>

          {/* Message */}
          {message && (
            <div className="notifications-feedback">
              <FaCheckCircle />
              {message}
              <button onClick={() => setMessage("")}>×</button>
            </div>
          )}

          {/* Heading */}
          <div className="notifications-heading">
            <div>
              <span>YOUR ACTIVITY</span>
              <h2>Recent Notifications</h2>
            </div>

            <button
              className="notifications-clear-btn"
              onClick={clearAll}
              disabled={notifications.length === 0}
            >
              <FaTrash /> Clear All
            </button>
          </div>

          {/* Filters */}
          <div className="notifications-filters">
            {filters.map((filter) => (
              <button
                key={filter.id}
                className={activeFilter === filter.id ? "active" : ""}
                onClick={() => setActiveFilter(filter.id)}
              >
                {filter.label}

                {filter.id === "unread" && unreadCount > 0 && (
                  <span>{unreadCount}</span>
                )}
              </button>
            ))}
          </div>

          {/* Notification List */}
          <div className="notifications-list">

            {filteredNotifications.length === 0 ? (
              <div className="notifications-empty">
                <div className="notifications-empty-icon">
                  <FaInbox />
                </div>

                <h3>
                  {notifications.length === 0
                    ? "You're All Caught Up!"
                    : "No Notifications Found"}
                </h3>

                <p>
                  {notifications.length === 0
                    ? "When you have new order updates or announcements, they will appear here."
                    : "There are no notifications in this category."}
                </p>

                <Link to="/products">
                  Explore Products <FaArrowRight />
                </Link>
              </div>
            ) : (
              filteredNotifications.map((item) => (
                <div
                  key={item.id}
                  className={`notification-card ${!item.isRead ? "unread" : ""}`}
                >
                  <button
                    type="button"
                    className={`notification-type-icon ${item.type}`}
                    onClick={() => openNotification(item)}
                    aria-label="Open notification"
                  >
                    {getNotificationIcon(item.type)}
                  </button>

                  <button
                    type="button"
                    className="notification-card-content"
                    onClick={() => openNotification(item)}
                  >
                    <div className="notification-card-title">
                      <h4>{item.title}</h4>

                      {!item.isRead && (
                        <span className="notification-new-label">
                          New
                        </span>
                      )}
                    </div>

                    <p>{item.message}</p>

                    <span className="notification-date">
                      <FaBell /> {getTimeAgo(item.createdAt)}
                    </span>
                  </button>

                  <div className="notification-card-actions">

                    {!item.isRead && (
                      <button
                        title="Mark as read"
                        onClick={() => markAsRead(item.id)}
                      >
                        <FaCheck />
                      </button>
                    )}

                    <button
                      title="Delete notification"
                      onClick={() => deleteNotification(item.id)}
                    >
                      <FaTrash />
                    </button>

                  </div>
                </div>
              ))
            )}

          </div>

          {/* Footer */}
          <div className="notifications-footer-note">
            <FaExclamationCircle />
            You can manage your notification history from this page.
          </div>

        </div>
      </section>
    </div>
  );
}

export default Notifications;
