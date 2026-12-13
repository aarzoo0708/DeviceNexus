function parseLocalDate(value) {
  if (typeof value !== "string" || !value.trim()) return null;
  const isoDate = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  const date = isoDate
    ? new Date(Number(isoDate[1]), Number(isoDate[2]) - 1, Number(isoDate[3]))
    : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  if (isoDate && (date.getFullYear() !== Number(isoDate[1]) || date.getMonth() !== Number(isoDate[2]) - 1 || date.getDate() !== Number(isoDate[3]))) return null;
  date.setHours(0, 0, 0, 0);
  return date;
}

export function getFollowUpStatus(followUp, today = new Date()) {
  if (followUp?.status === "Completed") return "Completed";
  const dueDate = parseLocalDate(followUp?.dueDate);
  const currentDate = new Date(today);
  if (!dueDate || Number.isNaN(currentDate.getTime())) return followUp?.status || "Upcoming";
  currentDate.setHours(0, 0, 0, 0);
  return dueDate < currentDate ? "Overdue" : "Upcoming";
}
