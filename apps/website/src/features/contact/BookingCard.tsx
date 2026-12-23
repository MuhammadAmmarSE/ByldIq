"use client";

import { Calendar } from "lucide-react";

import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Heading } from "@/components/Heading";
import { Icon } from "@/components/Icon";
import { Text } from "@/components/Text";
import { useAnalytics } from "@/providers/AnalyticsProvider";
import { cn } from "@/utils/cn";
import { mailto } from "@/utils/mailto";

import "./analytics";

import type { BookingCardProps } from "./BookingCard.types";

const REQUEST = {
  subject: "Booking a call",
  body: "I'd like to talk about:\n\nTimes that suit me (with my time zone):\n- \n- ",
};

/** Asks for a call by email, for when the calendar (`features/booking`) can't be shown. */
export function BookingCard({ className }: BookingCardProps) {
  const analytics = useAnalytics();

  return (
    <Card className={cn("flex flex-col items-start gap-4 p-6", className)}>
      <Icon icon={Calendar} className="text-accent" />
      <Heading variant="h4" as="h2">
        Ask for a call
      </Heading>
      <Text variant="body" className="text-muted">
        Send us a few times that suit you and we&apos;ll reply to confirm one.
      </Text>
      <Button
        asChild
        variant="outline"
        className="mt-auto"
        onClick={() => analytics.track("contact_call_requested", {})}
      >
        <a href={mailto(REQUEST)}>Suggest a time</a>
      </Button>
    </Card>
  );
}
