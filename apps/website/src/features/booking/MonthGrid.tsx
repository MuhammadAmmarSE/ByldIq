"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";

import { cn } from "@/utils/cn";

import { addDays, addMonths, dayName, weekDays, weekStart, weeksOf } from "./time";
import type { MonthGridProps } from "./TimePicker.types";

/**
 * A month of days as an ARIA grid with one tab stop. Arrows move by day and
 * week, Home and End to the ends of a week, Page Up and Page Down by month.
 */
export function MonthGrid({
  month,
  labelledBy,
  today,
  day,
  loading,
  counts,
  canShow,
  onMonthChange,
  onPick,
}: MonthGridProps) {
  const [start] = useState(() => weekStart());
  const weeks = useMemo(() => weeksOf(month, start), [month, start]);
  const [focusDay, setFocusDay] = useState("");
  const shouldFocus = useRef(false);
  const grid = useRef<HTMLTableElement>(null);

  const firstFree = [...counts.keys()].filter((item) => item.startsWith(month)).sort()[0];
  const tabStop =
    [focusDay, day].find((item) => item.startsWith(month)) ?? firstFree ?? `${month}-01`;

  useEffect(() => {
    if (!shouldFocus.current) return;
    shouldFocus.current = false;
    grid.current?.querySelector<HTMLButtonElement>(`[data-day="${focusDay}"]`)?.focus();
  }, [focusDay, month]);

  function handleKeyDown(event: KeyboardEvent, from: string) {
    const column = weeks.find((week) => week.includes(from))?.indexOf(from) ?? 0;
    const target = {
      ArrowLeft: addDays(from, -1),
      ArrowRight: addDays(from, 1),
      ArrowUp: addDays(from, -7),
      ArrowDown: addDays(from, 7),
      Home: addDays(from, -column),
      End: addDays(from, 6 - column),
      PageUp: `${addMonths(month, -1)}-01`,
      PageDown: `${addMonths(month, 1)}-01`,
    }[event.key];
    if (!target) return;
    event.preventDefault();
    const targetMonth = target.slice(0, 7);
    if (!canShow(targetMonth)) return;
    shouldFocus.current = true;
    setFocusDay(target);
    if (targetMonth !== month) onMonthChange(targetMonth);
  }

  return (
    <table
      ref={grid}
      role="grid"
      aria-labelledby={labelledBy}
      aria-busy={loading}
      className="w-full table-fixed"
    >
      <thead>
        <tr>
          {weekDays(start).map((weekDay) => (
            <th
              key={weekDay.long}
              scope="col"
              abbr={weekDay.long}
              className="text-muted pb-2 text-xs font-medium"
            >
              {weekDay.short}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeks.map((week, index) => (
          <tr key={index}>
            {week.map((item, column) => {
              if (!item) return <td key={column} />;
              const count = counts.get(item) ?? 0;
              const selected = item === day;
              const status = loading
                ? "loading"
                : count
                  ? `${count} time${count === 1 ? "" : "s"} free`
                  : "no times";
              return (
                <td key={column} role="gridcell" aria-selected={selected} className="p-0.5">
                  <button
                    type="button"
                    data-day={item}
                    tabIndex={item === tabStop ? 0 : -1}
                    aria-disabled={!count}
                    aria-label={`${dayName(item)}, ${status}`}
                    onKeyDown={(event) => handleKeyDown(event, item)}
                    onClick={() => {
                      if (!count) return;
                      setFocusDay(item);
                      onPick(item);
                    }}
                    className={cn(
                      "mx-auto flex aspect-square w-full max-w-11 items-center justify-center rounded-md text-sm tabular-nums transition-colors",
                      count
                        ? "bg-accent/10 text-foreground hover:bg-accent/20 font-semibold"
                        : "text-muted cursor-default",
                      loading && "opacity-50",
                      item === today && "underline decoration-2 underline-offset-4",
                      selected && "bg-accent text-accent-foreground hover:bg-accent",
                    )}
                  >
                    {Number(item.slice(8))}
                  </button>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
