"use client";

import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";

import { BlueprintGrid } from "@/components/BlueprintGrid";
import { Button } from "@/components/Button";
import { SectionHeader } from "@/components/SectionHeader";
import { NameConstruction, type NameConstructionStep } from "@/features/homepage/arrival";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const TIMELINE: [NameConstructionStep, number][] = [
  ["guides", 50],
  ["outline", 450],
  ["solid", 1150],
];

/**
 * The same opening build the homepage intro uses, replayable. With reduced
 * motion it is simply there, finished, and there is nothing to replay.
 */
export function BrandMotionHero() {
  const reducedMotion = useReducedMotion();
  const [run, setRun] = useState(0);
  const [step, setStep] = useState<NameConstructionStep>("empty");

  useEffect(() => {
    if (reducedMotion) return;
    setStep("empty");
    const timers = TIMELINE.map(([next, delay]) => setTimeout(() => setStep(next), delay));
    return () => timers.forEach(clearTimeout);
  }, [run, reducedMotion]);

  return (
    <div className="space-y-10">
      <div className="border-border relative isolate flex flex-col overflow-hidden rounded-xl border">
        <BlueprintGrid id="brand-motion-grid" className="-z-10" />
        <NameConstruction
          key={reducedMotion ? "still" : run}
          step={reducedMotion ? "solid" : step}
          animated={!reducedMotion}
          className="mx-auto h-auto w-full max-w-4xl"
        />
        {!reducedMotion && (
          <Button
            variant="outline"
            size="sm"
            iconLeft={RotateCcw}
            onClick={() => setRun((previous) => previous + 1)}
            className="bg-background mr-4 mb-4 self-end sm:absolute sm:right-4 sm:bottom-4 sm:m-0"
          >
            Play again
          </Button>
        )}
      </div>
      <SectionHeader
        headingVariant="h1"
        heading={<span className="block text-balance">Loading states drawn like plans</span>}
        description="Each one shows the work a wait stands for: a plan being traced, a layout filling in, layers locking into place. One clock, three colors, light and dark."
      />
    </div>
  );
}
