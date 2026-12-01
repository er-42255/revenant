import { describe, it, expect } from "vitest";
import { rules, type Finding } from "../src/rules";
import type { Series } from "@revenant/skeleton";

describe("rules", () => {
  const makeSeries = (overrides: Partial<Series>): Series => ({
    key: "TEST",
    label: "Test",
    cadence: "monthly",
    dates: ["2026-01-01", "2026-02-01", "2026-03-01"],
    amounts: [10, 10, 10],
    regularity: 1,
    nextDate: "2026-04-01",
    typicalAmount: 10,
    firstAmount: 10,
    lastAmount: 10,
    periodsPerYear: 12,
    annualToll: 120,
    stability: 1,
    explain: "test",
    ...overrides,
  });

  describe("price-creep", () => {
    it("should detect when latest is 5% higher than first", () => {
      const series = makeSeries({
        firstAmount: 100,
        lastAmount: 105.5,
        amounts: [100, 102, 105.5],
      });
      const findings = rules(series, [series]);
      const priceCreep = findings.find((f) => f.rule === "price-creep");
      expect(priceCreep).toBeDefined();
      expect(priceCreep?.message).toContain("5.5%");
    });

    it("should not raise for equal amounts", () => {
      const series = makeSeries({ firstAmount: 100, lastAmount: 100 });
      const findings = rules(series, [series]);
      const priceCreep = findings.find((f) => f.rule === "price-creep");
      expect(priceCreep).toBeUndefined();
    });

    it("should not raise for < 5% increase", () => {
      const series = makeSeries({
        firstAmount: 100,
        lastAmount: 104.5,
        amounts: [100, 102, 104.5],
      });
      const findings = rules(series, [series]);
      const priceCreep = findings.find((f) => f.rule === "price-creep");
      expect(priceCreep).toBeUndefined();
    });
  });

  describe("risen-from-trial", () => {
    it("should detect trial rise: first ≤ 1.00, later ≥ 3×", () => {
      const series = makeSeries({
        firstAmount: 1,
        lastAmount: 9.99,
        amounts: [1, 5, 9.99],
        dates: ["2026-01-01", "2026-02-01", "2026-03-01"],
      });
      const findings = rules(series, [series]);
      const risen = findings.find((f) => f.rule === "risen-from-trial");
      expect(risen).toBeDefined();
      expect(risen?.message).toContain("Feb 1, 2026");
    });

    it("should not raise if first > 1.00", () => {
      const series = makeSeries({
        firstAmount: 2,
        lastAmount: 9.99,
        amounts: [2, 5, 9.99],
      });
      const findings = rules(series, [series]);
      const risen = findings.find((f) => f.rule === "risen-from-trial");
      expect(risen).toBeUndefined();
    });

    it("should not raise if no later amount is 3× first", () => {
      const series = makeSeries({
        firstAmount: 1,
        lastAmount: 2.5,
        amounts: [1, 2, 2.5],
      });
      const findings = rules(series, [series]);
      const risen = findings.find((f) => f.rule === "risen-from-trial");
      expect(risen).toBeUndefined();
    });
  });

  describe("duplicate-haunting", () => {
    it("should detect Levenshtein distance ≤ 2", () => {
      const series1 = makeSeries({ key: "HEXBOX MUSIC", label: "HEXBOX MUSIC" });
      const series2 = makeSeries({ key: "HEXBOX MUSIX", label: "HEXBOX MUSIX" });
      const findings = rules(series1, [series1, series2]);
      const dupe = findings.find((f) => f.rule === "duplicate-haunting");
      expect(dupe).toBeDefined();
    });

    it("should not raise for distance > 2", () => {
      const series1 = makeSeries({ key: "ABC", label: "ABC" });
      const series2 = makeSeries({ key: "XYZ", label: "XYZ" });
      const findings = rules(series1, [series1, series2]);
      const dupe = findings.find((f) => f.rule === "duplicate-haunting");
      expect(dupe).toBeUndefined();
    });

    it("should not raise if cadences differ", () => {
      const series1 = makeSeries({
        key: "HEXBOX",
        label: "HEXBOX",
        cadence: "monthly",
      });
      const series2 = makeSeries({
        key: "HEXBOZ",
        label: "HEXBOZ",
        cadence: "yearly",
      });
      const findings = rules(series1, [series1, series2]);
      const dupe = findings.find((f) => f.rule === "duplicate-haunting");
      expect(dupe).toBeUndefined();
    });
  });
});
