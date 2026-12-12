/** Return the next unused numeric ID while retaining a collection's prefix. */
export function getNextAvailableId(prefix, records = []) {
  const escapedPrefix = prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`^${escapedPrefix}(\\d+)$`, "i");
  const occupied = new Set(records.map((record) => String(record?.id ?? "").toUpperCase()));
  const max = records.reduce((current, record) => {
    const match = pattern.exec(String(record?.id ?? ""));
    return match ? Math.max(current, Number(match[1])) : current;
  }, ({ REQ: 999, WAR: 500, FLP: 200 }[prefix.replace(/-$/, "").toUpperCase()] || 0));
  const width = max >= 1000 ? 4 : 3;
  let candidate = max + 1;
  let id = `${prefix}${String(candidate).padStart(width, "0")}`;
  while (occupied.has(id.toUpperCase())) {
    candidate += 1;
    id = `${prefix}${String(candidate).padStart(width, "0")}`;
  }
  return id;
}
