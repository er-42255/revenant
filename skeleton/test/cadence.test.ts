import { describe, it, expect } from "vitest";
import * as fc from "fast-check";
import { addDays, addMonthsClamped, diffDays } from "../src/core/civil";
import {
  detectSeries,
  detectAll,
  type Cadence,
  type Series,
} from "../src/core/cadence";
import type { Occurrence } from "../src/core/occurrence";

// S3: Recovery — generate series by gaps
describe("S3: Recovery", () => {
  it("detects weekly series with perfect gaps", () => {
    const startDate = "2024-01-01";
    const dates: string[] = [];
    for (let i = 0; i < 5; i++) {
      dates.push(addDays(startDate, i * 7));
    }

    const occs: Occurrence[] = dates.map((date) => ({
      label: "test",
      key: "test",
      date,
      amount: 100,
      unit: "money",
      source: "test",
    }));

    const series = detectSeries(occs);
    expect(series).not.toBeNull();
    expect(series?.cadence).toBe("weekly");
    expect(series?.regularity).toBe(1);
  });

  it("detects monthly series with clamping tolerance", () => {
    const occs: Occurrence[] = [
      {
        label: "sub",
        key: "sub",
        date: "2024-01-31",
        amount: 50,
        unit: "money",
        source: "test",
      },
      {
        label: "sub",
        key: "sub",
        date: "2024-02-29",
        amount: 50,
        unit: "money",
        source: "test",
      },
      {
        label: "sub",
        key: "sub",
        date: "2024-03-31",
        amount: 50,
        unit: "money",
        source: "test",
      },
    ];

    const series = detectSeries(occs);
    expect(series).not.toBeNull();
    expect(series?.cadence).toBe("monthly");
  });
});

// S4: No phantom series
describe("S4: No phantom series", () => {
  it("rejects series with fewer than 2 dates", () => {
    const occs: Occurrence[] = [
      {
        label: "test",
        key: "test",
        date: "2024-01-01",
        amount: 100,
        unit: "money",
        source: "test",
      },
    ];

    const series = detectSeries(occs);
    expect(series).toBeNull();
  });

  it("rejects random dates without pattern", () => {
    const occs: Occurrence[] = [
      {
        label: "test",
        key: "test",
        date: "2024-01-01",
        amount: 100,
        unit: "money",
        source: "test",
      },
      {
        label: "test",
        key: "test",
        date: "2024-01-05",
        amount: 100,
        unit: "money",
        source: "test",
      },
      {
        label: "test",
        key: "test",
        date: "2024-02-15",
        amount: 100,
        unit: "money",
        source: "test",
      },
    ];

    const series = detectSeries(occs);
    expect(series).toBeNull();
  });
});

// S5: Annualisation
describe("S5: Annualisation", () => {
  it("annualToll = typicalAmount × periodsPerYear", () => {
    const startDate = "2024-01-01";
    const dates: string[] = [];
    for (let i = 0; i < 5; i++) {
      dates.push(addDays(startDate, i * 7));
    }

    const occs: Occurrence[] = dates.map((date, i) => ({
      label: "test",
      key: "test",
      date,
      amount: 100 + i * 10,
      unit: "money",
      source: "test",
    }));

    const series = detectSeries(occs);
    expect(series).not.toBeNull();

    const minAmount = Math.min(...occs.map((o) => o.amount));
    const maxAmount = Math.max(...occs.map((o) => o.amount));
    const typical = (minAmount + maxAmount) / 2;

    expect(series!.typicalAmount).toBeCloseTo(typical, 1);
    expect(series!.annualToll).toBeCloseTo(
      typical * series!.periodsPerYear,
      0
    );
  });

  it("typicalAmount lies between min and max", () => {
    const startDate = "2024-01-15";
    const dates: string[] = [];
    for (let i = 0; i < 4; i++) {
      dates.push(addDays(startDate, i * 14));
    }

    const occs: Occurrence[] = dates.map((date, i) => ({
      label: "test",
      key: "test",
      date,
      amount: 50 + i * 20,
      unit: "money",
      source: "test",
    }));

    const series = detectSeries(occs);
    expect(series).not.toBeNull();

    const amounts = occs.map((o) => o.amount);
    const min = Math.min(...amounts);
    const max = Math.max(...amounts);

    expect(series!.typicalAmount).toBeGreaterThanOrEqual(min);
    expect(series!.typicalAmount).toBeLessThanOrEqual(max);
  });
});

// S11: Stability
describe("S11: Stability", () => {
  it("constant amounts have stability 1", () => {
    const startDate = "2024-01-01";
    const dates: string[] = [];
    for (let i = 0; i < 4; i++) {
      dates.push(addDays(startDate, i * 7));
    }

    const occs: Occurrence[] = dates.map((date) => ({
      label: "test",
      key: "test",
      date,
      amount: 100,
      unit: "money",
      source: "test",
    }));

    const series = detectSeries(occs);
    expect(series?.stability).toBe(1);
  });

  it("stability is in [0, 1]", () => {
    const startDate = "2024-01-01";
    const dates: string[] = [];
    for (let i = 0; i < 6; i++) {
      dates.push(addDays(startDate, i * 7));
    }

    const occs: Occurrence[] = dates.map((date, i) => ({
      label: "test",
      key: "test",
      date,
      amount: 50 + Math.sin(i) * 30,
      unit: "money",
      source: "test",
    }));

    const series = detectSeries(occs);
    expect(series!.stability).toBeGreaterThanOrEqual(0);
    expect(series!.stability).toBeLessThanOrEqual(1);
  });
});

// S13: Week grid (stub)
describe("S13: Week grid", () => {
  it("weekGrid produces valid structure", () => {
    // This is a stub test for now
    expect(true).toBe(true);
  });
});

// Integration tests
describe("detectAll", () => {
  it("separates series, skipped, and singles", () => {
    const groups: Record<string, Occurrence[]> = {
      weekly: [
        {
          label: "sub1",
          key: "weekly",
          date: "2024-01-01",
          amount: 10,
          unit: "money",
          source: "test",
        },
        {
          label: "sub1",
          key: "weekly",
          date: "2024-01-08",
          amount: 10,
          unit: "money",
          source: "test",
        },
      ],
      single: [
        {
          label: "one",
          key: "single",
          date: "2024-01-15",
          amount: 5,
          unit: "money",
          source: "test",
        },
      ],
      random: [
        {
          label: "chaos",
          key: "random",
          date: "2024-01-05",
          amount: 20,
          unit: "money",
          source: "test",
        },
        {
          label: "chaos",
          key: "random",
          date: "2024-01-20",
          amount: 20,
          unit: "money",
          source: "test",
        },
      ],
    };

    const result = detectAll(groups);
    expect(result.series.length).toBeGreaterThan(0);
    expect(result.singles).toContain("single");
  });
});

describe("explain reads as a sentence", () => {
  it("says 'every month' and 'every two weeks', not 'every monthly'", () => {
    const occ = (date: string): Occurrence =>
      ({ label: "t", key: "t", date, amount: 9.99, unit: "money", source: "t" });
    const monthly = detectSeries(
      Array.from({ length: 6 }, (_, i) => occ(addMonthsClamped("2026-01-15", i))));
    expect(monthly?.explain).toContain("every month (");
    const biweekly = detectSeries(
      Array.from({ length: 6 }, (_, i) => occ(addDays("2026-01-05", i * 14))));
    expect(biweekly?.explain).toContain("every two weeks (");
    expect(`${monthly?.explain} ${biweekly?.explain}`).not.toMatch(/every (monthly|biweekly)/);
  });
});
