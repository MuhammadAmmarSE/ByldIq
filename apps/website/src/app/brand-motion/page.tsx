import type { Metadata } from "next";

import { Container } from "@/components/Container";
import {
  BrandMotionHero,
  LoaderCode,
  LoaderExamples,
  LoaderGallery,
  MotionRules,
} from "@/features/brand-motion";

export const metadata: Metadata = {
  title: "Brand motion",
  description:
    "Byld IQ's loading states: six loaders drawn like blueprints, what each one is for, and the rules that keep them consistent.",
  alternates: { canonical: "/brand-motion" },
  // A working reference reached by link, not a page for search visitors. It is
  // left out of the navigation and the sitemap for the same reason.
  robots: { index: false },
};

export default function BrandMotionPage() {
  return (
    <Container size="content" className="space-y-20 py-16">
      <BrandMotionHero />
      <LoaderGallery />
      <LoaderExamples />
      <MotionRules />
      <LoaderCode />
    </Container>
  );
}
