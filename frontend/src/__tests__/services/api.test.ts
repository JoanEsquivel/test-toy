import { describe, it, expect, vi, beforeEach } from "vitest";

const mockFetch = vi.fn();
global.fetch = mockFetch;

describe("API Client", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
    Object.defineProperty(window, "location", {
      value: { href: "" },
      writable: true,
      configurable: true,
    });
  });

  // Dynamic import to ensure mocks are in place before module loads
  async function getApi() {
    // Clear module cache so each test gets a fresh import
    vi.resetModules();
    const mod = await import("@/services/api");
    return mod.api;
  }

  it("includes auth token in requests", async () => {
    localStorage.setItem("token", "test-jwt-token");
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: () => Promise.resolve({ data: "test" }),
    });

    const api = await getApi();
    await api.get("/todos");

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [, options] = mockFetch.mock.calls[0];
    expect(options.headers).toHaveProperty("Authorization", "Bearer test-jwt-token");
  });

  it("handles 401 unauthorized", async () => {
    localStorage.setItem("token", "expired-token");
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
    });

    const api = await getApi();
    await expect(api.get("/protected")).rejects.toThrow("Unauthorized");

    // Verify localStorage was cleared
    expect(localStorage.getItem("token")).toBeNull();
    // Verify redirect to login
    expect(window.location.href).toBe("/login");
  });

  it("handles successful responses", async () => {
    const mockData = { id: "1", title: "Test Todo", completed: false };
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: () => Promise.resolve(mockData),
    });

    const api = await getApi();
    const result = await api.get("/todos/1");

    expect(result).toEqual(mockData);
  });

  it("handles 204 No Content", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 204,
    });

    const api = await getApi();
    const result = await api.del("/todos/1");

    expect(result).toBeUndefined();
  });

  it("handles errors", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      text: () => Promise.resolve("Internal Server Error"),
    });

    const api = await getApi();
    await expect(api.get("/failing")).rejects.toThrow("Internal Server Error");
  });

  it("provides typed methods (get, post, put, del)", async () => {
    const api = await getApi();

    expect(typeof api.get).toBe("function");
    expect(typeof api.post).toBe("function");
    expect(typeof api.put).toBe("function");
    expect(typeof api.del).toBe("function");
  });
});
