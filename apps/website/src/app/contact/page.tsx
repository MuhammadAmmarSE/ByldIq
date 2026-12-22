import type { Metadata } from "next";
import Link from "next/link";

import { Container } from "@/components/Container";
import { Heading } from "@/components/Heading";
import { Text } from "@/components/Text";
import { siteConfig } from "@/config/site";
import { BookingCard, EmailCard } from "@/features/contact";
import { ScrollDepthTracker } from "@/features/homepage/shared";
import { breadcrumbJsonLd, jsonLdScriptProps, organizationJsonLd } from "@/lib/json-ld";
import { sharedOpenGraph } from "@/lib/metadata";

const title = "Contact us about your product";
const description =
  "Email Byld IQ or ask for a call about a web, mobile or AI product you want to build, improve or get a second opinion on.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/contact" },
  openGraph: { ...sharedOpenGraph, title, description, url: "/contact" },
  twitter: { card: "summary_large_image", title, description },
};

const HELPFUL = [
  "What you want to build, or what isn't working today",
  "Who it's for",
  "Any date or budget you're working toward",
];

export default function ContactPage() {
  return (
    <Container className="space-y-12 py-16">
      <ScrollDepthTracker page="contact" />
      <script {...jsonLdScriptProps(organizationJsonLd())} />
      <script
        {...jsonLdScriptProps(
          breadcrumbJsonLd([
            { name: "Home", url: siteConfig.url },
            { name: "Contact", url: `${siteConfig.url}/contact` },
          ]),
        )}
      />

      <header className="max-w-2xl space-y-4">
        <Heading variant="display" as="h1">
          Talk to us
        </Heading>
        <Text variant="subtitle">
          Tell us what you&apos;re building, or where you&apos;re stuck.
        </Text>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <EmailCard />
        <BookingCard bookingUrl={siteConfig.bookingUrl} />
      </div>

      <section className="max-w-2xl space-y-4">
        <Heading variant="h4" as="h2">
          Helpful to include
        </Heading>
        <ul className="text-muted list-inside list-disc space-y-2">
          {HELPFUL.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <Text variant="body" className="text-muted">
          Not sure yet?{" "}
          <Link
            href="/buildpath"
            className="text-foreground hover:text-accent underline underline-offset-4"
          >
            Plan your product first
          </Link>{" "}
          and email us the result.
        </Text>
      </section>
    </Container>
  );
}
