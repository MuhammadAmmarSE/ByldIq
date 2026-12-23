"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useId, useMemo, useRef, useState } from "react";

import { Button } from "@/components/Button";
import { Heading } from "@/components/Heading";
import { Label } from "@/components/Label";
import { Text } from "@/components/Text";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/utils/cn";

import { MonthGrid } from "./MonthGrid";
import { addMonths, dayName, dayOf, monthName, timeText, zoneShort } from "./time";
import type { TimePickerProps } from "./TimePicker.types";
import { TimeZoneSelect } from "./TimeZoneSelect";
import { useFreeTimes } from "./useFreeTimes";

/** A month of days, then the free times of the chosen one, in the visitor's time zone. */
export function TimePicker({
  scope,
  load,
  timeZone,
  onTimeZoneChange,
  value,
  near,
  onPick,
}: TimePickerProps) {
  const id = useId();
  const opensAt = value || near;
  const { today, month, showMonth, canShow, byDay, isEmpty, isPending, error, refetch } =
    useFreeTimes({ scope, load, timeZone, opensAt });
  const [day, setDay] = useState(() => (opensAt ? dayOf(opensAt, timeZone) : ""));
  const timesHeading = useRef<HTMLHeadingElement>(null);
  const reducedMotion = useReducedMotion();

  const counts = useMemo(
    () => new Map([...byDay].map(([item, slots]) => [item, slots.length])),
    [byDay],
  );
  const times = byDay.get(day) ?? [];
  const labels = times.map((time) => timeText(time, timeZone));
  const next = addMonths(month, 1);

  function pickDay(picked: string) {
    setDay(picked);
    // On a phone the times sit below the calendar: bring them into view.
    requestAnimationFrame(() => {
      const heading = timesHeading.current;
      const top = heading?.getBoundingClientRect().top ?? 0;
      if (top > window.innerHeight - 160) {
        heading?.scrollIntoView({
          block: "center",
          behavior: reducedMotion ? "auto" : "smooth",
        });
      }
    });
  }

  return (
    <div className={cn("grid gap-8", day && "md:grid-cols-[minmax(0,28rem)_minmax(0,14rem)]")}>
      <div className="w-full max-w-md space-y-4 max-md:mx-auto">
        <div className="flex items-center gap-1">
          <Heading
            variant="h5"
            as="h3"
            id={`${id}-month`}
            aria-live="polite"
            className="mr-auto text-base"
          >
            {monthName(month)}
          </Heading>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Previous month"
            disabled={!canShow(addMonths(month, -1))}
            onClick={() => showMonth(addMonths(month, -1))}
            iconLeft={ChevronLeft}
          />
          <Button
            variant="ghost"
            size="icon"
            aria-label="Next month"
            disabled={!canShow(next)}
            onClick={() => showMonth(next)}
            iconLeft={ChevronRight}
          />
        </div>

        <MonthGrid
          month={month}
          labelledBy={`${id}-month`}
          today={today}
          day={day}
          loading={isPending}
          counts={counts}
          canShow={canShow}
          onMonthChange={showMonth}
          onPick={pickDay}
        />

        <div aria-live="polite">
          {error ? (
            <Text variant="caption" className="text-foreground">
              {error.message}{" "}
              <Button variant="link" onClick={() => refetch()}>
                Try again
              </Button>
            </Text>
          ) : (
            isEmpty && (
              <Text variant="caption">
                No times left this month.{" "}
                {canShow(next) && (
                  <Button variant="link" onClick={() => showMonth(next)}>
                    See {monthName(next)}
                  </Button>
                )}
              </Text>
            )
          )}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-zone`}>Time zone</Label>
          <TimeZoneSelect id={`${id}-zone`} value={timeZone} onChange={onTimeZoneChange} />
        </div>
      </div>

      {day && (
        <div className="space-y-4">
          <Heading variant="h5" as="h3" ref={timesHeading} className="text-base md:leading-10">
            {dayName(day)}
          </Heading>
          {times.length > 0 ? (
            <ul
              aria-label={`Free times on ${dayName(day)}`}
              className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:max-h-96 md:grid-cols-1 md:overflow-y-auto md:p-1"
            >
              {times.map((time, index) => (
                <li key={time}>
                  <Button
                    variant={time === value ? "primary" : "outline"}
                    aria-pressed={value === undefined ? undefined : time === value}
                    className="h-11 w-full tabular-nums"
                    onClick={() => onPick(time)}
                  >
                    {labels[index]}
                    {/* The hour that repeats when clocks go back reads the same twice. */}
                    {labels.indexOf(labels[index] ?? "") !==
                      labels.lastIndexOf(labels[index] ?? "") && (
                      <span className="text-xs">{zoneShort(time, timeZone)}</span>
                    )}
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <Text variant="caption">
              {isPending ? "Loading times…" : "No times on this day any more. Choose another day."}
            </Text>
          )}
        </div>
      )}
    </div>
  );
}
