import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PRIVATE_LINK_SCRIPT, takeToken } from "./private-link";

const TOKEN = "a1".repeat(24);

describe("the private link", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.history.replaceState(null, "", "/book/manage");
  });
  afterEach(() => vi.restoreAllMocks());

  it("leaves the address and lasts for a reload", () => {
    window.history.replaceState(null, "", `/book/manage?to=move#${TOKEN}`);
    expect(takeToken()).toBe(TOKEN);
    expect(window.location.href).not.toContain(TOKEN);
    expect(window.location.search).toBe("?to=move");
    expect(takeToken()).toBe(TOKEN);
  });

  it("is taken by the page's first script, before any other can read it", () => {
    window.history.replaceState(null, "", `/book/manage#${TOKEN}`);
    // jsdom runs what the page's inline script would.
    window.eval(PRIVATE_LINK_SCRIPT);
    expect(window.location.hash).toBe("");
    expect(takeToken()).toBe(TOKEN);
  });

  it("still works when the browser blocks storage", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    window.history.replaceState(null, "", `/book/manage#${TOKEN}`);
    window.eval(PRIVATE_LINK_SCRIPT);
    expect(takeToken()).toBe(TOKEN);
  });

  it.each(["", "#section", "#A1", `#${TOKEN}0`])("ignores %j", (hash) => {
    window.history.replaceState(null, "", `/book/manage${hash}`);
    expect(takeToken()).toBe("");
  });
});
