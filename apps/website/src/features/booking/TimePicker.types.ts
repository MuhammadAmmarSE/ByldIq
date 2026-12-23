import type { BookingTimes } from "@/services/booking";

export interface TimePickerProps {
  /** Names these times in the cache: `["discovery-call"]`. See `useResetTimes`. */
  scope: readonly string[];
  /** Reads the free times between two days (`YYYY-MM-DD`). */
  load: (from: string, to: string) => Promise<BookingTimes>;
  timeZone: string;
  onTimeZoneChange: (timeZone: string) => void;
  /** The chosen time, as the ISO string `load` answered with. */
  value?: string;
  /** Opens on this time's day without choosing it, e.g. the one just lost. */
  near?: string;
  onPick: (start: string) => void;
}

export interface MonthGridProps {
  month: string;
  /** `id` of the heading that names the month. */
  labelledBy: string;
  today: string;
  day: string;
  loading: boolean;
  /** How many times each day has free. */
  counts: ReadonlyMap<string, number>;
  /** Whether the month may be shown: not in the past, not beyond the last day. */
  canShow: (month: string) => boolean;
  onMonthChange: (month: string) => void;
  onPick: (day: string) => void;
}

export interface TimeZoneSelectProps {
  id: string;
  value: string;
  onChange: (timeZone: string) => void;
}
