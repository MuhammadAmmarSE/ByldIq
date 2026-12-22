import { describe, expect, it } from "vitest";

import { mailto } from "./mailto";

function parts(href: string) {
  const [address, query = ""] = href.split("?");
  const params = Object.fromEntries(
    query.split("&").map((pair) => pair.split("=").map(decodeURIComponent)),
  );
  return { address, ...params } as { address: string; subject?: string; body?: string };
}

describe("mailto", () => {
  it("is a plain address when nothing is filled in", () => {
    expect(mailto()).toBe("mailto:support@byldiq.com");
  });

  it("keeps spaces, symbols and line breaks readable in the email", () => {
    const { address, subject, body } = parts(
      mailto({ subject: "Plan & price?", body: "50% done\nNext = ship" }),
    );
    expect(address).toBe("mailto:support@byldiq.com");
    expect(subject).toBe("Plan & price?");
    expect(body).toBe("50% done\r\nNext = ship");
  });

  it("cuts a long message at a line and says so", () => {
    const lines = Array.from({ length: 200 }, (_, index) => `- Feature number ${index}`);
    const href = mailto({ subject: "Plan", body: lines.join("\n") });
    expect(href.length).toBeLessThanOrEqual(1800);

    const kept = parts(href).body?.split("\r\n") ?? [];
    expect(kept.at(-1)).toBe("(Shortened to fit this email.)");
    expect(lines).toContain(kept.at(-3));
  });

  it("cuts one very long line without splitting an emoji", () => {
    const href = mailto({ body: "🚀".repeat(1000) });
    expect(href.length).toBeLessThanOrEqual(1800);
    expect(parts(href).body).toMatch(/^(🚀)+\r\n\r\n\(Shortened/u);
  });
});
