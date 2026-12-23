import { siteConfig } from "@/config/site";

import type { BookingSite } from "./types";

/** How long a page keeps what it knows about booking, in seconds. */
export const BOOKING_REVALIDATE_SECONDS = 300;

/**
 * What can be booked, read on the server while the page is built (and again
 * every few minutes), so the page arrives either with the calendar or with
 * another way to reach us and never jumps between the two.
 *
 * `null` means there is nothing to book: the service isn't set up, can't be
 * reached, or is closed. The free times themselves are always read live, by
 * the browser.
 *
 * `type` also finds a kind of call that is left out of the public list.
 */
export async function getBookingSite(type?: string): Promise<BookingSite | null> {
  const { apiUrl, site } = siteConfig.booking;
  if (!apiUrl) return null;
  try {
    const response = await fetch(
      `${apiUrl}/api/public/booking/${site}${type ? `?type=${type}` : ""}`,
      {
        next: { revalidate: BOOKING_REVALIDATE_SECONDS },
        signal: AbortSignal.timeout(5000),
      },
    );
    if (!response.ok) return null;
    const { data } = (await response.json()) as { data?: BookingSite };
    return data?.open && data.types.length > 0 ? data : null;
  } catch {
    return null;
  }
}
