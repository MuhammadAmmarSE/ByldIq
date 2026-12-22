import type { MouseEvent } from "react";

import type { Journey } from "@/types/journey";

import type { JourneyDefinition } from "./data/journeys";

export interface JourneyCardProps {
  journey: JourneyDefinition;
  /** Where the card leads. */
  href: string;
  isSelected: boolean;
  onSelect?: (event: MouseEvent<HTMLAnchorElement>, journey: Journey) => void;
  onHover?: (journey: Journey) => void;
  className?: string;
}
