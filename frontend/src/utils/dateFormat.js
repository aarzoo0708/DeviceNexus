/**
 * Formats a Date into a short readable string, e.g. "12 Aug 2026".
 */
export function formatShortDate(date = new Date()) {
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/**
 * Formats a Date into a date-time stamp, e.g. "12 Aug 2026, 10:30 AM".
 */
export function formatDateTimeStamp(date = new Date()) {
  const shortDate = formatShortDate(date);
  const shortTime = date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${shortDate}, ${shortTime}`;
}
