"use client";

import { motion } from "motion/react";

import { SectionHeader } from "@/components/SectionHeader";
import { Text } from "@/components/Text";
import { staggerContainer, staggerItemTransformOnly } from "@/lib/motion-variants";
import { useAnalytics } from "@/providers/AnalyticsProvider";
import { cn } from "@/utils/cn";

import "./analytics";

import { ENGINEERING_STANDARDS } from "./data/engineering-standards";
import type { EngineeringStandardsProps } from "./EngineeringStandards.types";

/**
 * CLAUDE.md Milestone 13 §5's Engineering Standards, in the spec's own
 * manifesto voice (see `data/engineering-standards.ts`). Not a
 * list of tools: it states *why* each principle exists.
 */
export function EngineeringStandards({ className }: EngineeringStandardsProps) {
  const analytics = useAnalytics();

  function handleView(principle: string) {
    analytics.track("about_engineering_principle_viewed", { principle });
  }

  return (
    <section id="engineering-standards" className={cn("space-y-10", className)}>
      <SectionHeader
        eyebrow="Engineering Standards"
        heading="What we won't compromise on."
        description="Every one of these is a real standard applied to this website, not aspirational copy."
      />

      <motion.dl
        className="grid gap-x-8 gap-y-6 sm:grid-cols-2"
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
      >
        {ENGINEERING_STANDARDS.map((standard) => (
          <motion.div
            key={standard.id}
            variants={staggerItemTransformOnly}
            onPointerEnter={() => handleView(standard.id)}
            className="border-border space-y-1.5 border-t pt-4"
          >
            <dt className="text-foreground font-medium">{standard.title}</dt>
            <dd>
              <Text variant="body" className="text-foreground">
                {standard.statement}
              </Text>
            </dd>
          </motion.div>
        ))}
      </motion.dl>
    </section>
  );
}
