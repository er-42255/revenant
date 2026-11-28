import { describe, it, expect } from "vitest";
import { rules, type Finding } from "../src/rules";
import type { Series } from "@revenant/skeleton";

function makeSeries(overrides: Partial<Series> = {}): Series {
  return {
    key: "test",
    label: "Test Meeting",
    cadence: "weekly",
    dates: ["2026-10-01", "2026-10-08", "2026-10-15"],
    amounts: [60, 60, 60],
    regularity: 1,
    nextDate: "2026-10-22",
    typicalAmount: 60,
    firstAmount: 60,
    lastAmount: 60,
    periodsPerYear: 52,
    annualToll: 52,
    stability: 1,
    explain: "weekly meeting",
    ...overrides,
  };
}

describe("rules", () => {
  it("detects heavy meetings >= 26 hours/year", () => {
    const s = makeSeries({
      annualToll: 26,
      label: "Long Meeting",
    });
    const findings = rules(s, [s], "2026-11-29");

    const heavy = findings.find((f) => f.type === "heavy");
    expect(heavy).toBeDefined();
    expect(heavy?.message).toContain("26.0");
  });

  it("does not flag light meetings < 26 hours/year", () => {
    const s = makeSeries({
      annualToll: 10,
    });
    const findings = rules(s, [s], "2026-11-29");

    const heavy = findings.find((f) => f.type === "heavy");
    expect(heavy).toBeUndefined();
  });

  it("detects orphaned meetings (old start, no end)", () => {
    const s = makeSeries({
      dates: ["2025-01-01", "2025-01-08", "2025-01-15"], // Started ~11 months ago
      label: "Old Weekly",
    });
    const findings = rules(s, [s], "2026-11-29");

    const orphaned = findings.find((f) => f.type === "orphaned");
    expect(orphaned).toBeDefined();
    expect(orphaned?.message).toContain("Haunting since 2025-01-01");
  });

  it("does not flag recent meetings as orphaned", () => {
    const s = makeSeries({
      dates: ["2026-11-01", "2026-11-08", "2026-11-15"],
      label: "New Meeting",
    });
    const findings = rules(s, [s], "2026-11-29");

    const orphaned = findings.find((f) => f.type === "orphaned");
    expect(orphaned).toBeUndefined();
  });

  it("detects overlaps when series share dates", () => {
    const s1 = makeSeries({
      key: "s1",
      label: "Morning Sync",
      dates: ["2026-12-01", "2026-12-08", "2026-12-15"],
    });
    const s2 = makeSeries({
      key: "s2",
      label: "Sprint Planning",
      dates: ["2026-12-01", "2026-12-15", "2026-12-22"], // 2 overlaps
    });

    const findings = rules(s1, [s1, s2], "2026-11-29");
    const overlap = findings.find((f) => f.type === "overlap");

    expect(overlap).toBeDefined();
    expect(overlap?.message).toContain("Sprint Planning");
  });

  it("does not flag non-overlapping series", () => {
    const s1 = makeSeries({
      key: "s1",
      label: "Morning Sync",
      dates: ["2026-12-01", "2026-12-08", "2026-12-15"],
    });
    const s2 = makeSeries({
      key: "s2",
      label: "Evening Review",
      dates: ["2026-12-02", "2026-12-09", "2026-12-16"], // No overlaps
    });

    const findings = rules(s1, [s1, s2], "2026-11-29");
    const overlap = findings.find((f) => f.type === "overlap");

    expect(overlap).toBeUndefined();
  });

  it("includes hours in messages", () => {
    const s = makeSeries({
      annualToll: 52,
      label: "Weekly Meeting",
    });
    const findings = rules(s, [s], "2026-11-29");

    const heavy = findings.find((f) => f.type === "heavy");
    expect(heavy?.message).toMatch(/\d+(\.\d)?/); // Contains a number
  });
});
