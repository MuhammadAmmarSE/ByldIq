import { env } from "@/lib/env";
import type { NavItem } from "@/types/navigation";

export const siteConfig = {
  name: "Byld IQ",
  description:
    "Byld IQ is a product engineering company. We design and build web, mobile and AI products for startups and enterprises.",
  url: env.NEXT_PUBLIC_SITE_URL,
  contactEmail: "support@byldiq.com",
  /**
   * Online booking. Without an address nothing can be booked, and the pages
   * ask for times by email instead (see `features/booking/README.md`).
   */
  booking: { apiUrl: env.NEXT_PUBLIC_BOOKING_API_URL ?? "", site: "byldiq" },
  locale: "en-US",
  defaultTheme: "system",
} as const;

/**
 * Static top-level nav entries with no dropdown — only routes that exist
 * today (CLAUDE.md Part 8: "No page should ever become a dead end").
 * CLAUDE.md Part 8's full nav also names Process, but that page doesn't
 * exist yet — adding it now would just be a dead link. About joined this
 * list in Milestone 13. The Solutions, Work, Technology, and
 * Knowledge entries (all dropdowns) are assembled separately in
 * `app/layout.tsx`, which can reach their respective feature data — this
 * file stays feature-free per CLAUDE.md Part 27's dependency direction
 * (Shared components like `PageShell`, which reads this config, must not
 * depend on Features).
 */
export const primaryNav: NavItem[] = [
  { label: "About", href: "/about" },
  { label: "BuildPath", href: "/buildpath" },
  { label: "Contact", href: "/contact" },
];

/**
 * Extend as real feature flags are needed. Kept empty now rather than
 * pre-declaring flags for features that don't exist yet.
 */
export interface FeatureFlags {
  [flag: string]: boolean;
}

export const featureFlags: FeatureFlags = {};
