import type { Journey } from "@/types/journey";

export interface HeroContent {
  /** Short label for the switcher above the content. */
  tab: string;
  headline: string;
  supportingCopy: string;
  /** How a project like this starts — three steps, a few words each. */
  steps: [string, string, string];
  /** `/solutions/[slug]`, also carried into BuildPath so its first answer is filled in. */
  solutionSlug: string;
  solutionLabel: string;
}

/**
 * One path per journey (CLAUDE.md Part 11; headlines from the spec). Short
 * on purpose: the live demo beside it does the explaining, and the
 * solution page has the depth.
 */
export const HERO_CONTENT: Record<Journey, HeroContent> = {
  startup: {
    tab: "Startup",
    headline: "Build products investors believe in.",
    supportingCopy: "Start with the smallest version that proves your idea, then grow it.",
    steps: ["Test the idea", "Build version one", "Learn from real users"],
    solutionSlug: "startup",
    solutionLabel: "How we work with startups",
  },
  enterprise: {
    tab: "Enterprise",
    headline: "Modernize systems built for tomorrow.",
    supportingCopy: "Replace what slows your teams down, one safe step at a time.",
    steps: ["Map what you have", "Move one part", "Measure, then repeat"],
    solutionSlug: "enterprise",
    solutionLabel: "How we modernize systems",
  },
  commerce: {
    tab: "Commerce",
    headline: "Commerce engineered for sustainable growth.",
    supportingCopy: "A faster store, a simpler checkout, and less manual work behind both.",
    steps: ["Find where buyers drop off", "Fix the checkout", "Automate the back office"],
    solutionSlug: "commerce",
    solutionLabel: "How we build commerce",
  },
  ai: {
    tab: "AI product",
    headline: "Intelligence designed into every workflow.",
    supportingCopy: "AI that does a real job in your product, with people in control.",
    steps: ["Pick one workflow", "Prove it on your data", "Roll it out safely"],
    solutionSlug: "artificial-intelligence",
    solutionLabel: "How we build with AI",
  },
  platform: {
    tab: "Platform",
    headline: "Platforms engineered to scale with confidence.",
    supportingCopy: "APIs, internal tools, and cloud systems your team can build on.",
    steps: ["Agree on the API", "Automate delivery", "Watch it in production"],
    solutionSlug: "platform-engineering",
    solutionLabel: "How we build platforms",
  },
};
