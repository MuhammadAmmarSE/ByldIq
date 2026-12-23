"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import type { BookingTimes } from "@/services/booking";

import { addMonths, dayOf, monthEnd } from "./time";
import type { TimePickerProps } from "./TimePicker.types";

const KEY = "booking-times";

/** Forgets the times already read, so the calendar reads them again: one was just taken. */
export function useResetTimes() {
  const queryClient = useQueryClient();
  return useCallback(() => queryClient.resetQueries({ queryKey: [KEY] }), [queryClient]);
}

type Options = Pick<TimePickerProps, "scope" | "load" | "timeZone"> & { opensAt?: string };

/** One month of free times, by day in the visitor's time zone. */
export function useFreeTimes({ scope, load, timeZone, opensAt }: Options) {
  const today = dayOf(Date.now(), timeZone);
  const thisMonth = today.slice(0, 7);
  const [month, setMonth] = useState(() =>
    opensAt ? dayOf(opensAt, timeZone).slice(0, 7) : thisMonth,
  );
  const chosen = useRef(Boolean(opensAt));

  const queryClient = useQueryClient();
  const { data, error, isPending, refetch } = useQuery({
    queryKey: [KEY, ...scope, month],
    queryFn: () => load(`${month}-01`, monthEnd(month)),
    // Other people book too: anything older than this is read again on return.
    staleTime: 30_000,
    retry: false,
  });

  const byDay = useMemo(() => {
    const days = new Map<string, string[]>();
    for (const slot of data?.slots ?? []) {
      const day = dayOf(slot, timeZone);
      days.set(day, [...(days.get(day) ?? []), slot]);
    }
    return days;
  }, [data, timeZone]);

  // Any month already read knows it, so the arrows don't blink while one loads.
  const lastMonth = (
    data ??
    queryClient
      .getQueriesData<BookingTimes>({ queryKey: [KEY, ...scope] })
      .find(([, answer]) => answer)?.[1]
  )?.last_day.slice(0, 7);
  const isEmpty = Boolean(data) && ![...byDay.keys()].some((day) => day.startsWith(month));
  const canShow = (other: string) => other >= thisMonth && (!lastMonth || other <= lastMonth);
  const hasNext = !lastMonth || month < lastMonth;

  // Nothing left this month when the page opens: go to the first month with times.
  useEffect(() => {
    if (isEmpty && hasNext && !chosen.current) setMonth(addMonths(month, 1));
  }, [isEmpty, hasNext, month]);

  return {
    today,
    month,
    showMonth: (next: string) => {
      if (!canShow(next)) return;
      chosen.current = true;
      setMonth(next);
    },
    canShow,
    byDay,
    isEmpty,
    isPending,
    error,
    refetch,
  };
}
