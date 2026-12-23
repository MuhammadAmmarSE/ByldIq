"use client";

import { useMutation } from "@tanstack/react-query";
import { useId, useState } from "react";

import { Alert } from "@/components/Alert";
import { Button } from "@/components/Button";
import { Heading } from "@/components/Heading";
import { Label } from "@/components/Label";
import { Text } from "@/components/Text";
import { Textarea } from "@/components/Textarea";
import { useAnalytics } from "@/providers/AnalyticsProvider";
import { bookingClient, BookingError } from "@/services/booking";

import "./analytics";

import type { CancelCallProps } from "./ManageCall.types";
import { longDay, timeText } from "./time";

export function CancelCall({
  booking,
  token,
  headingRef,
  onCancelled,
  onBack,
  onTooLate,
}: CancelCallProps) {
  const id = useId();
  const analytics = useAnalytics();
  const [reason, setReason] = useState("");

  const cancel = useMutation({
    mutationFn: () => bookingClient.cancel(token, reason.trim()),
    onSuccess: (cancelled) => {
      analytics.track("booking_cancelled", { type: booking.type.slug });
      onCancelled(cancelled);
    },
    onError: (error) => {
      if (error instanceof BookingError && error.code === "TOO_LATE") onTooLate();
    },
  });

  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        cancel.mutate();
      }}
    >
      <div className="space-y-2">
        <Heading variant="h5" as="h2" ref={headingRef} tabIndex={-1}>
          Cancel this call?
        </Heading>
        <Text className="text-muted">
          {booking.type.name}, {longDay(booking.start, booking.timezone)},{" "}
          {timeText(booking.start, booking.timezone)}
        </Text>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={id}>
          Would you like to tell us why?
          <span className="text-muted font-normal"> (optional)</span>
        </Label>
        <Textarea
          id={id}
          rows={3}
          maxLength={500}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
      </div>
      {cancel.error && <Alert variant="danger" title={cancel.error.message} />}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="destructive" loading={cancel.isPending}>
          Cancel the call
        </Button>
        <Button variant="outline" onClick={onBack} type="button">
          Keep it
        </Button>
      </div>
    </form>
  );
}
