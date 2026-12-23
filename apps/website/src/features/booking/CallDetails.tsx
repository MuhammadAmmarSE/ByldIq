"use client";

import Link from "next/link";

import { Button } from "@/components/Button";
import { Heading } from "@/components/Heading";
import { Text } from "@/components/Text";

import { AddToCalendar } from "./AddToCalendar";
import { CallFacts } from "./CallFacts";
import type { CallDetailsProps } from "./ManageCall.types";

export function CallDetails({ booking, token, headingRef, onMove, onCancel }: CallDetailsProps) {
  const cancelled = booking.status === "cancelled";
  const title = cancelled
    ? "This call is canceled"
    : booking.over
      ? "This call has taken place"
      : booking.type.name;

  return (
    <>
      <Heading variant="h5" as="h2" ref={headingRef} tabIndex={-1}>
        {title}
      </Heading>
      <CallFacts
        type={booking.type}
        host={booking.host}
        at={{ start: booking.start, timeZone: booking.timezone }}
      />
      {cancelled && booking.cancelled_by === "host" && (
        <Text>
          {booking.cancel_reason
            ? `We had to cancel it: ${booking.cancel_reason}`
            : "We had to cancel it. We're sorry about that."}
        </Text>
      )}

      {cancelled || booking.over ? (
        <Button asChild>
          <Link href="/book">{cancelled ? "Choose another time" : "Book another call"}</Link>
        </Button>
      ) : (
        <>
          {booking.join_url ? (
            <Button asChild size="lg">
              <a href={booking.join_url} target="_blank" rel="noopener noreferrer">
                Join the call
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </Button>
          ) : (
            booking.type.place === "google_meet" && (
              <Text className="text-muted">
                Your meeting link is being made and will show here in a moment.
              </Text>
            )
          )}
          {booking.calendar && <AddToCalendar calendar={booking.calendar} token={token} />}
          {booking.can_change ? (
            <div className="border-border flex flex-wrap gap-2 border-t pt-6">
              <Button variant="secondary" onClick={onMove}>
                Move the call
              </Button>
              <Button variant="ghost" onClick={onCancel}>
                Cancel the call
              </Button>
            </div>
          ) : (
            <Text className="text-muted">
              It&apos;s too close to the call to change it here. Email{" "}
              <a
                href={`mailto:${booking.email}`}
                className="text-foreground underline underline-offset-4"
              >
                {booking.email}
              </a>{" "}
              and we&apos;ll sort it out together.
            </Text>
          )}
        </>
      )}
    </>
  );
}
