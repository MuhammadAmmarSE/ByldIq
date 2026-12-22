import type { ComponentType } from "react";
import dynamic from "next/dynamic";

import { Skeleton } from "@/components/Skeleton";
import type { Journey } from "@/types/journey";

interface JourneyDemo {
  /** What the visitor can do with it, read after "Try it:". */
  hint: string;
  Component: ComponentType<{ onInteraction?: (action: string) => void }>;
}

const loading = () => <Skeleton className="h-96 w-full" />;

/**
 * The working demo for each journey: the Product Showcase's pods
 * (CLAUDE.md Part 14), each loaded only when its journey is shown.
 */
export const JOURNEY_DEMOS: Record<Journey, JourneyDemo> = {
  startup: {
    hint: "tap a job to finish it",
    Component: dynamic(
      () =>
        import("@/features/homepage/product-showcase/pods/MobileProductPod").then(
          (module) => module.MobileProductPod,
        ),
      { loading },
    ),
  },
  enterprise: {
    hint: "approve or decline a request",
    Component: dynamic(
      () =>
        import("@/features/homepage/product-showcase/pods/EnterpriseOperationsPod").then(
          (module) => module.EnterpriseOperationsPod,
        ),
      { loading },
    ),
  },
  commerce: {
    hint: "sort and filter the orders",
    Component: dynamic(
      () =>
        import("@/features/homepage/product-showcase/pods/CommerceDashboardPod").then(
          (module) => module.CommerceDashboardPod,
        ),
      { loading },
    ),
  },
  ai: {
    hint: "ask it a question",
    Component: dynamic(
      () =>
        import("@/features/homepage/product-showcase/pods/AiWorkspacePod").then(
          (module) => module.AiWorkspacePod,
        ),
      { loading },
    ),
  },
  platform: {
    hint: "pick an endpoint to see its response",
    Component: dynamic(
      () =>
        import("@/features/homepage/product-showcase/pods/DeveloperPlatformPod").then(
          (module) => module.DeveloperPlatformPod,
        ),
      { loading },
    ),
  },
};
