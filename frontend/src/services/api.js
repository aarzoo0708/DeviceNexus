export const API_BASE_URL = "http://localhost:3001";

/**
 * Builds a full request URL from an API endpoint path.
 * @param {string} endpoint - Relative endpoint path (e.g. "/devices" or "devices").
 * @returns {string} Full URL pointing to the JSON Server base URL.
 */
function buildUrl(endpoint) {
  const normalized = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  return `${API_BASE_URL}${normalized}`;
}

/**
 * Parses a Fetch Response body safely as JSON (returns null for empty responses).
 * @param {Response} response - Fetch API Response object.
 * @returns {Promise<any>} Parsed JSON payload or null when body is empty.
 */
async function parseResponseBody(response) {
  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/**
 * Executes an HTTP request against the shared JSON Server API.
 * Handles headers, JSON serialization, response parsing, and HTTP errors.
 * @param {string} endpoint - Target API endpoint.
 * @param {RequestInit & { data?: unknown }} [options] - Fetch options or request data.
 * @returns {Promise<any>} Parsed response payload.
 */
export async function request(endpoint, options = {}) {
  const { data, headers: customHeaders, body, ...restOptions } = options;

  const headers = {
    Accept: "application/json",
    ...customHeaders,
  };

  let requestBody = body;
  if (data !== undefined) {
    headers["Content-Type"] = headers["Content-Type"] || "application/json";
    requestBody = typeof data === "string" ? data : JSON.stringify(data);
  }

  const response = await fetch(buildUrl(endpoint), {
    ...restOptions,
    headers,
    body: requestBody,
  });

  const payload = await parseResponseBody(response);

  if (!response.ok) {
    const serverMessage =
      payload && typeof payload === "object" && payload.message
        ? payload.message
        : response.statusText || "Request failed";
    const error = new Error(`HTTP ${response.status}: ${serverMessage}`);
    error.status = response.status;
    error.statusText = response.statusText;
    error.data = payload;
    throw error;
  }

  return payload;
}

/**
 * Performs an HTTP GET request.
 * @param {string} endpoint - Target API endpoint.
 * @param {RequestInit} [options] - Optional fetch configuration.
 * @returns {Promise<any>} Parsed JSON response.
 */
export function get(endpoint, options = {}) {
  return request(endpoint, { ...options, method: "GET" });
}

/**
 * Performs an HTTP POST request.
 * @param {string} endpoint - Target API endpoint.
 * @param {unknown} data - Payload to create.
 * @param {RequestInit} [options] - Optional fetch configuration.
 * @returns {Promise<any>} Created resource JSON.
 */
export function post(endpoint, data, options = {}) {
  return request(endpoint, { ...options, method: "POST", data });
}

/**
 * Performs an HTTP PUT request (full resource replacement).
 * @param {string} endpoint - Target API endpoint.
 * @param {unknown} data - Full replacement payload.
 * @param {RequestInit} [options] - Optional fetch configuration.
 * @returns {Promise<any>} Updated resource JSON.
 */
export function put(endpoint, data, options = {}) {
  return request(endpoint, { ...options, method: "PUT", data });
}

/**
 * Performs an HTTP PATCH request (partial resource update).
 * @param {string} endpoint - Target API endpoint.
 * @param {unknown} data - Partial fields to update.
 * @param {RequestInit} [options] - Optional fetch configuration.
 * @returns {Promise<any>} Updated resource JSON.
 */
export function patch(endpoint, data, options = {}) {
  return request(endpoint, { ...options, method: "PATCH", data });
}

/**
 * Performs an HTTP DELETE request.
 * @param {string} endpoint - Target API endpoint.
 * @param {RequestInit} [options] - Optional fetch configuration.
 * @returns {Promise<any>} Parsed JSON response or null.
 */
export function del(endpoint, options = {}) {
  return request(endpoint, { ...options, method: "DELETE" });
}

const api = {
  baseUrl: API_BASE_URL,
  request,
  get,
  post,
  put,
  patch,
  delete: del,
  del,
};

export default api;
