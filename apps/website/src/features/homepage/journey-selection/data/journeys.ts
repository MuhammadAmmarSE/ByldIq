import {
  BrainCircuit,
  Building2,
  Layers,
  Rocket,
  ShoppingBag,
  type LucideIcon,
} from "lucide-react";

import type { Journey } from "@/types/journey";

export interface JourneyDefinition {
  id: Journey;
  icon: LucideIcon;
  title: string;
  /** One sentence, per CLAUDE.md Part 10's card layout ("minimal text"). */
  description: string;
}

export const JOURNEY_DEFINITIONS: JourneyDefinition[] = [
  {
    id: "startup",
    icon: Rocket,
    title: "Startup",
    description: "A first version people can use.",
  },
  {
    id: "enterprise",
    icon: Building2,
    title: "Enterprise",
    description: "Replace an old system, step by step.",
  },
  {
    id: "commerce",
    icon: ShoppingBag,
    title: "Commerce",
    description: "A faster store and checkout.",
  },
  {
    id: "ai",
    icon: BrainCircuit,
    title: "AI product",
    description: "AI that does a real job.",
  },
  {
    id: "platform",
    icon: Layers,
    title: "Platform",
    description: "Tools and APIs for your team.",
  },
];
