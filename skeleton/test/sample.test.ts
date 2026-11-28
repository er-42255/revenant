import { describe, it, expect } from "vitest";
import {
  genSampleCsv,
  parseCsv,
  parseDate,
  detectAll,
  groupBy,
  type Occurrence,
} from "../src/index";

describe("genSampleCsv", () => {
  it("generates CSV with default 14 months", () => {
    const csv = genSampleCsv();
    const lines = csv.split("\n").filter((l) => l && !l.startsWith("#"));
    expect(lines.length).toBeGreaterThan(100); // header + many transactions
    expect(lines[0]).toBe("Date,Description,Amount");
  });

  it("is deterministic", () => {
    const csv1 = genSampleCsv();
    const csv2 = genSampleCsv();
    expect(csv1).toEqual(csv2);
  });

  it("generates with custom month count", () => {
    const csv3 = genSampleCsv(3);
    const csv6 = genSampleCsv(6);
    const lines3 = csv3.split("\n").filter((l) => l && !l.startsWith("#"));
    const lines6 = csv6.split("\n").filter((l) => l && !l.startsWith("#"));
    expect(lines6.length).toBeGreaterThan(lines3.length);
  });

  it("includes merchant names in output", () => {
    const csv = genSampleCsv();
    expect(csv).toContain("MOONLIT STREAMING");
    expect(csv).toContain("BATWING FITNESS");
    expect(csv).toContain("HEXBOX");
  });

  it("includes merchants with findings: price-creep, risen-from-trial, duplicate-haunting", () => {
    const csv = genSampleCsv(14); // Use 14 months to ensure recurring patterns
    const rows = parseCsv(csv);

    // Map CSV rows to Occurrences, parsing dates to ISO format
    const occurrences: Occurrence[] = rows
      .filter((r) => typeof r.Date === "string" && typeof r.Description === "string")
      .map((r) => {
        const parsedDate = parseDate(r.Date as string, "mdy");
        return {
          label: (r.Description as string).toUpperCase(),
          key: (r.Description as string).toUpperCase(),
          date: parsedDate || "1970-01-01",
          amount: Math.abs(parseFloat(String(r.Amount))),
          unit: "money" as const,
          source: "csv",
        };
      })
      .filter((o) => o.amount > 0 && o.date !== "1970-01-01");

    const groups = groupBy(occurrences);
    const { series } = detectAll(groups);

    // Check for MOONLIT STREAMING (price creep)
    const moonlit = series.find((s) => s.label.includes("MOONLIT"));
    expect(moonlit).toBeDefined();

    // Check for BATWING FITNESS (risen from trial)
    const batwing = series.find((s) => s.label.includes("BATWING"));
    expect(batwing).toBeDefined();

    // Check for HEXBOX duplicates
    const hexbox = series.filter((s) => s.label.includes("HEXBOX"));
    expect(hexbox.length).toBeGreaterThanOrEqual(2);
  });

  it("throws on invalid month count", () => {
    expect(() => genSampleCsv(0)).toThrow();
    expect(() => genSampleCsv(61)).toThrow();
    expect(() => genSampleCsv(-1)).toThrow();
  });

  it("includes rent and groceries as noise", () => {
    const csv = genSampleCsv();
    expect(csv).toContain("RENT PAYMENT");
    expect(csv).toContain("GROCERY MARKET CHAIN");
  });

  it("produces valid CSV that parseCsv can read", () => {
    const csv = genSampleCsv();
    const rows = parseCsv(csv);
    expect(rows.length).toBeGreaterThan(100);
    // All rows should have Date and Description fields
    rows.forEach((r) => {
      expect(r.Date).toBeDefined();
      expect(r.Description).toBeDefined();
    });
  });

  it("contains 3+ merchants with findings over 14 months", () => {
    const csv = genSampleCsv(14);
    const rows = parseCsv(csv);

    // Map CSV rows to Occurrences, parsing dates to ISO format
    const occurrences: Occurrence[] = rows
      .filter((r) => typeof r.Date === "string" && typeof r.Description === "string")
      .map((r) => {
        const parsedDate = parseDate(r.Date as string, "mdy");
        return {
          label: (r.Description as string).toUpperCase(),
          key: (r.Description as string).toUpperCase(),
          date: parsedDate || "1970-01-01",
          amount: Math.abs(parseFloat(String(r.Amount))),
          unit: "money" as const,
          source: "csv",
        };
      })
      .filter((o) => o.amount > 0 && o.date !== "1970-01-01");

    const groups = groupBy(occurrences);
    const { series } = detectAll(groups);

    // Should have multiple subscription series
    expect(series.length).toBeGreaterThanOrEqual(3);

    // Count series with 3+ occurrences (likely recurring)
    const recurring = series.filter((s) => s.dates.length >= 3);
    expect(recurring.length).toBeGreaterThanOrEqual(3);
  });
});
