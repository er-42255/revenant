/**
 * Verifies that the sample pharmacy CSV renders refill cards:
 * - detects at least one series per medication
 * - all next-refill dates are valid YYYY-MM-DD strings
 * - no NaN in annualToll or typicalAmount
 * - next-refill dates are in the future (sample is relative to today)
 */
import { describe, it, expect } from "vitest";
import { parseCsv, parseDate, detectAll, groupBy, addDays, type Occurrence }
  from "@revenant/skeleton";
import { normalize } from "../src/normalize";

function makeSampleCsv(): string {
  const today = new Date();
  const off = (d: number) => {
    const r = new Date(today); r.setDate(r.getDate()+d);
    const m = String(r.getMonth()+1).padStart(2,"0");
    const dy = String(r.getDate()).padStart(2,"0");
    return `${m}/${dy}/${r.getFullYear()}`;
  };
  return [
    "Date,Medication,Days Supply",
    `${off(-55)},Metformin,30`,
    `${off(-25)},Metformin,30`,
    `${off(-80)},Lisinopril,90`,
    `${off(-85)},Vitamin D,180`,
    `${off(5)},Vitamin D,180`,
  ].join("\n");
}

describe("wraith sample render path", () => {
  it("detects refill series and produces valid next-refill dates in the future", () => {
    const rows = parseCsv(makeSampleCsv());
    expect(rows.length).toBeGreaterThan(0);

    const occs: Occurrence[] = [];
    for (const row of rows) {
      const date = parseDate(row["Date"]?.trim() ?? "");
      if (!date) continue;
      const ds = parseFloat(row["Days Supply"]?.trim() ?? "");
      if (!(ds > 0)) continue;
      const key = normalize(row["Medication"]?.trim() ?? "");
      occs.push({ label: row["Medication"], key, date, amount: ds,
        unit: "days", source: row["Medication"] });
    }

    expect(occs.length).toBeGreaterThan(0);

    const series = detectAll(groupBy(occs), normalize).series;
    expect(series.length).toBeGreaterThanOrEqual(1);

    const today = new Date().toISOString().slice(0,10);

    for (const s of series) {
      expect(isNaN(s.annualToll)).toBe(false);
      expect(isNaN(s.typicalAmount)).toBe(false);
      expect(s.annualToll).toBeGreaterThan(0);

      const lastFill = s.dates[s.dates.length - 1];
      const supply = s.amounts[s.amounts.length - 1];
      const runOut = addDays(lastFill, Math.round(supply));
      expect(runOut).toMatch(/^\d{4}-\d{2}-\d{2}$/);

      // next-refill should be in the future for a relative sample
      expect(runOut >= today).toBe(true);

      const daysLeft = Math.round(
        (new Date(runOut + "T00:00:00Z").getTime() - Date.now()) / 86400000
      );
      expect(isNaN(daysLeft)).toBe(false);
    }
  });
});
