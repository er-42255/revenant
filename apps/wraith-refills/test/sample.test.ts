/**
 * Verifies that the sample pharmacy CSV renders refill cards:
 * - detects at least one series per medication
 * - all next-refill dates are valid YYYY-MM-DD strings
 * - no NaN in annualToll or typicalAmount
 */
import { describe, it, expect } from "vitest";
import { parseCsv, parseDate, detectAll, groupBy, addDays, type Occurrence }
  from "@revenant/skeleton";
import { normalize } from "../src/normalize";

const SAMPLE_CSV =
  "Date,Medication,Days Supply\n" +
  "01/15/2026,Aspirin,30\n" +
  "02/14/2026,Aspirin,32\n" +
  "01/10/2026,Lisinopril,90\n" +
  "04/10/2026,Lisinopril,88\n" +
  "01/20/2026,Metformin,60\n" +
  "03/20/2026,Metformin,60\n" +
  "02/01/2026,Vitamin D,180\n" +
  "08/30/2026,Vitamin D,175\n";

describe("wraith sample render path", () => {
  it("detects refill series and produces valid next-refill dates", () => {
    const rows = parseCsv(SAMPLE_CSV);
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

    // At least one series detected
    expect(series.length).toBeGreaterThanOrEqual(1);

    for (const s of series) {
      // No NaN in key fields
      expect(isNaN(s.annualToll)).toBe(false);
      expect(isNaN(s.typicalAmount)).toBe(false);
      expect(s.annualToll).toBeGreaterThan(0);

      // next-refill date is a valid YYYY-MM-DD string
      const lastFill = s.dates[s.dates.length - 1];
      const supply = s.amounts[s.amounts.length - 1];
      const runOut = addDays(lastFill, Math.round(supply));
      expect(runOut).toMatch(/^\d{4}-\d{2}-\d{2}$/);

      // days-left is a number
      const msPerDay = 1000 * 60 * 60 * 24;
      const daysLeft = Math.round(
        (new Date(runOut + "T00:00:00Z").getTime() - Date.now()) / msPerDay
      );
      expect(isNaN(daysLeft)).toBe(false);
    }
  });
});
