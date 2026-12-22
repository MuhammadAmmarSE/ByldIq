import { describe, expect, it } from "vitest";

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
