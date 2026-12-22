import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { scrollToSection } from "./scrollToSection";

function stubReducedMotion(matches: boolean) {
  vi.stubGlobal("matchMedia", () => ({ matches }));
}

describe("scrollToSection", () => {
  const scrollIntoView = vi.fn();

  beforeEach(() => {
    const section = document.createElement("section");
    section.id = "your-path";
    section.tabIndex = -1;
    section.scrollIntoView = scrollIntoView;
    document.body.replaceChildren(section);
    window.history.replaceState(null, "", "/");
  });

  afterEach(() => {
    scrollIntoView.mockClear();
    vi.unstubAllGlobals();
  });

  it("scrolls to the section, focuses it and updates the address", () => {
    stubReducedMotion(false);
    expect(scrollToSection("your-path")).toBe(true);
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "start" });
    expect(document.getElementById("your-path")).toHaveFocus();
    expect(window.location.hash).toBe("#your-path");
  });

  it("jumps without gliding when reduced motion is on", () => {
    stubReducedMotion(true);
    scrollToSection("your-path");
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "auto", block: "start" });
  });

  it("returns false and changes nothing when the section isn't on the page", () => {
    stubReducedMotion(false);
    expect(scrollToSection("missing")).toBe(false);
    expect(window.location.hash).toBe("");
  });
});
