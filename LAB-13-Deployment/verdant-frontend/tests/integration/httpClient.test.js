import axios, { AxiosHeaders, CanceledError } from "axios";
import { afterEach, describe, expect, it } from "vitest";
import { get, http, request } from "../../src/services/httpClient.js";

const originalAdapter = http.defaults.adapter;

afterEach(() => {
  http.defaults.adapter = originalAdapter;
});

function successAdapter(data, status = 200) {
  return async (config) => ({
    data,
    status,
    statusText: status === 204 ? "No Content" : "OK",
    headers: new AxiosHeaders({ "x-request-id": "request-test-1" }),
    config,
  });
}

describe("Axios HTTP client", () => {
  it("passes query parameters to Axios and returns JSON data", async () => {
    let captured;
    http.defaults.adapter = async (config) => {
      captured = config;
      return successAdapter({ ok: true })(config);
    };
    await expect(
      get("/products", { query: { q: "desk lamp" } }),
    ).resolves.toEqual({ ok: true });
    expect(captured.url).toBe("products");
    expect(captured.params).toEqual({ q: "desk lamp" });
  });

  it("normalizes HTTP and network failures distinctly", async () => {
    http.defaults.adapter = async (config) => {
      throw Object.assign(new Error("Request failed"), {
        config,
        response: {
          status: 503,
          data: { message: "Unavailable" },
          headers: new AxiosHeaders({ "x-request-id": "request-test-2" }),
          config,
        },
      });
    };
    await expect(get("/products")).rejects.toMatchObject({
      status: 503,
      message: "Unavailable",
      requestId: "request-test-2",
    });

    http.defaults.adapter = async () => {
      throw new Error("offline");
    };
    await expect(get("/products")).rejects.toMatchObject({
      code: "NETWORK_ERROR",
      isNetworkError: true,
    });
  });

  it("returns empty 204 responses and preserves JSON-compatible response data", async () => {
    http.defaults.adapter = successAdapter(undefined, 204);
    await expect(request("/items")).resolves.toBeNull();
    http.defaults.adapter = successAdapter("<html>fallback</html>");
    await expect(request("/items")).resolves.toBe("<html>fallback</html>");
  });

  it("passes abort signals through unchanged", async () => {
    const controller = new AbortController();
    let captured;
    http.defaults.adapter = async (config) => {
      captured = config;
      throw new CanceledError("aborted", config);
    };
    await expect(
      get("/products", { signal: controller.signal }),
    ).rejects.toMatchObject({ code: "ERR_CANCELED" });
    expect(captured.signal).toBe(controller.signal);
    expect(axios.isCancel(new CanceledError())).toBe(true);
  });
});
