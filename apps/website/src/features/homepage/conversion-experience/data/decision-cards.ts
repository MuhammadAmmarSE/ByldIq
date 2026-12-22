import type { Journey } from "@/types/journey";

export interface DecisionCardDefinition {
  id: "buildpath" | "talk-to-byld" | "see-our-work";
  title: string;
  description: string;
  cta: string;
  /** Journeys for which this card is the highlighted recommendation. */
  recommendedFor: Journey[];
}

/**
 * CLAUDE.md Part 19's decision engine: one recommended step, two quieter
 * ones. Every card leads somewhere that works today. There is no booking,
 * email or newsletter card because nothing on the site can receive one
 * yet; add it here once a real address or calendar exists.
 */
export const DECISION_CARDS: DecisionCardDefinition[] = [
  {
    id: "buildpath",
    title: "Plan your product",
    description: "Answer a few questions and get a roadmap you can keep.",
    cta: "Start planning",
    recommendedFor: ["startup", "enterprise", "commerce", "platform"],
  },
  {
    id: "talk-to-byld",
    title: "Ask Byld",
    description: "Our on-site guide explains options and trade-offs in plain words.",
    cta: "Ask a question",
    recommendedFor: ["ai"],
  },
  {
    id: "see-our-work",
    title: "See what we built",
    description: "Take a closer look at Davinci Sphere, our retail platform.",
    cta: "See Davinci Sphere",
    recommendedFor: [],
  },
];

/** Falls back to BuildPath (the most educational, lowest-commitment option) when no journey is selected. */
export function getRecommendedCardId(journey: Journey | null): DecisionCardDefinition["id"] {
  const match = DECISION_CARDS.find((card) => journey && card.recommendedFor.includes(journey));
  return match?.id ?? "buildpath";
}
