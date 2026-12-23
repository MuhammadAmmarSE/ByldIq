import { describe, expect, it } from "vitest";

import {
  addMonths,
  dayOf,
  longDay,
  monthEnd,
  timeText,
  weeksOf,
  weekStart,
  zoneGroups,
  zoneLong,
  zoneShort,
} from "./time";

describe("days and times in a zone", () => {
  it("puts an instant on the visitor's own day", () => {
    const at = "2027-01-04T03:30:00.000Z";
    expect(dayOf(at, "America/New_York")).toBe("2027-01-03");
    expect(dayOf(at, "Asia/Karachi")).toBe("2027-01-04");
    expect(longDay(at, "America/New_York")).toBe("Sunday, January 3, 2027");
    expect(timeText(at, "America/New_York")).toBe("10:30 PM");
  });

  it("tells apart the hour that repeats when the clocks go back", () => {
    const [first, second] = ["2026-11-01T05:30:00Z", "2026-11-01T06:30:00Z"];
    expect(timeText(first, "America/New_York")).toBe(timeText(second, "America/New_York"));
    expect(zoneShort(first, "America/New_York")).toBe("EDT");
    expect(zoneShort(second, "America/New_York")).toBe("EST");
  });

  it("names a zone, or its city where there is only an offset", () => {
    expect(zoneLong("2027-01-04T12:00:00Z", "America/New_York")).toBe("Eastern Standard Time");
    expect(zoneLong("2027-01-04T12:00:00Z", "America/Sao_Paulo")).toMatch(/time$/i);
  });
});

describe("months", () => {
  it("crosses years and knows leap days", () => {
    expect(addMonths("2026-12", 1)).toBe("2027-01");
    expect(addMonths("2027-01", -1)).toBe("2026-12");
    expect(monthEnd("2028-02")).toBe("2028-02-29");
    expect(monthEnd("2027-02")).toBe("2027-02-28");
  });

  it.each([0, 1])("lays a month out in whole weeks, starting on day %i", (start) => {
    const weeks = weeksOf("2027-01", start);
    expect(weeks.every((week) => week.length === 7)).toBe(true);
    expect(weeks.flat().filter(Boolean)).toHaveLength(31);
    // 1 January 2027 is a Friday.
    expect(weeks[0]?.indexOf("2027-01-01")).toBe(start === 0 ? 5 : 4);
  });

  it("starts the week where the visitor's language does", () => {
    expect(weekStart("en-US")).toBe(0);
    expect(weekStart("en-GB")).toBe(1);
    expect(weekStart("de-DE")).toBe(1);
  });
});

it("lists every zone once, the chosen one included", () => {
  const values = zoneGroups(Date.now(), "Asia/Karachi").flatMap(({ zones }) =>
    zones.map(({ value }) => value),
  );
  expect(values).toContain("Asia/Karachi");
  expect(values).toContain("UTC");
  expect(new Set(values).size).toBe(values.length);
});
