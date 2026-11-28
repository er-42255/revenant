/**
 * Rules engine for Wraith Refills
 * Detects late refills, early stockpiling, on-time patterns
 */

import { addDays, type Series } from "@revenant/skeleton";

export interface Finding {
  rule: "late-refill" | "early-stockpile" | "on-time";
  message: string;
}

export function rules(series: Series, _all: Series[]): Finding[] {
  if (series.amounts.length < 2) return [];

  const findings: Finding[] = [];

  // Calculate predicted run-out for each pair of consecutive fills
  for (let i = 0; i < series.amounts.length - 1; i++) {
    const fillDate = series.dates[i];
    const daysSupply = series.amounts[i];
    const nextFillDate = series.dates[i + 1];
    const predictedRunOut = addDays(fillDate, Math.round(daysSupply));
    const daysBetween = daysDiff(predictedRunOut, nextFillDate);

    if (daysBetween > 1) {
      findings.push({
        rule: "late-refill",
        message: `Late fill: ${daysBetween} days after run-out`,
      });
    } else if (daysBetween < -7) {
      findings.push({
        rule: "early-stockpile",
        message: `Stockpiled early: ${Math.abs(daysBetween)} days before run-out`,
      });
    } else {
      findings.push({
        rule: "on-time",
        message: "On-time refill",
      });
    }
  }

  return findings;
}

function daysDiff(from: string, to: string): number {
  const f = new Date(from);
  const t = new Date(to);
  return Math.round((t.getTime() - f.getTime()) / (1000 * 60 * 60 * 24));
}
