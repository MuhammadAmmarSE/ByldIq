"use client";

import { motion, type Variants } from "motion/react";

import { duration, ease } from "@/lib/motion";

import outline from "./name-outline.json";

export type NameConstructionStep = "empty" | "guides" | "outline" | "solid";

export interface NameConstructionProps {
  /** How far the drawing has got. Each step keeps everything before it in place. */
  step: NameConstructionStep;
  /** `false` shows the step as already finished, for reduced motion. Read once, on mount. */
  animated?: boolean;
  className?: string;
}

const STEPS: NameConstructionStep[] = ["empty", "guides", "outline", "solid"];
const MARGIN = 72;
const LETTER_STAGGER = 0.05;

const { glyphs, cap, xHeight } = outline;
const left = Math.min(...glyphs.map((glyph) => glyph.left)) - MARGIN;
const right = Math.max(...glyphs.map((glyph) => glyph.right)) + MARGIN;
const top = -cap - MARGIN;
const bottom = Math.max(...glyphs.map((glyph) => glyph.bottom)) + MARGIN;

const guides = [
  ...[-cap, -xHeight, 0, bottom - MARGIN].map((y) => `M${left} ${y}H${right}`),
  ...glyphs.flatMap((glyph) => [glyph.left, glyph.right]).map((x) => `M${x} ${top}V${bottom}`),
];

const guideVariants: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: (index: number) => ({
    pathLength: 1,
    opacity: 0.35,
    transition: { duration: duration.slower, ease: ease.standard, delay: index * 0.02 },
  }),
};

const outlineVariants: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: (index: number) => ({
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: 0.55, ease: ease.standard, delay: index * LETTER_STAGGER },
      opacity: { duration: 0.01, delay: index * LETTER_STAGGER },
    },
  }),
};

const solidVariants: Variants = {
  hidden: { opacity: 0 },
  visible: (index: number) => ({
    opacity: 1,
    transition: { duration: duration.slow, ease: ease.decelerate, delay: index * LETTER_STAGGER },
  }),
};

/**
 * The Arrival Experience's opening moment (CLAUDE.md Part 9): guide lines go
 * down, the name is traced over them, then it fills in.
 *
 * This is the name set in the site's heading font (Plus Jakarta Sans 600,
 * outlined in name-outline.json), not a logo and not an official wordmark.
 * Part 28 allows the logo only from an official file in public/brand/, and
 * there isn't one yet. Once there is, animate that file's own paths here.
 */
export function NameConstruction({ step, animated = true, className }: NameConstructionProps) {
  const initial = animated ? "hidden" : false;
  const reached = (target: NameConstructionStep) =>
    STEPS.indexOf(step) >= STEPS.indexOf(target) ? "visible" : "hidden";

  return (
    <svg
      viewBox={`${left} ${top} ${right - left} ${bottom - top}`}
      className={className}
      role="img"
      aria-label="Byld IQ"
    >
      <g className="stroke-accent" fill="none" strokeWidth={1.5}>
        {guides.map((d, index) => (
          <motion.path
            key={d}
            d={d}
            custom={index}
            variants={guideVariants}
            initial={initial}
            animate={reached("guides")}
          />
        ))}
      </g>
      {glyphs.map((glyph, index) => (
        <g key={glyph.char}>
          {glyph.contours.map((d) => (
            <motion.path
              key={d}
              d={d}
              className="stroke-foreground"
              fill="none"
              strokeWidth={3}
              custom={index}
              variants={outlineVariants}
              initial={initial}
              animate={reached("outline")}
            />
          ))}
          <motion.path
            d={glyph.contours.join("")}
            className="fill-foreground"
            custom={index}
            variants={solidVariants}
            initial={initial}
            animate={reached("solid")}
          />
        </g>
      ))}
    </svg>
  );
}
