"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/Button";
import { Heading } from "@/components/Heading";
import { Icon } from "@/components/Icon";
import { Text } from "@/components/Text";
import { useAnalytics } from "@/providers/AnalyticsProvider";
import { cn } from "@/utils/cn";

import "./analytics";

import { DAVINCI_SPHERE } from "./data/davinci-sphere";
import { DavinciSphereScreens } from "./DavinciSphereScreens";
import type { OurWorkProps } from "./OurWork.types";

/** A real product Byld IQ built and runs, shown through its own screens. */
export function OurWork({ from, className }: OurWorkProps) {
  const analytics = useAnalytics();

  return (
    <div className={cn("space-y-8", className)}>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-3">
          <Heading variant="h2">We built Davinci Sphere.</Heading>
          <Text variant="subtitle">{DAVINCI_SPHERE.summary}</Text>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <Button
            asChild
            onClick={() =>
              analytics.track("davinci_sphere_link_clicked", { target: "website", from })
            }
          >
            <a href={DAVINCI_SPHERE.url} target="_blank" rel="noopener">
              Visit davincisphere.com
              <Icon icon={ArrowUpRight} size="sm" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </Button>
          <Button
            asChild
            variant="outline"
            onClick={() =>
              analytics.track("davinci_sphere_link_clicked", { target: "case-study", from })
            }
          >
            <Link href={DAVINCI_SPHERE.path}>What we built</Link>
          </Button>
        </div>
      </div>

      <DavinciSphereScreens />
    </div>
  );
}
