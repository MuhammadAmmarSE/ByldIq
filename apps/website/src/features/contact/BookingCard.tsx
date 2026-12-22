"use client";

import { ArrowUpRight, Calendar } from "lucide-react";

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

/**
 * PLACEHOLDER for online booking (Calendly or similar). Set
 * `NEXT_PUBLIC_BOOKING_URL` and the button opens that page; until then it
 * asks for times by email. See `BookingCard.docs.md`.
 */
export function BookingCard({ bookingUrl, className }: BookingCardProps) {
  const analytics = useAnalytics();

  return (
    <Card className={cn("flex flex-col items-start gap-4 p-6", className)}>
      <Icon icon={Calendar} className="text-accent" />
      <Heading variant="h4" as="h2">
        Book a call
      </Heading>
      <Text variant="body" className="text-muted">
        {bookingUrl
          ? "Pick a time that suits you."
          : "Online booking is coming soon. For now, send us a few times that suit you and we'll reply to confirm one."}
      </Text>
      <Button
        asChild
        variant="outline"
        className="mt-auto"
        onClick={() =>
          analytics.track("contact_booking_selected", { via: bookingUrl ? "calendar" : "email" })
        }
      >
        {bookingUrl ? (
          <a href={bookingUrl} target="_blank" rel="noopener">
            Choose a time
            <Icon icon={ArrowUpRight} size="sm" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        ) : (
          <a href={mailto(REQUEST)}>Suggest a time</a>
        )}
      </Button>
    </Card>
  );
}
