import type { Metadata } from "next";

import { siteConfig } from "@/config/site";

/**
 * The parts of `openGraph` every page repeats. Next.js replaces a parent's
 * `openGraph` instead of merging it, so a page that sets its own title
 * loses the site name and picture unless it spreads this in first.
 */
export const sharedOpenGraph = {
  type: "website",
  siteName: siteConfig.name,
  locale: siteConfig.locale,
  images: [
    {
      url: "/og/byld-iq.png",
      width: 1200,
      height: 630,
      alt: "Byld IQ. What are you building? We design and build web, mobile and AI products.",
    },
  ],
} satisfies Metadata["openGraph"];
