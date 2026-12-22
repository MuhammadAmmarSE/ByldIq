"use client";

import type { MouseEvent } from "react";

import { Heading } from "@/components/Heading";
import { Text } from "@/components/Text";
import { useAnalytics } from "@/providers/AnalyticsProvider";
import { useAppStore } from "@/providers/StoreProvider";
import type { Journey } from "@/types/journey";
import { cn } from "@/utils/cn";
import { scrollToSection } from "@/utils/scrollToSection";

import "./analytics";

import { JOURNEY_DEFINITIONS } from "./data/journeys";
import { JourneyCard } from "./JourneyCard";
import type { JourneySelectorProps } from "./JourneySelector.types";

/** The section each card leads to — `AdaptiveHero`, which shows the chosen journey. */
export const YOUR_PATH_SECTION_ID = "your-path";

/**
 * CLAUDE.md Part 10's Journey Selection Engine: one question, five
 * answers. Each card is a link to the section that answers it, so a choice
 * always takes the visitor somewhere — including without JavaScript, where
 * the plain anchor still jumps there.
 */
export function JourneySelector({ className }: JourneySelectorProps) {
  const journey = useAppStore((state) => state.journey);
  const setJourney = useAppStore((state) => state.setJourney);
  const analytics = useAnalytics();

  function handleSelect(event: MouseEvent<HTMLAnchorElement>, nextJourney: Journey) {
    analytics.track("journey_selected", { journey: nextJourney, previousJourney: journey });
    setJourney(nextJourney);

    // Leave "open in new tab" and friends to the browser.
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (scrollToSection(YOUR_PATH_SECTION_ID)) event.preventDefault();
  }

  return (
    <div className={cn("space-y-8 sm:space-y-10", className)}>
      <div className="mx-auto max-w-2xl space-y-4 text-center">
        {/* The page's `h1` (CLAUDE.md Part 10: "Byld IQ asks 'What are you building?'"). */}
        <Heading variant="display" as="h1" className="text-4xl sm:text-5xl lg:text-6xl">
          What are you building?
        </Heading>
        <Text variant="subtitle">
          We design and build web, mobile, and AI products. Pick one and try it.
        </Text>
      </div>

      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
        {JOURNEY_DEFINITIONS.map((definition) => (
          <li key={definition.id}>
            <JourneyCard
              journey={definition}
              href={`#${YOUR_PATH_SECTION_ID}`}
              isSelected={journey === definition.id}
              onSelect={handleSelect}
              onHover={(hovered) => analytics.track("journey_hovered", { journey: hovered })}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
