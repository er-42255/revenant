import { describe, it, expect } from "vitest";
import { rules } from "../src/rules";
import { type Series } from "@revenant/skeleton";

describe("rules", () => {
  function mkSeries(dates: string[], amounts: number[]): Series {
    return {
      key: "TEST",
      label: "Test Med",
      dates,
      amounts,
      firstAmount: amounts[0],
      lastAmount: amounts[amounts.length - 1],
      typicalAmount: amounts[Math.floor(amounts.length / 2)],
      cadence: "30d",
      regularity: 0.9,
      nextDate: "2026-12-31",
      annualToll: 365,
      stability: 0.95,
      explain: "test",
    };
  }

  it("detects late refill", () => {
    const series = mkSeries(
      ["2026-01-01", "2026-02-15"],
      [30, 30]
    );
    const findings = rules(series, []);
    const late = findings.find((f) => f.rule === "late-refill");
    expect(late).toBeDefined();
  });

  it("detects early stockpile", () => {
    const series = mkSeries(
      ["2026-01-01", "2026-01-10"],
      [30, 30]
    );
    const findings = rules(series, []);
    const early = findings.find((f) => f.rule === "early-stockpile");
    expect(early).toBeDefined();
  });

  it("detects on-time refill", () => {
    const series = mkSeries(
      ["2026-01-01", "2026-01-31"],
      [30, 30]
    );
    const findings = rules(series, []);
    expect(findings.length).toBeGreaterThan(0);
  });
});
