"use client";

import { ArrowRight } from "lucide-react";

import { Icon } from "@/components/Icon";
import { cn } from "@/utils/cn";

import type { JourneyCardProps } from "./JourneyCard.types";

/**
 * One journey (CLAUDE.md Part 10): icon, title, one line. A link rather
 * than a radio button, because choosing one goes somewhere. A row on
 * phones, so all five fit on the first screen; a card from `sm` up.
 */
export function JourneyCard({
  journey,
  href,
  isSelected,
  onSelect,
  onHover,
  className,
}: JourneyCardProps) {
  return (
    <a
      href={href}
      aria-current={isSelected ? "true" : undefined}
      onClick={(event) => onSelect?.(event, journey.id)}
      onPointerEnter={() => onHover?.(journey.id)}
      className={cn(
        "group border-border bg-surface flex h-full items-center gap-4 rounded-lg border p-4 shadow-sm transition duration-200",
        "sm:flex-col sm:items-start sm:p-5",
        "hover:border-accent/50 hover:shadow-md motion-safe:hover:-translate-y-1 motion-safe:active:translate-y-0",
        "focus-visible:ring-focus-ring focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
        isSelected && "border-accent shadow-md",
        className,
      )}
    >
      <span
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-full transition-colors",
          isSelected
            ? "bg-accent text-accent-foreground"
            : "bg-accent/10 text-accent group-hover:bg-accent group-hover:text-accent-foreground",
        )}
      >
        <Icon icon={journey.icon} />
      </span>

      <span className="min-w-0 flex-1">
        <span className="text-foreground block font-medium">{journey.title}</span>
        <span className="text-muted mt-1 block text-sm">{journey.description}</span>
      </span>

      <Icon
        icon={ArrowRight}
        size="sm"
        className="text-muted group-hover:text-accent shrink-0 transition motion-safe:group-hover:translate-x-1"
      />
    </a>
  );
}
