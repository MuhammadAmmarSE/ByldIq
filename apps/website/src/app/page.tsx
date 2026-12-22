import type { Metadata } from "next";
import { cookies } from "next/headers";

import { OurWork } from "@/features/davinci-sphere";
import { AdaptiveHero } from "@/features/homepage/adaptive-hero";
import { ArrivalExperience, INTRO_SEEN_COOKIE } from "@/features/homepage/arrival";
import { BuildPathPreview } from "@/features/homepage/buildpath-preview";
import { ConversionExperience } from "@/features/homepage/conversion-experience";
import { JourneySelector } from "@/features/homepage/journey-selection";
import { HomepageSection, ScrollDepthTracker } from "@/features/homepage/shared";
import { jsonLdScriptProps, websiteJsonLd } from "@/lib/json-ld";
import { sharedOpenGraph } from "@/lib/metadata";

const title = "Byld IQ | Product engineering for web, mobile and AI";
const description =
  "Byld IQ designs and builds web, mobile and AI products for startups and enterprises. Tell us what you're building and plan your roadmap in minutes.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: { ...sharedOpenGraph, title, description, url: "/" },
  twitter: { card: "summary_large_image", title, description },
};

// Reading the intro-seen cookie makes this route request-dependent, which
// Next.js already infers from the `cookies()` call below — declared
// explicitly per CLAUDE.md Part 26: "Every route must explicitly choose
// [a rendering strategy]... no hidden defaults." The tradeoff (no static
// prerender for `/`) buys the zero-flash skip Part 9 requires for
// returning visitors ("Returning visitors: 0 seconds").
export const dynamic = "force-dynamic";

/**
 * The homepage: one question, and a straight line from the answer to a
 * next step. Each section does one job (CLAUDE.md Part 3) and leads to the
 * one below it: choose → try → see a real product → plan → start.
 *
 * Depth lives on its own pages (Solutions, Technology, Knowledge, About),
 * linked from the menu and footer rather than repeated here — see
 * `docs/homepage.md` for what moved and why.
 */
export default async function HomePage() {
  const cookieStore = await cookies();
  const hasSeenIntro = cookieStore.get(INTRO_SEEN_COOKIE)?.value === "1";

  return (
    <>
      <script {...jsonLdScriptProps(websiteJsonLd())} />
      <ArrivalExperience initialHasSeenIntro={hasSeenIntro} />
      <ScrollDepthTracker page="home" />

      <HomepageSection id="journey-selection" containerSize="wide">
        <JourneySelector />
      </HomepageSection>

      <HomepageSection id="your-path" containerSize="wide">
        <AdaptiveHero />
      </HomepageSection>

      <HomepageSection id="our-work" containerSize="wide" className="bg-surface-raised/50">
        <OurWork from="home" />
      </HomepageSection>

      <HomepageSection id="buildpath-preview">
        <BuildPathPreview />
      </HomepageSection>

      <HomepageSection id="conversion-experience">
        <ConversionExperience />
      </HomepageSection>
    </>
  );
}
