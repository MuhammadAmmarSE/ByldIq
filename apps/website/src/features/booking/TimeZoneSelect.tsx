"use client";

import { useMemo, useState } from "react";

import { zoneGroups } from "./time";
import type { TimeZoneSelectProps } from "./TimePicker.types";

/**
 * A native `<select>`: there are over 400 time zones, and the phone's own
 * picker, grouping and type-to-find handle that better than a custom list.
 */
export function TimeZoneSelect({ id, value, onChange }: TimeZoneSelectProps) {
  const [now] = useState(() => Date.now());
  const groups = useMemo(() => zoneGroups(now, value), [now, value]);

  return (
    <select
      id={id}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="border-border bg-surface text-foreground h-11 w-full rounded-md border px-3 text-sm"
    >
      {groups.map((group) => (
        <optgroup key={group.region} label={group.region}>
          {group.zones.map((zone) => (
            <option key={zone.value} value={zone.value}>
              {zone.label}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}
