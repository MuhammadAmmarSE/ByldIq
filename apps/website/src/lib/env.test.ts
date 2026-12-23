import { afterEach, describe, expect, it, vi } from "vitest";

import { resolveSiteUrl } from "./env";

describe("resolveSiteUrl", () => {
  it.each([undefined, "", "http://localhost:3000", "http://127.0.0.1:3000/"])(
    "never lets a production build publish %s",
    (value) => {
      expect(resolveSiteUrl(value, "production")).toBe("https://www.byldiq.com");
    },
  );

  it("keeps a real address that was set on purpose", () => {
    expect(resolveSiteUrl("https://staging.example.com", "production")).toBe(
      "https://staging.example.com",
    );
  });

  it("leaves development alone", () => {
    expect(resolveSiteUrl("http://localhost:3000", "development")).toBe("http://localhost:3000");
    expect(resolveSiteUrl(undefined, "development")).toBeUndefined();
  });
});

describe("NEXT_PUBLIC_BOOKING_API_URL", () => {
  async function load(value: string) {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_BOOKING_API_URL", value);
    return (await import("./env")).env.NEXT_PUBLIC_BOOKING_API_URL;
  }

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("treats an empty line as not set, and accepts an address", async () => {
    expect(await load("")).toBeUndefined();
    expect(await load("https://api.example.com")).toBe("https://api.example.com");
    expect(await load("https://api.example.com/")).toBe("https://api.example.com");
    expect(await load("http://127.0.0.1:4000")).toBe("http://127.0.0.1:4000");
  });

  it.each([
    "javascript:alert(1)",
    "http://api.example.com",
    "api.example.com",
    "https://api.example.com/v1",
  ])("refuses %s", async (value) => {
    await expect(load(value)).rejects.toThrow(/NEXT_PUBLIC_BOOKING_API_URL/);
  });
});
