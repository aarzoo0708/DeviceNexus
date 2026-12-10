import { useAppData } from "../../contexts/DataContext";
import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router";
import { FiMenu, FiSearch, FiBell, FiChevronDown, FiX } from "react-icons/fi";
import { useAuth } from "../../contexts/AuthContext";
import { get, patch, del } from "../../services/api";
import { useJsonCollection } from "../../hooks/useJsonCollection";
import LoginModal from "../common/LoginModal/LoginModal";
import NotificationDropdown from "./NotificationDropdown";
import ProfileDropdown from "./ProfileDropdown";
import styles from "./Navbar.module.css";

const pageTitles = {
  "/": "Dashboard",
  "/customers": "Customers",
  "/customers/add": "Add Customer",
  "/devices": "Devices",
  "/service-requests": "Service Requests",
  "/warranty": "Warranty",
  "/interactions": "Interactions",
  "/follow-ups": "Follow-ups",
  "/settings": "Settings",
  "/profile": "Profile",
};

const FALLBACK_NOTIFICATION_PATHS = {
  "notif-1": "/service-requests?request=REQ-1023",
  "notif-5": "/service-requests?request=REQ-1024",
  "notif-3": "/warranty?policy=WAR-501",
  "notif-2": "/devices?device=DEV-1006",
};

