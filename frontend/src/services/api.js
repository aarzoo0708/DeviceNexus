import axios from "axios";

export const API_BASE_URL =
  import.meta.env?.VITE_API_URL || "http://localhost:3001";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: "application/json",
  },
});

/**
 * Normalizes a relative endpoint path so it always starts with "/".
 * @param {string} endpoint - Relative endpoint path (e.g. "/devices" or "devices").
 * @returns {string} Normalized endpoint path.
 */
function normalizeEndpoint(endpoint) {
  return endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
}

/**
 * Normalizes Axios response payloads to match the shared API helper contract.
 * @param {import("axios").AxiosResponse} response - Axios response object.
 * @returns {any} Parsed payload or null when body is empty.
 */
function normalizePayload(response) {
  if (response.status === 204 || response.data === "" || response.data === undefined) {
    return null;
  }
  return response.data;
}

/**
 * Executes an HTTP request against the shared JSON Server API using Axios.
 * Preserves the shared API helper contract, headers, and HTTP error shape.
 * @param {string} endpoint - Target API endpoint.
 * @param {Record<string, any>} [options] - Request options or payload data.
 * @returns {Promise<any>} Parsed response payload.
 */
export async function request(endpoint, options = {}) {
  const { data, headers: customHeaders, body, method = "GET", ...restOptions } = options;

  const headers = {
    Accept: "application/json",
    ...customHeaders,
  };

  let requestData = data !== undefined ? data : body;
  if (requestData !== undefined && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  try {
    const response = await apiClient.request({
      url: normalizeEndpoint(endpoint),
      method,
      headers,
      data: requestData,
      ...restOptions,
    });
    return normalizePayload(response);
  } catch (err) {
    if (err.response) {
      const { status, statusText, data: payload } = err.response;
      const serverMessage =
        payload && typeof payload === "object" && payload.message
          ? payload.message
          : statusText || "Request failed";
      const error = new Error(`HTTP ${status}: ${serverMessage}`);
      error.status = status;
      error.statusText = statusText;
      error.data = payload ?? null;
      throw error;
    }

    throw err;
  }
}

/**
 * Performs an HTTP GET request.
 * @param {string} endpoint - Target API endpoint.
 * @param {Record<string, any>} [options] - Optional Axios configuration.
 * @returns {Promise<any>} Parsed JSON response.
 */
export function get(endpoint, options = {}) {
  return request(endpoint, { ...options, method: "GET" });
}

/**
 * Performs an HTTP POST request.
 * @param {string} endpoint - Target API endpoint.
 * @param {unknown} data - Payload to create.
 * @param {Record<string, any>} [options] - Optional Axios configuration.
 * @returns {Promise<any>} Created resource JSON.
 */
export function post(endpoint, data, options = {}) {
  return request(endpoint, { ...options, method: "POST", data });
}

/**
 * Performs an HTTP PUT request (full resource replacement).
 * @param {string} endpoint - Target API endpoint.
 * @param {unknown} data - Full replacement payload.
 * @param {Record<string, any>} [options] - Optional Axios configuration.
 * @returns {Promise<any>} Updated resource JSON.
 */
export function put(endpoint, data, options = {}) {
  return request(endpoint, { ...options, method: "PUT", data });
}

/**
 * Performs an HTTP PATCH request (partial resource update).
 * @param {string} endpoint - Target API endpoint.
 * @param {unknown} data - Partial fields to update.
 * @param {Record<string, any>} [options] - Optional Axios configuration.
 * @returns {Promise<any>} Updated resource JSON.
 */
export function patch(endpoint, data, options = {}) {
  return request(endpoint, { ...options, method: "PATCH", data });
}

/**
 * Performs an HTTP DELETE request.
 * @param {string} endpoint - Target API endpoint.
 * @param {Record<string, any>} [options] - Optional Axios configuration.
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
