import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { visitReferral } from "./referral";

beforeEach(() => {
  window.sessionStorage.clear();
  window.history.replaceState(null, "", "/contact?utm_source=newsletter&utm_campaign=spring");
});
afterEach(() => vi.unstubAllGlobals());

it("remembers where the visit came from, with one random id for the tab", () => {
  const first = visitReferral();
  expect(first).toMatchObject({ source: "newsletter", campaign: "spring" });
  expect(first?.visitor).toMatch(/^[a-f0-9]{24}$/);

  window.history.replaceState(null, "", "/book");
  expect(visitReferral()).toEqual(first);
});

it.each([{ doNotTrack: "1" }, { globalPrivacyControl: true }])(
  "sends nothing and keeps nothing when the browser asks not to be tracked: %o",
  (signal) => {
    vi.stubGlobal("navigator", signal);
    expect(visitReferral()).toBeUndefined();
    expect(window.sessionStorage).toHaveLength(0);
  },
);
