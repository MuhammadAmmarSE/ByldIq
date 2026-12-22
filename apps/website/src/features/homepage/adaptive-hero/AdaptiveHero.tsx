"use client";

import { MousePointerClick } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";

import { Button } from "@/components/Button";
import { Heading } from "@/components/Heading";
import { Icon } from "@/components/Icon";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/Tabs";
import { Text } from "@/components/Text";
import { fade } from "@/lib/motion-variants";
import { useAiCompanionStore } from "@/providers/AiCompanionStoreProvider";
import { useAnalytics } from "@/providers/AnalyticsProvider";
import { useAppStore } from "@/providers/StoreProvider";
import { JOURNEYS, type Journey } from "@/types/journey";
import { cn } from "@/utils/cn";

import "@/features/homepage/journey-selection/analytics";
import "@/features/homepage/product-showcase/analytics";
import "./analytics";

import type { AdaptiveHeroProps } from "./AdaptiveHero.types";
import { HERO_CONTENT } from "./data/hero-content";
import { JOURNEY_DEMOS } from "./journey-demos";

/** Shown until the visitor picks a journey, so the section is never empty. */
const FIRST_JOURNEY: Journey = "startup";

/**
 * Where "What are you building?" leads (CLAUDE.md Part 11's Adaptive Value
 * Proposition Engine): the chosen journey's headline and first steps, a
 * working demo of that kind of product, and one next step. The tabs and
 * the cards above share the same stored journey, so either one changes both.
 */
export function AdaptiveHero({ className }: AdaptiveHeroProps) {
  const storedJourney = useAppStore((state) => state.journey);
  const setJourney = useAppStore((state) => state.setJourney);
  const recordCtaInteraction = useAiCompanionStore((state) => state.recordCtaInteraction);
  const analytics = useAnalytics();
  const activeJourney = storedJourney ?? FIRST_JOURNEY;

  function handleTabChange(value: string) {
    const nextJourney = value as Journey;
    analytics.track("journey_selected", { journey: nextJourney, previousJourney: storedJourney });
    setJourney(nextJourney);
  }

  function handleCtaClick(cta: "primary" | "secondary", label: string) {
    analytics.track("hero_cta_clicked", { journey: activeJourney, cta, label });
    recordCtaInteraction(label);
  }

  return (
    <Tabs value={activeJourney} onValueChange={handleTabChange} className={cn(className)}>
      <TabsList
        aria-label="Kinds of product"
        className="flex w-full flex-nowrap overflow-x-auto overflow-y-hidden"
      >
        {JOURNEYS.map((journey) => (
          <TabsTrigger key={journey} value={journey} className="shrink-0">
            {HERO_CONTENT[journey].tab}
          </TabsTrigger>
        ))}
      </TabsList>

      {JOURNEYS.map((journey) => {
        const content = HERO_CONTENT[journey];
        const { Component: Demo, hint } = JOURNEY_DEMOS[journey];

        return (
          <TabsContent key={journey} value={journey} className="pt-8 lg:pt-12">
            <motion.div
              variants={fade}
              initial="hidden"
              animate="visible"
              className="grid gap-10 lg:min-h-[32rem] lg:grid-cols-2 lg:items-center lg:gap-16"
            >
              <div className="space-y-6">
                <Heading variant="h1" as="h2">
                  {content.headline}
                </Heading>
                <Text variant="subtitle">{content.supportingCopy}</Text>

                <ol className="space-y-3">
                  {content.steps.map((step, index) => (
                    <li key={step} className="text-foreground flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="bg-accent/10 text-accent flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-medium"
                      >
                        {index + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Button
                    asChild
                    size="lg"
                    onClick={() => handleCtaClick("primary", "Plan my product")}
                  >
                    <Link href={`/buildpath?solution=${content.solutionSlug}`}>
                      Plan my product
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    onClick={() => handleCtaClick("secondary", content.solutionLabel)}
                  >
                    <Link href={`/solutions/${content.solutionSlug}`}>{content.solutionLabel}</Link>
                  </Button>
                </div>
              </div>

              <div className="min-w-0 space-y-3">
                <p className="text-foreground flex items-center gap-2 text-sm font-medium">
                  <Icon icon={MousePointerClick} size="sm" className="text-accent" />
                  Try it: {hint}
                </p>
                <Demo
                  onInteraction={(action) =>
                    analytics.track("showcase_interaction", { pod: journey, action })
                  }
                />
                <Text variant="caption">A working demo with made-up data.</Text>
              </div>
            </motion.div>
          </TabsContent>
        );
      })}
    </Tabs>
  );
}
