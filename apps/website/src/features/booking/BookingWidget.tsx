"use client";

import { ArrowLeft } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";

import { Alert } from "@/components/Alert";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Heading } from "@/components/Heading";
import { Text } from "@/components/Text";
import { bookingClient } from "@/services/booking";
import { cn } from "@/utils/cn";
import { mailto } from "@/utils/mailto";

import { BookingConfirmation } from "./BookingConfirmation";
import { BookingForm } from "./BookingForm";
import type { BookingWidgetProps } from "./BookingWidget.types";
import { CallFacts } from "./CallFacts";
import { NOT_RECORDED } from "./privacy";
import { timeText } from "./time";
import { TimePickerSkeleton } from "./TimePickerSkeleton";
import { useBookingFlow } from "./useBookingFlow";

// In the browser only: the days and times depend on the visitor's clock.
const TimePicker = dynamic(() => import("./TimePicker").then((mod) => mod.TimePicker), {
  ssr: false,
  loading: TimePickerSkeleton,
});

/** Choose a time, tell us about the call, booked. All of it on one card. */
export function BookingWidget({ site, only, className }: BookingWidgetProps) {
  const flow = useBookingFlow({ site, only });
  const { type, start, timeZone } = flow;

  // Each step replaces the last, so the reading position moves with it.
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const step = `${type?.slug ?? ""}|${start ? "details" : "time"}`;
  const lastStep = useRef(step);
  useEffect(() => {
    if (lastStep.current === step) return;
    lastStep.current = step;
    stepHeading.current?.focus();
  }, [step]);

  const cardClass = cn(NOT_RECORDED.className, "overflow-hidden", className);

  if (flow.closed) {
    return (
      <Alert title="Online booking isn't open right now" className={className}>
        <a href={mailto({ subject: "Booking a call" })} className="underline underline-offset-4">
          Email us a few times that suit you
        </a>{" "}
        and we&apos;ll reply to confirm one.
      </Alert>
    );
  }

  if (flow.booked) {
    return (
      <Card {...NOT_RECORDED} className={cardClass}>
        <BookingConfirmation booking={flow.booked} />
      </Card>
    );
  }

  if (!type) {
    return (
      <Card {...NOT_RECORDED} className={cn(cardClass, "space-y-4 p-6")}>
        {flow.note && <Alert title={flow.note} />}
        <Heading variant="h5" as="h2" ref={stepHeading} tabIndex={-1}>
          What would you like to talk about?
        </Heading>
        <ul className="grid gap-3 md:grid-cols-2">
          {site.types.map((item) => (
            <li key={item.slug}>
              <button
                type="button"
                onClick={() => flow.chooseType(item.slug)}
                className="border-border hover:border-accent hover:bg-surface-raised h-full w-full space-y-1 rounded-lg border p-5 text-left transition-colors"
              >
                <span className="text-foreground block font-medium">{item.name}</span>
                <span className="text-muted block text-sm">
                  {item.minutes} minutes, {item.place_text}
                </span>
                {item.description && (
                  <span className="text-foreground block text-sm">{item.description}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </Card>
    );
  }

  return (
    <Card {...NOT_RECORDED} className={cardClass}>
      <div className="grid lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
        <div className="border-border space-y-5 border-b p-4 sm:p-6 lg:border-r lg:border-b-0">
          {start ? (
            <Button variant="link" iconLeft={ArrowLeft} onClick={flow.changeTime}>
              Change the time
            </Button>
          ) : (
            flow.hasOtherTypes && (
              <Button
                variant="link"
                iconLeft={ArrowLeft}
                onClick={() => flow.chooseType(undefined)}
              >
                All kinds of call
              </Button>
            )
          )}
          <Heading variant="h5" as="h2">
            {type.name}
          </Heading>
          <CallFacts type={type} host={site.host} at={start ? { start, timeZone } : undefined} />
          {type.description && (
            <Text variant="caption" className="whitespace-pre-line">
              {type.description}
            </Text>
          )}
          {!start && type.agenda.length > 0 && (
            <div className="space-y-2">
              <Heading variant="h6" as="h3" className="text-sm">
                What we&apos;ll cover
              </Heading>
              <ul className="text-muted list-outside list-disc space-y-1 pl-4 text-sm">
                {type.agenda.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="space-y-6 p-4 sm:p-6">
          <Heading variant="h6" as="h3" ref={stepHeading} tabIndex={-1}>
            {start ? "Your details" : "Choose a day and a time"}
          </Heading>
          {start ? (
            <BookingForm
              type={type}
              values={flow.values}
              onChange={flow.setValue}
              onSubmit={flow.book}
              submitLabel={flow.busy ? "Booking your call" : `Book ${timeText(start, timeZone)}`}
              busy={flow.busy}
              problem={flow.problem}
            />
          ) : (
            <>
              {flow.note && <Alert variant="warning" title={flow.note} />}
              <TimePicker
                key={type.slug}
                scope={[type.slug]}
                load={(from, to) => bookingClient.times(type.slug, from, to)}
                timeZone={timeZone}
                onTimeZoneChange={flow.setTimeZone}
                near={flow.near}
                onPick={flow.pickTime}
              />
              <noscript>
                Choosing a time here needs JavaScript. You can{" "}
                <a href={mailto({ subject: "Booking a call" })}>email us</a> instead.
              </noscript>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
