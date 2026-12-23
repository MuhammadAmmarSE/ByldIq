/**
 * Dates and times for picking a call. The booking service answers with
 * instants in UTC; visitors read them in a time zone of their choice. A day
 * is `YYYY-MM-DD` and a month `YYYY-MM` on that zone's calendar.
 */

const LOCALE = "en-US";
const DAY_MS = 86_400_000;

const formats = new Map<string, Intl.DateTimeFormat>();
function format(key: string, options: Intl.DateTimeFormatOptions) {
  let found = formats.get(key);
  if (!found) {
    found = new Intl.DateTimeFormat(LOCALE, options);
    formats.set(key, found);
  }
  return found;
}

const part = (parts: Intl.DateTimeFormatPart[], type: Intl.DateTimeFormatPartTypes) =>
  parts.find((item) => item.type === type)?.value ?? "";

/** 9:00 AM or 09:00, whichever this device uses. */
let twelveHour: boolean | undefined;
function usesTwelveHours() {
  twelveHour ??=
    new Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions().hour12 !== false;
  return twelveHour;
}

export function localTimeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

export function dayOf(at: string | number, timeZone: string) {
  const parts = format(`day|${timeZone}`, {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(at));
  return `${part(parts, "year")}-${part(parts, "month")}-${part(parts, "day")}`;
}

export function timeText(at: string | number, timeZone: string) {
  const hour12 = usesTwelveHours();
  return format(`time|${timeZone}|${hour12}`, {
    timeZone,
    hour: hour12 ? "numeric" : "2-digit",
    minute: "2-digit",
    hour12,
  })
    .format(new Date(at))
    .replace(/\u202f/g, " ");
}

export function longDay(at: string | number, timeZone: string) {
  return format(`long|${timeZone}`, {
    timeZone,
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(at));
}

export function zoneShort(at: string | number, timeZone: string) {
  const parts = format(`zone-short|${timeZone}`, { timeZone, timeZoneName: "short" }).formatToParts(
    new Date(at),
  );
  return part(parts, "timeZoneName") || timeZone;
}

export function cityOf(timeZone: string) {
  return timeZone.split("/").slice(1).join(", ").replace(/_/g, " ") || timeZone;
}

/** "Eastern Standard Time", or the city where the browser only knows an offset. */
export function zoneLong(at: string | number, timeZone: string) {
  const parts = format(`zone-long|${timeZone}`, { timeZone, timeZoneName: "long" }).formatToParts(
    new Date(at),
  );
  const name = part(parts, "timeZoneName");
  return !name || /^(GMT|UTC)[+-]/.test(name) ? `${cityOf(timeZone)} time` : name;
}

/** Noon in UTC: that calendar day, whatever the zone it is written for. */
const noon = (day: string) => new Date(`${day}T12:00:00Z`);

export const dayName = (day: string) =>
  format("day-name", {
    timeZone: "UTC",
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(noon(day));

export const monthName = (month: string) =>
  format("month-name", { timeZone: "UTC", month: "long", year: "numeric" }).format(
    noon(`${month}-01`),
  );

export const addDays = (day: string, count: number) =>
  new Date(noon(day).getTime() + count * DAY_MS).toISOString().slice(0, 10);

export function addMonths(month: string, count: number) {
  const [year = 0, number = 1] = month.split("-").map(Number);
  return new Date(Date.UTC(year, number - 1 + count, 1)).toISOString().slice(0, 7);
}

export const monthEnd = (month: string) => addDays(`${addMonths(month, 1)}-01`, -1);

/** 0 (Sunday) where the visitor's language starts the week there, else 1 (Monday). */
export function weekStart(language = navigator.language) {
  return /^(en-(US|CA|IN|PK|PH|ZA)|en$|he|ja|ko|pt-BR|ur|hi)/i.test(language) ? 0 : 1;
}

export function weekDays(start: number) {
  return Array.from({ length: 7 }, (_, index) => {
    // 1 January 2023 was a Sunday.
    const date = noon(`2023-01-0${((start + index) % 7) + 1}`);
    return {
      short: format("weekday-short", { timeZone: "UTC", weekday: "short" }).format(date),
      long: format("weekday-long", { timeZone: "UTC", weekday: "long" }).format(date),
    };
  });
}

/** The weeks of a month. Places outside it are `null`. */
export function weeksOf(month: string, start: number): (string | null)[][] {
  const lead = (noon(`${month}-01`).getUTCDay() - start + 7) % 7;
  const count = Number(monthEnd(month).slice(8));
  const cells: (string | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from(
      { length: count },
      (_, index) => `${month}-${String(index + 1).padStart(2, "0")}`,
    ),
  ];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, index) =>
    cells.slice(index * 7, index * 7 + 7),
  );
}

export interface ZoneGroup {
  region: string;
  zones: { value: string; label: string }[];
}

/** Every time zone this browser knows, by region, with what the clock there says now. */
export function zoneGroups(now: number, selected: string): ZoneGroup[] {
  const zones = [...new Set([selected, ...Intl.supportedValuesOf("timeZone"), "UTC"])].sort();
  const groups = new Map<string, ZoneGroup>();
  for (const value of zones) {
    const region = value.includes("/") ? (value.split("/")[0] ?? "Other") : "Other";
    const group = groups.get(region) ?? { region, zones: [] };
    group.zones.push({ value, label: `${cityOf(value)} (${timeText(now, value)})` });
    groups.set(region, group);
  }
  return [...groups.values()];
}
