"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { Heading } from "@/components/Heading";
import { Text } from "@/components/Text";
import { DAVINCI_SPHERE } from "@/features/davinci-sphere";
import { useAiCompanion } from "@/features/homepage/ai-companion";
import { useAiCompanionStore } from "@/providers/AiCompanionStoreProvider";
import { useAnalytics } from "@/providers/AnalyticsProvider";
import { useAppStore } from "@/providers/StoreProvider";
import { cn } from "@/utils/cn";

import "./analytics";

import { getRecommendedCardId, type DecisionCardDefinition } from "./data/decision-cards";
import { DecisionCards } from "./DecisionCards";
import { FaqAccordion } from "./FaqAccordion";
import type { ConversionExperienceProps } from "./ConversionExperience.types";

/**
 * CLAUDE.md Part 19's Conversion Experience: one recommended next step,
 * two alternatives, and the questions people ask before starting.
 */
export function ConversionExperience({ className }: ConversionExperienceProps) {
  const journey = useAppStore((state) => state.journey);
  const analytics = useAnalytics();
  const { open: openAiCompanion } = useAiCompanion();
  const recordCtaInteraction = useAiCompanionStore((state) => state.recordCtaInteraction);
  const router = useRouter();

  function handleSelect(card: DecisionCardDefinition) {
    const wasRecommended = card.id === getRecommendedCardId(journey);
    analytics.track("conversion_decision_selected", { decision: card.id, wasRecommended });
    recordCtaInteraction(card.title);

    switch (card.id) {
      case "buildpath":
        router.push("/buildpath");
        break;
      case "talk-to-byld":
        openAiCompanion();
        break;
      case "see-our-work":
        router.push(DAVINCI_SPHERE.path);
        break;
    }
  }

  return (
    <div className={cn("space-y-12", className)}>
      <Heading variant="h2" className="text-center">
        What&apos;s your next step?
      </Heading>

      <div className="space-y-6">
        <DecisionCards onSelect={handleSelect} />
        <Text variant="body" className="text-muted text-center">
          Rather talk to a person?{" "}
          <Link
            href="/contact"
            className="text-foreground hover:text-accent underline underline-offset-4"
          >
            Contact us
          </Link>
        </Text>
      </div>

      <div className="mx-auto max-w-2xl space-y-3">
        <Heading variant="h4" as="h3">
          Before you start
        </Heading>
        <FaqAccordion />
      </div>
    </div>
  );
}
