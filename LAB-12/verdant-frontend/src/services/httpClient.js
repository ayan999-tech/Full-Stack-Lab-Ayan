import axios from "axios";
import {
  clearAccessToken,
  getAccessToken,
  getSessionGeneration,
} from "./authToken.js";

const baseURL = (import.meta.env.VITE_API_BASE_URL || "/api").replace(
  /\/$/,
  "",
);
const AUTH_PUBLIC_PATHS = ["/auth/login", "/auth/register"];

export class ApiError extends Error {
  constructor(
    message,
    {
      status = null,
      code = "API_ERROR",
      requestId = null,
      fieldErrors = null,
      isNetworkError = false,
      cause,
    } = {},
  ) {
    super(message, { cause });
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.requestId = requestId;
    this.fieldErrors = fieldErrors;
    this.isNetworkError = isNetworkError;
  }
}

export const http = axios.create({
  baseURL,
  timeout: 12000,
  headers: { Accept: "application/json" },
  withCredentials: false,
});

http.interceptors.request.use((config) => {
  config.__sessionGeneration = getSessionGeneration();
  const token = getAccessToken();
  const path = String(config.url || "");
  const publicAuthRoute = AUTH_PUBLIC_PATHS.some((route) =>
    path.endsWith(route),
  );
  if (token && !publicAuthRoute) {
    config.headers.set("Authorization", `Bearer ${token}`);
  } else {
    config.headers.delete("Authorization");
  }
  if (!config.headers.has("X-Request-Id")) {
    config.headers.set(
      "X-Request-Id",
      globalThis.crypto?.randomUUID?.() ||
        `web-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
    );
  }
  return config;
});

http.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isCancel(error) || error?.code === "ERR_CANCELED")
      return Promise.reject(error);
    const response = error?.response;
    const config = error?.config;
    const status = response?.status ?? null;
    const url = String(config?.url || "");
    const isPublicAuthRoute = AUTH_PUBLIC_PATHS.some((route) =>
      url.endsWith(route),
    );
    if (
      status === 401 &&
      !isPublicAuthRoute &&
      Number.isInteger(config?.__sessionGeneration)
    ) {
      clearAccessToken(config.__sessionGeneration);
    }
    const payload = response?.data;
    const message = Array.isArray(payload?.message)
      ? payload.message.join(" ")
      : typeof payload?.message === "string"
        ? payload.message
        : response
          ? `The request failed (${status}).`
          : "The store could not be reached. Check your connection and try again.";
    return Promise.reject(
      new ApiError(message, {
        status,
        code: payload?.code || (response ? `HTTP_${status}` : "NETWORK_ERROR"),
        requestId:
          response?.headers?.["x-request-id"] || payload?.requestId || null,
        fieldErrors: payload?.fieldErrors || null,
        isNetworkError: !response,
        cause: error,
      }),
    );
  },
);

export async function request(path, options = {}) {
  const { method = "GET", query, signal, headers, body } = options;
  try {
    const response = await http.request({
      url: String(path).replace(/^\//, ""),
      method,
      params: query,
      signal,
      headers,
      data: body,
    });
    return response.status === 204 ? null : response.data;
  } catch (error) {
    if (axios.isCancel(error) || error?.code === "ERR_CANCELED") throw error;
    if (error instanceof ApiError) throw error;
    throw new ApiError("The store could not be reached. Try again.", {
      code: "NETWORK_ERROR",
      isNetworkError: true,
      cause: error,
    });
  }
}

export const get = (path, options) => request(path, options);
export const post = (path, body, options = {}) =>
  request(path, { ...options, method: "POST", body });
export const patch = (path, body, options = {}) =>
  request(path, { ...options, method: "PATCH", body });
export const put = (path, body, options = {}) =>
  request(path, { ...options, method: "PUT", body });
export const del = (path, options = {}) =>
  request(path, { ...options, method: "DELETE" });

export function isRequestCancelled(error) {
  return axios.isCancel(error) || error?.code === "ERR_CANCELED";
}
