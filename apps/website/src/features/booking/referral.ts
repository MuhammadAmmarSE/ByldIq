import type { BookingReferral } from "@/services/booking";

const KEY = "byldiq:visit";

/** The browser asks not to be tracked (Do Not Track or Global Privacy Control). */
function asksNotToBeTracked() {
  const { doNotTrack, globalPrivacyControl } = navigator as Navigator & {
    globalPrivacyControl?: boolean;
  };
  return doNotTrack === "1" || globalPrivacyControl === true;
}

export function randomId(bytes = 18) {
  return Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

/**
 * Where this visit came from, with a random id that lasts as long as the tab.
 * It answers one question: how many people who open the calendar book a call.
 * `undefined` when the browser asks not to be tracked.
 */
export function visitReferral(): BookingReferral | undefined {
  if (asksNotToBeTracked()) return undefined;
  try {
    const saved = window.sessionStorage.getItem(KEY);
    if (saved) return JSON.parse(saved) as BookingReferral;
  } catch {
    // Storage is blocked: this page only.
  }
  const query = new URLSearchParams(window.location.search);
  let from = "";
  try {
    const host = document.referrer ? new URL(document.referrer).hostname : "";
    from = host === window.location.hostname ? "" : host.replace(/^www\./, "");
  } catch {
    // An unreadable referrer is no referrer.
  }
  const referral: BookingReferral = {
    visitor: randomId(12),
    source: (query.get("utm_source") ?? from).slice(0, 80),
    medium: (query.get("utm_medium") ?? "").slice(0, 80),
    campaign: (query.get("utm_campaign") ?? "").slice(0, 120),
  };
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(referral));
  } catch {
    // Same as above.
  }
  return referral;
}
