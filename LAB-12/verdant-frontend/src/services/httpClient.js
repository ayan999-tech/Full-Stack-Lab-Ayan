const API_BASE = (import.meta.env.VITE_API_BASE_URL || "/api").replace(
  /\/$/,
  "",
);

export class ApiError extends Error {
  constructor(
    message,
    { status = null, code = "API_ERROR", requestId = null, cause } = {},
  ) {
    super(message, { cause });
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.requestId = requestId;
  }
}

export async function request(
  path,
  { method = "GET", query, signal, headers, body, token } = {},
) {
  const url = new URL(
    `${API_BASE}/${String(path).replace(/^\//, "")}`,
    window.location.origin,
  );
  Object.entries(query || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "")
      url.searchParams.set(key, String(value));
  });
  const requestHeaders = new Headers(headers || {});
  if (body !== undefined)
    requestHeaders.set("Content-Type", "application/json");
  if (token) requestHeaders.set("Authorization", `Bearer ${token}`);
  let response;
  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      signal,
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError(
      "The store could not be reached. Check your connection and try again.",
      {
        code: "NETWORK_ERROR",
        cause: error,
      },
    );
  }
  const requestId =
    response.headers.get("x-request-id") ||
    response.headers.get("x-correlation-id");
  if (response.status === 204) return null;
  const contentType = response.headers.get("content-type") || "";
  let payload;
  if (contentType.includes("json")) {
    try {
      payload = await response.json();
    } catch (error) {
      throw new ApiError("The store returned an unreadable response.", {
        code: "INVALID_RESPONSE",
        requestId,
        cause: error,
      });
    }
  } else {
    const text = await response.text();
    payload = text || null;
  }
  if (!response.ok) {
    const message =
      typeof payload?.message === "string"
        ? payload.message
        : `The request failed (${response.status}).`;
    throw new ApiError(message, {
      status: response.status,
      code: payload?.code || "HTTP_ERROR",
      requestId,
    });
  }
  if (payload === null || payload === "") return null;
  if (!contentType.includes("json"))
    throw new ApiError("The store returned an unexpected response.", {
      code: "INVALID_RESPONSE",
      requestId,
    });
  return payload;
}

export function get(path, options) {
  return request(path, options);
}
