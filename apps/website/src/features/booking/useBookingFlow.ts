"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { usePathname } from "next/navigation";

import { useAnalytics } from "@/providers/AnalyticsProvider";
import { bookingClient, BookingError } from "@/services/booking";

import "./analytics";

import type { BookingValues, FieldProblem } from "./BookingForm.types";
import type { BookingWidgetProps } from "./BookingWidget.types";
import { randomId, visitReferral } from "./referral";
import { localTimeZone } from "./time";
import { useResetTimes } from "./useFreeTimes";

const FORM_FIELDS = /^(name|email|guests|answers\..+)$/;

/** Kind of call → time → details → booked, and what happens when a step can't go through. */
export function useBookingFlow({ site, only }: Pick<BookingWidgetProps, "site" | "only">) {
  const analytics = useAnalytics();
  const page = usePathname();
  const resetTimes = useResetTimes();

  const isOffered = site.types.some(({ slug }) => slug === only);
  const [slug, setSlug] = useState(() =>
    isOffered ? only : site.types.length === 1 ? site.types[0]?.slug : undefined,
  );
  const type = site.types.find((item) => item.slug === slug);

  const [chosenZone, setTimeZone] = useState<string>();
  const timeZone = chosenZone ?? localTimeZone();
  const [start, setStart] = useState<string>();
  /** The last time picked, so the calendar opens on that day again. */
  const [near, setNear] = useState<string>();
  const [values, setValues] = useState<BookingValues>({});
  const [note, setNote] = useState(
    only && !isOffered ? "That kind of call isn't offered any more. Here's what you can book." : "",
  );
  const [closed, setClosed] = useState(false);

  const openedAt = useRef<number>(undefined);
  const requestId = useRef<string>(undefined);

  function tell(name: "opened" | "picked", kind: string) {
    const referral = visitReferral();
    if (referral) void bookingClient.step(name, kind, page, referral);
  }

  const seen = useRef<string>(undefined);
  useEffect(() => {
    if (!slug || seen.current === slug) return;
    seen.current = slug;
    tell("opened", slug);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once for each kind of call
  }, [slug]);

  const booking = useMutation({
    mutationFn: () => {
      const answers = Object.fromEntries(
        Object.entries(values)
          .filter(([field]) => field.startsWith("answers."))
          .map(([field, value]) => [field.slice("answers.".length), value]),
      );
      requestId.current ??= randomId();
      return bookingClient.book(slug ?? "", {
        start: start ?? "",
        timezone: timeZone,
        name: values.name ?? "",
        email: values.email ?? "",
        guests: values.guests ?? "",
        trap: values.trap ?? "",
        answers,
        requestId: requestId.current,
        openFor: Date.now() - (openedAt.current ?? Date.now()),
        page,
        referral: visitReferral(),
      });
    },
    onSuccess: () => {
      requestId.current = undefined;
      analytics.track("booking_completed", { type: slug ?? "", page });
      void resetTimes();
    },
    onError: (error) => {
      if (!(error instanceof BookingError)) return;
      if (error.code === "SLOT_TAKEN" || error.field === "start") {
        // Back to the times, with everything they typed kept.
        setNote(error.message);
        setStart(undefined);
        void resetTimes();
      } else if (error.code === "CLOSED") {
        setClosed(true);
      }
    },
  });

  const { error } = booking;
  const field = error instanceof BookingError ? error.field : undefined;
  const problem: FieldProblem | undefined = error
    ? { text: error.message, field: field && FORM_FIELDS.test(field) ? field : undefined }
    : undefined;

  return {
    type,
    timeZone,
    setTimeZone,
    start,
    near,
    values,
    note,
    closed,
    problem,
    busy: booking.isPending,
    booked: booking.data,
    hasOtherTypes: site.types.length > 1 && !isOffered,
    chooseType: (next: string | undefined) => {
      setSlug(next);
      setNear(undefined);
      setNote("");
    },
    pickTime: (time: string) => {
      setStart(time);
      setNear(time);
      setNote("");
      booking.reset();
      openedAt.current ??= Date.now();
      analytics.track("booking_time_picked", { type: slug ?? "", page });
      if (slug) tell("picked", slug);
    },
    changeTime: () => setStart(undefined),
    setValue: (name: string, value: string) =>
      setValues((current) => ({ ...current, [name]: value })),
    book: () => booking.mutate(),
  };
}
