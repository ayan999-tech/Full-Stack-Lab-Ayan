import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, get, request } from "../../src/services/httpClient.js";

afterEach(() => vi.unstubAllGlobals());

describe("HTTP client", () => {
  it("parses JSON and query values", async () => {
    const fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        headers: { "content-type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetch);
    await get("/products", { query: { q: "desk lamp" } });
    expect(fetch.mock.calls[0][0].toString()).toContain("q=desk+lamp");
  });
  it("normalizes HTTP and network failures distinctly", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: "Unavailable" }), {
          status: 503,
          headers: { "content-type": "application/json" },
        }),
      ),
    );
    await expect(get("/products")).rejects.toMatchObject({
      status: 503,
      message: "Unavailable",
    });
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    await expect(get("/products")).rejects.toMatchObject({
      code: "NETWORK_ERROR",
    });
  });
  it("returns empty 204 responses and rejects non-JSON success bodies", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(null, { status: 204 })),
    );
    await expect(request("/items")).resolves.toBeNull();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response("<html>fallback</html>", {
          headers: { "content-type": "text/html" },
        }),
      ),
    );
    await expect(request("/items")).rejects.toBeInstanceOf(ApiError);
  });
  it("passes abort signals through unchanged", async () => {
    const controller = new AbortController();
    const fetch = vi
      .fn()
      .mockRejectedValue(
        Object.assign(new Error("aborted"), { name: "AbortError" }),
      );
    vi.stubGlobal("fetch", fetch);
    await expect(
      get("/products", { signal: controller.signal }),
    ).rejects.toMatchObject({ name: "AbortError" });
    expect(fetch.mock.calls[0][1].signal).toBe(controller.signal);
  });
});
