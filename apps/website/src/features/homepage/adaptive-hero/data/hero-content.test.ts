import { describe, expect, it } from "vitest";

import { SOLUTIONS } from "@/features/solutions";
import { JOURNEYS } from "@/types/journey";

import { HERO_CONTENT } from "./hero-content";

describe("HERO_CONTENT", () => {
  it("has content for every journey", () => {
    expect(Object.keys(HERO_CONTENT).sort()).toEqual([...JOURNEYS].sort());
  });

  it("links every journey to a solution page that exists, for the same journey", () => {
    for (const journey of JOURNEYS) {
      const solution = SOLUTIONS.find(({ slug }) => slug === HERO_CONTENT[journey].solutionSlug);
      expect(solution?.journey).toBe(journey);
    }
  });

  it("stays short, so the demo does the explaining", () => {
    for (const { headline, supportingCopy, steps } of Object.values(HERO_CONTENT)) {
      const words = [headline, supportingCopy, ...steps].join(" ").split(/\s+/);
      expect(words.length).toBeLessThanOrEqual(40);
    }
  });
});
