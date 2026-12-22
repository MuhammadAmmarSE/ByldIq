"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";
import Image from "next/image";

import { useAnalytics } from "@/providers/AnalyticsProvider";
import { cn } from "@/utils/cn";

import "./analytics";

import { DAVINCI_SPHERE_SCREENS } from "./data/davinci-sphere";
import type { DavinciSphereScreensProps } from "./DavinciSphereScreens.types";

/**
 * Real screens of the product, one at a time: choose a part on the left,
 * see it on the right. The picture area keeps one size whichever screen is
 * open, so nothing jumps.
 */
export function DavinciSphereScreens({ className }: DavinciSphereScreensProps) {
  const analytics = useAnalytics();

  return (
    <TabsPrimitive.Root
      defaultValue={DAVINCI_SPHERE_SCREENS[0]?.id}
      onValueChange={(screen) => analytics.track("davinci_sphere_screen_viewed", { screen })}
      className={cn("grid gap-4 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-8", className)}
    >
      <TabsPrimitive.List
        aria-label="Davinci Sphere screens"
        className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
      >
        {DAVINCI_SPHERE_SCREENS.map((screen) => (
          <TabsPrimitive.Trigger
            key={screen.id}
            value={screen.id}
            className={cn(
              "border-border shrink-0 rounded-lg border px-4 py-2 text-left transition-colors lg:py-3",
              "hover:border-accent/50 data-[state=active]:border-accent data-[state=active]:bg-accent/5",
            )}
          >
            <span className="text-foreground block text-sm font-medium">{screen.label}</span>
            <span className="text-muted mt-0.5 hidden text-sm lg:block">{screen.description}</span>
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>

      {DAVINCI_SPHERE_SCREENS.map((screen) => (
        <TabsPrimitive.Content key={screen.id} value={screen.id} className="min-w-0">
          <p className="text-muted mb-3 text-sm lg:hidden">{screen.description}</p>
          <div className="border-border bg-surface-raised flex aspect-[16/10] items-center justify-center overflow-hidden rounded-lg border shadow-md">
            <Image
              src={screen.image}
              alt={screen.alt}
              width={screen.width}
              height={screen.height}
              sizes={
                screen.width < screen.height
                  ? "(min-width: 1024px) 260px, 45vw"
                  : "(min-width: 1024px) 900px, 100vw"
              }
              className={cn(
                screen.width < screen.height
                  ? "border-border h-[94%] w-auto rounded-xl border shadow-md"
                  : "h-full w-full object-cover object-left-top",
              )}
            />
          </div>
        </TabsPrimitive.Content>
      ))}
    </TabsPrimitive.Root>
  );
}
