import { FiUsers, FiCpu, FiAlertTriangle, FiTool, FiBell, FiX, FiAlertCircle } from "react-icons/fi";
import styles from "./Navbar.module.css";

function NotificationDropdown({
  notifications,
  unreadCount,
  isLoading = false,
  errorMsg = "",
  onRetry,
  onMarkAllAsRead,
  onClearAll,
  onNotificationClick,
  onDismissNotification,
}) {
  return (
    <div className={styles.notificationDropdown}>
      <div className={styles.notificationHeader}>
        <div className={styles.notificationTitleArea}>
          <h3>Notifications</h3>
          {unreadCount > 0 && (
            <span className={styles.unreadCountPill}>{unreadCount} new</span>
          )}
        </div>

        <div className={styles.notificationHeaderActions}>
          {unreadCount > 0 && (
            <button
              type="button"
              className={styles.notifActionBtn}
              onClick={onMarkAllAsRead}
            >
              Mark read
            </button>
          )}
          {notifications.length > 0 && (
            <button
              type="button"
              className={`${styles.notifActionBtn} ${styles.danger}`}
              onClick={onClearAll}
            >
              Clear all
            </button>
          )}
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mx-3 mt-3 p-3 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 rounded-xl text-xs font-medium flex items-center justify-between gap-2"
        >
          <span className="flex items-center gap-1.5 min-w-0">
            <FiAlertCircle size={14} className="shrink-0" />
            <span className="break-words">{errorMsg}</span>
          </span>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="px-2 py-1 rounded-lg border border-rose-300 dark:border-rose-700 bg-white dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-200 font-semibold transition-colors cursor-pointer shrink-0"
            >
              Retry
            </button>
          )}
        </div>
      )}

      <div className={styles.notificationList}>
        {isLoading && notifications.length === 0 ? (
          <div className={styles.notificationEmptyState}>
            <p className={styles.emptyDesc}>Loading notifications...</p>
          </div>
        ) : notifications.length > 0 ? (
          notifications.map((item) => (
            <div
              key={item.id}
              className={`${styles.notificationItem} ${
                item.unread ? styles.unread : ""
              }`}
            >
              <button
                type="button"
                className={styles.notificationContent}
                aria-label={`Open notification: ${item.title}`}
                onClick={() => onNotificationClick(item.id)}
              >
                <div className={styles.notificationIconBadge} aria-hidden="true">
                  {item.type === "customer" && <FiUsers />}
                  {item.type === "device" && <FiCpu />}
                  {item.type === "warranty" && <FiAlertTriangle />}
                  {item.type === "request" && <FiTool />}
                </div>

                <div className={styles.notificationBody}>
                  <div className={styles.notificationItemHeader}>
                    <span className={styles.notificationItemTitle}>{item.title}</span>
                    <span className={styles.notificationItemTime}>{item.time}</span>
                  </div>
                  <p className={styles.notificationItemMessage}>{item.message}</p>
                </div>
              </button>

              <button
                type="button"
                className={styles.notifDismissBtn}
                aria-label="Dismiss notification"
                onClick={(e) => onDismissNotification(item.id, e)}
              >
                <FiX size={14} />
              </button>
            </div>
          ))
        ) : (
          <div className={styles.notificationEmptyState}>
            <span className={styles.emptyBellIcon}>
              <FiBell size={24} />
            </span>
            <p className={styles.emptyTitle}>No notifications</p>
            <p className={styles.emptyDesc}>
              You're all caught up! Check back later for updates.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default NotificationDropdown;
