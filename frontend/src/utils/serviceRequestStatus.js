export const SERVICE_REQUEST_STATUSES = ["New", "Assigned", "In Progress", "On Hold", "Resolved"];

export function getUniqueServiceRequests(requests) {
  const seen = new Set();
  return requests.filter((request) => {
    if (!request?.id || seen.has(String(request.id))) return false;
    seen.add(String(request.id));
    return true;
  });
}
