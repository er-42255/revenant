/**
 * Rules for poltergeist detection: orphaned, heavy, overlap
 */

import { type Series, diffDays, expandEvent } from "@revenant/skeleton";

export interface Finding {
  type: "orphaned" | "heavy" | "overlap";
  message: string;
  severity: "info" | "warning" | "critical";
}

/**
 * Orphaned: RRULE with no UNTIL/COUNT and first occurrence > 180 days old
 */
function checkOrphaned(s: Series, today: string): Finding | null {
  // This is a heuristic: if the first date is very old and we don't have UNTIL/COUNT info
  // But the Series interface doesn't expose RRULE details, so we infer from shape:
  // If it has many dates, is old, and has future predictions, it's likely orphaned
  if (s.dates.length < 2) return null;

  const first = s.dates[0];
  const daysOld = diffDays(first, today);

  if (daysOld > 180) {
    // Likely orphaned
    const hours = s.annualToll.toFixed(1);
    return {
      type: "orphaned",
      message: `Haunting since ${first}, no end in sight. Takes ${hours} hours a year`,
      severity: "warning",
    };
  }

  return null;
}

/**
 * Heavy: >= 26 hours per year
 */
function checkHeavy(s: Series): Finding | null {
  if (s.annualToll >= 26) {
    const hours = s.annualToll.toFixed(1);
    return {
      type: "heavy",
      message: `Takes ${hours} hours a year`,
      severity: "info",
    };
  }
  return null;
}

/**
 * Overlap: two series collide in >= 50% of their occurrences over next 8 weeks
 */
function checkOverlap(
  s: Series,
  allSeries: Series[],
  today: string
): Finding[] {
  const findings: Finding[] = [];
  const eightWeeksOut = new Date(new Date(today).getTime() + 56 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  // Get predicted occurrences for this series over next 8 weeks
  const thisOccurrences = s.dates.filter(
    (d) => d >= today && d <= eightWeeksOut
  );

  if (thisOccurrences.length === 0) return findings;

  for (const other of allSeries) {
    if (other.key === s.key) continue;

    const otherOccurrences = other.dates.filter(
      (d) => d >= today && d <= eightWeeksOut
    );

    if (otherOccurrences.length === 0) continue;

    // Check for overlaps (same date, possibly same time)
    // Simplified: just check if same date
    const thisDates = new Set(thisOccurrences);
    const otherDates = new Set(otherOccurrences);

    let overlaps = 0;
    for (const d of thisDates) {
      if (otherDates.has(d)) overlaps++;
    }

    const minOccurrences = Math.min(thisOccurrences.length, otherOccurrences.length);
    const overlapRatio = minOccurrences > 0 ? overlaps / minOccurrences : 0;

    if (overlapRatio >= 0.5) {
      findings.push({
        type: "overlap",
        message: `Collides with ${other.label}`,
        severity: "info",
      });
    }
  }

  return findings;
}

/**
 * Apply all rules to a series
 */
export function rules(
  s: Series,
  allSeries: Series[],
  today: string
): Finding[] {
  const findings: Finding[] = [];

  const orphaned = checkOrphaned(s, today);
  if (orphaned) findings.push(orphaned);

  const heavy = checkHeavy(s);
  if (heavy) findings.push(heavy);

  const overlaps = checkOverlap(s, allSeries, today);
  findings.push(...overlaps);

  return findings;
}
