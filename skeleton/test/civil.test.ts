import { describe, it, expect } from "vitest";
import * as fc from "fast-check";
import {
  toDays,
  fromDays,
  addDays,
  addMonthsClamped,
  diffDays,
  weekday,
} from "../src/core/civil";

describe("S1: Civil round-trip", () => {
  it("fromDays(toDays(d)) = d for all valid dates", () => {
    fc.assert(
      fc.property(
        fc.tuple(
          fc.integer({ min: 1970, max: 2100 }),
          fc.integer({ min: 1, max: 12 }),
          fc.integer({ min: 1, max: 28 })
        ),
        ([year, month, day]) => {
          const date = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const roundTrip = fromDays(toDays(date));
          expect(roundTrip).toBe(date);
        }
      )
    );
  });

  it("toDays is strictly increasing", () => {
    fc.assert(
      fc.property(
        fc.tuple(
          fc.integer({ min: 1970, max: 2099 }),
          fc.integer({ min: 1, max: 12 }),
          fc.integer({ min: 1, max: 28 }),
          fc.integer({ min: 1, max: 100 })
        ),
        ([year, month, day, daysToAdd]) => {
          const date = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const nextDate = addDays(date, daysToAdd);
          expect(toDays(nextDate)).toBeGreaterThan(toDays(date));
        }
      )
    );
  });
});

describe("S2: Month clamping", () => {
  it("addMonthsClamped produces valid dates", () => {
    fc.assert(
      fc.property(
        fc.tuple(
          fc.integer({ min: 1970, max: 2100 }),
          fc.integer({ min: 1, max: 12 }),
          fc.integer({ min: 1, max: 28 }),
          fc.integer({ min: -120, max: 120 })
        ),
        ([year, month, day, monthsToAdd]) => {
          const date = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const result = addMonthsClamped(date, monthsToAdd);

          // Should be a valid date (can parse it and round-trip)
          const roundTrip = fromDays(toDays(result));
          expect(roundTrip).toBe(result);
        }
      )
    );
  });

  it("day is clamped to target month's max", () => {
    // Jan 31 + 1 month = Feb 28 (or 29 in leap year)
    const janDate = "2024-01-31";
    const feb = addMonthsClamped(janDate, 1);
    expect(feb).toBe("2024-02-29"); // 2024 is a leap year

    const janDate2 = "2023-01-31";
    const feb2 = addMonthsClamped(janDate2, 1);
    expect(feb2).toBe("2023-02-28");
  });

  it("successive additions equal single addition month", () => {
    fc.assert(
      fc.property(
        fc.tuple(
          fc.integer({ min: 1970, max: 2050 }),
          fc.integer({ min: 1, max: 12 }),
          fc.integer({ min: 1, max: 28 }),
          fc.integer({ min: -24, max: 24 }),
          fc.integer({ min: -24, max: 24 })
        ),
        ([year, month, day, a, b]) => {
          const date = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const step1 = addMonthsClamped(date, a);
          const step2 = addMonthsClamped(step1, b);
          const direct = addMonthsClamped(date, a + b);

          const [sy, sm] = step2.split("-").slice(0, 2).map(Number);
          const [dy, dm] = direct.split("-").slice(0, 2).map(Number);

          expect(sy).toBe(dy);
          expect(sm).toBe(dm);
        }
      )
    );
  });
});

describe("Civil date utilities", () => {
  it("diffDays is consistent with addDays", () => {
    const date1 = "2024-01-15";
    const date2 = "2024-02-15";
    const diff = diffDays(date1, date2);
    const reconstructed = addDays(date1, diff);
    expect(reconstructed).toBe(date2);
  });

  it("weekday is consistent", () => {
    // 1970-01-01 should map to a specific weekday consistently
    const day1 = weekday("1970-01-01");
    expect(day1).toBeGreaterThanOrEqual(0);
    expect(day1).toBeLessThan(7);
  });
});
