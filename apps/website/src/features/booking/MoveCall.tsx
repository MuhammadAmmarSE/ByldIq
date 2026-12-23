"use client";

import { useMutation } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";

import { Alert } from "@/components/Alert";
import { Button } from "@/components/Button";
import { Heading } from "@/components/Heading";
import { Text } from "@/components/Text";
import { useAnalytics } from "@/providers/AnalyticsProvider";
import { bookingClient, BookingError } from "@/services/booking";

import "./analytics";

import type { MoveCallProps } from "./ManageCall.types";
import { dayName, dayOf, longDay, timeText, zoneShort } from "./time";
import { TimePicker } from "./TimePicker";
import { useResetTimes } from "./useFreeTimes";

export function MoveCall({
  booking,
  token,
  headingRef,
  onMoved,
  onBack,
  onTooLate,
}: MoveCallProps) {
  const analytics = useAnalytics();
  const resetTimes = useResetTimes();
  const [timeZone, setTimeZone] = useState(booking.timezone);
  const [start, setStart] = useState<string>();

  const move = useMutation({
    mutationFn: (time: string) => bookingClient.move(token, time, timeZone),
    onSuccess: (moved) => {
      analytics.track("booking_moved", { type: booking.type.slug });
      void resetTimes();
      onMoved(moved);
    },
    onError: (error) => {
      if (!(error instanceof BookingError)) return;
      if (error.code === "SLOT_TAKEN") {
        setStart(undefined);
        void resetTimes();
      } else if (error.code === "TOO_LATE") {
        onTooLate();
      }
    },
  });

  return (
    <>
      <div className="space-y-3">
        <Button variant="link" iconLeft={ArrowLeft} onClick={onBack}>
          Keep the time
        </Button>
        <Heading variant="h5" as="h2" ref={headingRef} tabIndex={-1}>
          Choose a new time
        </Heading>
        <Text className="text-muted">
          Now: {longDay(booking.start, timeZone)}, {timeText(booking.start, timeZone)}{" "}
          {zoneShort(booking.start, timeZone)}
        </Text>
      </div>
      {move.error && <Alert variant="danger" title={move.error.message} />}
      <TimePicker
        scope={["mine", booking.start]}
        load={(from, to) => bookingClient.myTimes(token, from, to)}
        timeZone={timeZone}
        onTimeZoneChange={setTimeZone}
        value={start ?? ""}
        near={booking.start}
        onPick={(time) => {
          setStart(time);
          move.reset();
        }}
      />
      <div aria-live="polite">
        {start && (
          <Button
            size="lg"
            className="h-auto min-h-12 w-full shrink py-2 whitespace-normal sm:w-auto"
            loading={move.isPending}
            onClick={() => move.mutate(start)}
          >
            Move it to {dayName(dayOf(start, timeZone))}, {timeText(start, timeZone)}
          </Button>
        )}
      </div>
    </>
  );
}
