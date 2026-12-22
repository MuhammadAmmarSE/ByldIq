import type { Journey } from "@/types/journey";

export interface BuildPathGoal {
  id: string;
  label: string;
  /** What Phase 1 would be for this goal. */
  recommendation: string;
  /** The journey this goal is picked for automatically. */
  journey?: Journey;
  /** Carried into BuildPath as `?solution=`, which fills in its first answer. */
  solutionSlug: string;
}

/** CLAUDE.md Part 17 Stage 2's business goals, each with its first phase. */
export const BUILDPATH_GOALS: BuildPathGoal[] = [
  {
    id: "launch-startup",
    label: "Launch a startup",
    recommendation: "Test your main idea with a small first version.",
    journey: "startup",
    solutionSlug: "startup",
  },
  {
    id: "modernize",
    label: "Modernize a platform",
    recommendation: "Plan a safe migration, one piece at a time.",
    journey: "enterprise",
    solutionSlug: "enterprise",
  },
  {
    id: "improve-commerce",
    label: "Improve an online store",
    recommendation: "Check where buyers drop off before rebuilding anything.",
    journey: "commerce",
    solutionSlug: "commerce",
  },
  {
    id: "build-ai",
    label: "Build an AI product",
    recommendation: "Find the one workflow AI can really improve.",
    journey: "ai",
    solutionSlug: "artificial-intelligence",
  },
  {
    id: "build-platform",
    label: "Build an internal platform",
    recommendation: "Agree on what your teams need before choosing tools.",
    journey: "platform",
    solutionSlug: "platform-engineering",
  },
  {
    id: "automate",
    label: "Automate a workflow",
    recommendation: "Map the manual process before automating it.",
    solutionSlug: "automation",
  },
];
