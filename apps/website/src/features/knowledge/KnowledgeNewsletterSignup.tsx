"use client";

import { Button } from "@/components/Button";
import { Heading } from "@/components/Heading";
import { Text } from "@/components/Text";
import { useAnalytics } from "@/providers/AnalyticsProvider";
import { cn } from "@/utils/cn";
import { mailto } from "@/utils/mailto";

import "./analytics";

import type { KnowledgeNewsletterSignupProps } from "./KnowledgeNewsletterSignup.types";

/**
 * CLAUDE.md Part 18's Knowledge Center newsletter. There is no mailing
 * list service yet, so subscribing is an email the visitor sends: the
 * request reaches a real inbox instead of a form that discards it.
 */
export function KnowledgeNewsletterSignup({ className }: KnowledgeNewsletterSignupProps) {
  const analytics = useAnalytics();

  return (
    <div className={cn("border-border max-w-md space-y-3 rounded-lg border p-6", className)}>
      <Heading variant="h5" as="h2">
        Engineering insights, not a sales list
      </Heading>
      <Text variant="body" className="text-muted">
        Architecture decisions, product thinking, and technology trade-offs, sent when there&apos;s
        something worth reading.
      </Text>
      <Button asChild onClick={() => analytics.track("knowledge_newsletter_signup", {})}>
        <a
          href={mailto({
            subject: "Subscribe to engineering insights",
            body: "Please add me to the Byld IQ engineering insights list.",
          })}
        >
          Subscribe by email
        </a>
      </Button>
    </div>
  );
}
