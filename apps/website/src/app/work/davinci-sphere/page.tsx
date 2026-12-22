import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/Button";
import { Container } from "@/components/Container";
import { Heading } from "@/components/Heading";
import { Icon } from "@/components/Icon";
import { Text } from "@/components/Text";
import { siteConfig } from "@/config/site";
import {
  DAVINCI_SPHERE,
  DAVINCI_SPHERE_PARTS,
  DavinciSphereScreens,
} from "@/features/davinci-sphere";
import { ScrollDepthTracker } from "@/features/homepage/shared";
import { breadcrumbJsonLd, jsonLdScriptProps, softwareJsonLd } from "@/lib/json-ld";
import { sharedOpenGraph } from "@/lib/metadata";

const title = "Davinci Sphere: an AI powered retail platform we built";
const description =
  "How Byld IQ built Davinci Sphere, one platform for the register, stock, online store and mobile app, run in plain language. See the real screens.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: DAVINCI_SPHERE.path },
  openGraph: {
    ...sharedOpenGraph,
    title,
    description,
    url: DAVINCI_SPHERE.path,
    images: [
      {
        url: "/work/davinci-sphere/dashboard.webp",
        width: 1600,
        height: 1000,
        alt: "The Davinci Sphere dashboard with revenue, orders, and a 30 day chart.",
      },
    ],
  },
  twitter: { card: "summary_large_image", title, description },
};

/**
 * Byld IQ's own product, told with its real screens. A page of its own
 * rather than a `CASE_STUDIES` entry: that template needs client metrics
 * and a client quote, and neither exists for this one.
 */
export default function DavinciSpherePage() {
  return (
    <Container size="wide" className="space-y-16 py-16">
      <ScrollDepthTracker page="work-davinci-sphere" />
      <script
        {...jsonLdScriptProps(
          breadcrumbJsonLd([
            { name: "Home", url: siteConfig.url },
            { name: "Work", url: `${siteConfig.url}/work` },
            { name: DAVINCI_SPHERE.name, url: `${siteConfig.url}${DAVINCI_SPHERE.path}` },
          ]),
        )}
      />
      <script
        {...jsonLdScriptProps(
          softwareJsonLd({
            name: DAVINCI_SPHERE.name,
            description: DAVINCI_SPHERE.summary,
            url: DAVINCI_SPHERE.url,
          }),
        )}
      />

      <header className="max-w-3xl space-y-6">
        <Heading variant="display" as="h1">
          Davinci Sphere
        </Heading>
        <Text variant="subtitle">{DAVINCI_SPHERE.summary}</Text>
        <Button asChild size="lg">
          <a href={DAVINCI_SPHERE.url} target="_blank" rel="noopener">
            Visit davincisphere.com
            <Icon icon={ArrowUpRight} size="sm" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </Button>
      </header>

      <section aria-label="Screens">
        <DavinciSphereScreens />
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <Heading variant="h3" as="h2">
          The problem
        </Heading>
        <Text variant="subtitle">
          Many stores run on five apps that don&apos;t talk to each other. The website says an item
          is in stock, the shelf says it isn&apos;t, and finding out what sold best takes an evening
          of spreadsheets.
        </Text>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <Heading variant="h3" as="h2">
          What we built
        </Heading>
        <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {DAVINCI_SPHERE_PARTS.map((part) => (
            <div key={part.title} className="space-y-1">
              <dt className="text-foreground font-medium">{part.title}</dt>
              <dd className="text-muted">{part.description}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="border-border bg-surface-raised space-y-4 rounded-lg border p-8 text-center">
        <Heading variant="h3" as="h2">
          Building something like this?
        </Heading>
        <Text variant="subtitle">Get a roadmap for your own product in about three minutes.</Text>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button asChild size="lg">
            <Link href="/buildpath?solution=commerce">Plan my product</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/solutions/commerce">How we build commerce</Link>
          </Button>
        </div>
      </section>
    </Container>
  );
}
