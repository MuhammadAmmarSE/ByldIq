import type { Metadata } from "next";

import { Container } from "@/components/Container";
import { siteConfig } from "@/config/site";
import { WorkExplorer } from "@/features/case-studies";
import { OurWork } from "@/features/davinci-sphere";
import { ScrollDepthTracker } from "@/features/homepage/shared";
import { breadcrumbJsonLd, jsonLdScriptProps } from "@/lib/json-ld";
import { sharedOpenGraph } from "@/lib/metadata";

const description =
  "See Davinci Sphere, the AI powered retail platform we built, and how we approach architecture, trade-offs and delivery on different kinds of projects.";

export const metadata: Metadata = {
  title: "Our work: Davinci Sphere and engineering stories",
  description,
  alternates: { canonical: "/work" },
  openGraph: {
    ...sharedOpenGraph,
    title: "Work",
    description,
    url: "/work",
  },
  twitter: {
    card: "summary_large_image",
    title: "Work",
    description,
  },
};

/**
 * The Case Studies Platform landing page (CLAUDE.md Part 21): an adaptive
 * hero with search and quick filters, featured work, multi-facet
 * filtering, and the full project grid — all composed in `WorkExplorer`.
 */
export default function WorkPage() {
  return (
    <Container size="wide" className="py-16">
      <ScrollDepthTracker page="work" />
      <script
        {...jsonLdScriptProps(
          breadcrumbJsonLd([
            { name: "Home", url: siteConfig.url },
            { name: "Work", url: `${siteConfig.url}/work` },
          ]),
        )}
      />
      <WorkExplorer spotlight={<OurWork from="work" />} />
    </Container>
  );
}
