"use client";

import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";

import { Heading } from "@/components/Heading";
import { Icon } from "@/components/Icon";
import { Text } from "@/components/Text";
import type { NewBooking } from "@/services/booking";

import { AddToCalendar } from "./AddToCalendar";
import { CallFacts } from "./CallFacts";

export interface BookingConfirmationProps {
  booking: NewBooking;
}

export function BookingConfirmation({ booking }: BookingConfirmationProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  const linkComing = booking.type.place === "google_meet" && !booking.join_url;

  return (
    <div className="mx-auto max-w-lg space-y-6 p-6 sm:p-10">
      <div className="space-y-3">
        <Icon icon={CheckCircle2} size="xl" className="text-success" />
        <Heading variant="h4" as="h3" ref={heading} tabIndex={-1}>
          You&apos;re booked
        </Heading>
        <Text>
          We&apos;ve sent the invite for your {booking.type.name} to{" "}
          <strong className="font-semibold break-words">{booking.sent_to}</strong>.
          {linkComing && " The meeting link is being made and will reach you by email."}
        </Text>
      </div>
      <CallFacts
        type={booking.type}
        host={booking.host}
        at={{ start: booking.start, timeZone: booking.timezone }}
      />
      {booking.calendar && <AddToCalendar calendar={booking.calendar} token={booking.token} />}
      <Text variant="caption">
        Need another time?{" "}
        <Link
          href={`/book/manage#${booking.token}`}
          prefetch={false}
          className="text-foreground hover:text-accent underline underline-offset-4"
        >
          Move or cancel the call
        </Link>
      </Text>
    </div>
  );
}
