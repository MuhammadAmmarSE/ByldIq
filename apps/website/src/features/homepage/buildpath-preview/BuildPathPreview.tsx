"use client";

import { useState } from "react";
import Link from "next/link";

import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Heading } from "@/components/Heading";
import { Text } from "@/components/Text";
import { useAnalytics } from "@/providers/AnalyticsProvider";
import { useAppStore } from "@/providers/StoreProvider";
import { cn } from "@/utils/cn";

import "./analytics";

import type { BuildPathPreviewProps } from "./BuildPathPreview.types";
import { BUILDPATH_GOALS } from "./data/goals";
import { QuestionnaireTaste } from "./QuestionnaireTaste";
import { RoadmapPreview } from "./RoadmapPreview";

/**
 * BuildPath's first question, working (CLAUDE.md Part 17): pick a goal and
 * the roadmap answers. Starts from the journey chosen at the top of the
 * page, and hands the answer on so BuildPath doesn't ask again.
 */
export function BuildPathPreview({ className }: BuildPathPreviewProps) {
  const [pickedGoalId, setPickedGoalId] = useState<string | null>(null);
  const journey = useAppStore((state) => state.journey);
  const analytics = useAnalytics();

  const goal =
    BUILDPATH_GOALS.find((candidate) => candidate.id === pickedGoalId) ??
    BUILDPATH_GOALS.find((candidate) => journey && candidate.journey === journey);

  function handleSelectGoal(goalId: string) {
    setPickedGoalId(goalId);
    analytics.track("buildpath_preview_goal_selected", { goal: goalId });
  }

  return (
    <div className={cn("space-y-8", className)}>
      <div className="space-y-2">
        {/* Headline verbatim from CLAUDE.md Part 17 Stage 1. */}
        <Heading variant="h2">Let&apos;s plan your product together.</Heading>
        <Text variant="subtitle">Pick a goal and see where we&apos;d start.</Text>
      </div>

      <Card className="grid gap-8 p-6 lg:grid-cols-2 lg:gap-12 lg:p-10">
        <div className="flex flex-col items-start gap-8">
          <QuestionnaireTaste selectedGoalId={goal?.id ?? null} onSelectGoal={handleSelectGoal} />
          <div className="space-y-3">
            <Button
              asChild
              size="lg"
              onClick={() => analytics.track("buildpath_preview_cta_clicked", {})}
            >
              <Link href={goal ? `/buildpath?solution=${goal.solutionSlug}` : "/buildpath"}>
                Get my full roadmap
              </Link>
            </Button>
            <Text variant="caption">About three minutes. No sign-up.</Text>
          </div>
        </div>

        <RoadmapPreview selectedGoalId={goal?.id ?? null} />
      </Card>
    </div>
  );
}