function Navbar({ onToggleSidebar }) {
  const data = useAppData();
  const location = useLocation();
  const navigate = useNavigate();

  const { user, logout } = useAuth();

  // Read shared application data for global omnisearch
  const customers = data.customers;
  const devices = data.devices;
  const serviceRequests = data.serviceRequests;
  const warranties = data.warranties;
  const interactions = data.interactions;
  const followUps = data.followUps;

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const {
    items: notifications,
    setItems: setNotifications,
    isLoading: isNotificationsLoading,
    errorMsg: notificationsError,
    setErrorMsg: setNotificationsError,
    retry: retryNotifications,
  } = useJsonCollection("/notifications", "notifications");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const dropdownRef = useRef(null);
  const notificationRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setIsNotificationOpen(false);
      }
    }

    if (isProfileOpen || isNotificationOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isProfileOpen, isNotificationOpen]);

  const currentPage =
    pageTitles[location.pathname] ||
    (location.pathname.startsWith("/customers/")
      ? "Customer Details"
      : "Dashboard");

  const unreadCount = notifications.filter((n) => n.unread).length;

  const handleToggleNotifications = () => {
    setIsNotificationOpen((prev) => !prev);
    setIsProfileOpen(false);
  };

  const handleToggleProfile = () => {
    setIsProfileOpen((prev) => !prev);
    setIsNotificationOpen(false);
  };

  const handleMarkAllAsRead = async () => {
    const unreadItems = notifications.filter((n) => n.unread);
    if (unreadItems.length === 0) return;

    try {
      const updatedItems = await Promise.all(
        unreadItems.map((n) =>
          patch(`/notifications/${encodeURIComponent(n.id)}`, { unread: false })
        )
      );
      const updatedById = new Map(updatedItems.map((item) => [item.id, item]));
      setNotifications((prev) =>
        prev.map((n) => updatedById.get(n.id) || n)
      );
      setNotificationsError("");
    } catch (err) {
      setNotificationsError(
        err.message || "Failed to mark all notifications as read."
      );
      try {
        const latest = await get("/notifications");
        if (Array.isArray(latest)) setNotifications(latest);
      } catch {
        // Keep current state and error message visible for retry
      }
    }
  };

  const handleClearAll = async () => {
    if (notifications.length === 0) return;

    try {
      await Promise.all(
        notifications.map((n) =>
          del(`/notifications/${encodeURIComponent(n.id)}`)
        )
      );
      setNotifications([]);
      setNotificationsError("");
    } catch (err) {
      setNotificationsError(err.message || "Failed to clear notifications.");
      try {
        const latest = await get("/notifications");
        if (Array.isArray(latest)) setNotifications(latest);
      } catch {
        // Keep current state and error message visible for retry
      }
    }
  };

  const handleDismissNotification = async (id, e) => {
    e.stopPropagation();
    try {
      await del(`/notifications/${encodeURIComponent(id)}`);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      setNotificationsError("");
    } catch (err) {
      setNotificationsError(err.message || "Failed to dismiss notification.");
    }
  };

  const handleNotificationClick = async (id) => {
    const target = notifications.find((n) => n.id === id);
    if (!target) return;

    const destinationPath = target.path || FALLBACK_NOTIFICATION_PATHS[id];

    if (target.unread) {
      try {
        const updated = await patch(
          `/notifications/${encodeURIComponent(id)}`,
          { unread: false }
        );
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, ...updated, unread: false } : n))
        );
        setNotificationsError("");
      } catch (err) {
        setNotificationsError(err.message || "Failed to update notification.");
        return;
      }
    }

    if (destinationPath) {
      setIsNotificationOpen(false);
      navigate(destinationPath);
    }
  };

  const handleSignOut = () => {
    logout();
    setIsProfileOpen(false);
    navigate("/login", { replace: true });
  };

  const handleOpenLogin = () => {
    setIsLoginModalOpen(true);
    setIsProfileOpen(false);
  };

  const query = searchQuery.trim().toLowerCase();

  // Search across business entities
  const searchResults = query
    ? [
        ...customers
          .filter((c) =>
            [c.id, c.name, c.email, c.phone].join(" ").toLowerCase().includes(query)
          )
          .map((c) => ({
            id: c.id,
            type: "Customer",
            title: c.name,
            detail: `${c.id} · ${c.email}`,
            path: `/customers/${c.id}`,
          })),

        ...devices
          .filter((d) =>
            [d.id, d.name, d.model, d.serialNumber].join(" ").toLowerCase().includes(query)
          )
          .map((d) => ({
            id: d.id,
            type: "Device",
            title: d.name,
            detail: `${d.id} · ${d.model}`,
            path: "/devices",
          })),

        ...serviceRequests
          .filter((r) =>
            [r.id, r.issue, r.status, r.customerName || ""]
              .join(" ")
              .toLowerCase()
              .includes(query)
          )
          .map((r) => ({
            id: r.id,
            type: "Service Request",
            title: r.id,
            detail: `${r.issue} (${r.status})`,
            path: "/service-requests",
          })),

        ...warranties
          .filter((w) =>
            [w.id, w.warrantyType, w.provider, w.serialNumber]
              .join(" ")
              .toLowerCase()
              .includes(query)
          )
          .map((w) => ({
            id: w.id,
            type: "Warranty",
            title: w.id,
            detail: `${w.warrantyType} · ${w.provider}`,
            path: "/warranty",
          })),

        ...interactions
          .filter((i) =>
            [i.id, i.subject, i.notes, i.staff].join(" ").toLowerCase().includes(query)
          )
          .map((i) => ({
            id: i.id,
            type: "Interaction",
            title: i.subject,
            detail: `${i.channel} · ${i.staff}`,
            path: "/interactions",
          })),

        ...followUps
          .filter((f) =>
            [f.id, f.subject, f.notes, f.assignedStaff]
              .join(" ")
              .toLowerCase()
              .includes(query)
          )
          .map((f) => ({
            id: f.id,
            type: "Follow-up",
            title: f.subject,
            detail: `Due: ${f.dueDate} (${f.status})`,
            path: "/follow-ups",
          })),
      ].slice(0, 8)
    : [];

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : "A";

  return (
    <header className={styles.navbar}>
      {/* LEFT: Mobile toggle & title */}
      <div className={styles.navbarLeft}>
        <button
          className={styles.menuButton}
          type="button"
          aria-label="Toggle sidebar"
          onClick={onToggleSidebar}
        >
          <FiMenu size={20} />
        </button>

        <div className={styles.pageTitle}>
          <span className={styles.breadcrumb}>Workspace</span>
          <h2>{currentPage}</h2>
        </div>
      </div>

      {/* CENTER: Omnisearch */}
      <div className={styles.navbarSearch}>
        <div className={styles.navbarSearchInput}>
          <span aria-hidden="true">
            <FiSearch />
          </span>
          <input
            type="text"
            value={searchQuery}
            placeholder="Search customers, devices, requests..."
            aria-label="Search all records"
            onFocus={() => setIsSearchOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setIsSearchOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setSearchQuery("");
                setIsSearchOpen(false);
              }
            }}
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setSearchQuery("");
                setIsSearchOpen(false);
              }}
            >
              <FiX />
            </button>
          )}
        </div>

        {isSearchOpen && searchQuery.trim() && (
          <div className={styles.navbarSearchResults}>
            {searchResults.length > 0 ? (
              searchResults.map((result) => (
                <button
                  type="button"
                  className={styles.navbarSearchResult}
                  key={`${result.type}-${result.id}`}
                  onClick={() => {
                    navigate(result.path);
                    setSearchQuery("");
                    setIsSearchOpen(false);
                  }}
                >
                  <span className={styles.navbarSearchResultType}>{result.type}</span>
                  <strong>{result.title}</strong>
                  <small>{result.detail}</small>
                </button>
              ))
            ) : (
              <p className={styles.navbarSearchEmpty}>No matching records found.</p>
            )}
          </div>
        )}
      </div>

      {/* RIGHT: Notifications & User profile */}
      <div className={styles.navbarRight}>
        {/* Notification Icon */}
        <div className={styles.notificationMenuContainer} ref={notificationRef}>
          <button
            className={`${styles.iconButton} ${
              isNotificationOpen ? styles.active : ""
            }`}
            type="button"
            aria-label="Notifications"
            onClick={handleToggleNotifications}
          >
            <FiBell size={18} />
            {unreadCount > 0 && <span className={styles.notificationDot} />}
          </button>

          {isNotificationOpen && (
            <NotificationDropdown
              notifications={notifications}
              unreadCount={unreadCount}
              isLoading={isNotificationsLoading}
              errorMsg={notificationsError}
              onRetry={retryNotifications}
              onMarkAllAsRead={handleMarkAllAsRead}
              onClearAll={handleClearAll}
              onNotificationClick={handleNotificationClick}
              onDismissNotification={handleDismissNotification}
            />
          )}
        </div>

        {/* Profile Dropdown */}
        <div className={styles.profileMenuContainer} ref={dropdownRef}>
          <button
            className={styles.userProfile}
            type="button"
            onClick={handleToggleProfile}
          >
            <div className={styles.userAvatar}>{userInitial}</div>
            <div className={styles.userInfo}>
              <span className={styles.userName}>{user?.name || "Admin"}</span>
              <span className={styles.userRole}>
                {user?.role || "Service Manager"}
              </span>
            </div>
            <span className={styles.userArrow}>
              <FiChevronDown size={14} />
            </span>
          </button>

          {isProfileOpen && (
            <ProfileDropdown
              user={user}
              onClose={() => setIsProfileOpen(false)}
              onOpenLogin={handleOpenLogin}
              onSignOut={handleSignOut}
            />
          )}
        </div>
      </div>

      {/* Demo User Switch Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
      />
    </header>
  );
}

export default Navbar;
