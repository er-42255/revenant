import { type Series, diffDays } from "@revenant/skeleton";

export interface Finding {
  type: "orphaned" | "heavy" | "overlap";
  message: string;
  severity: "info" | "warning" | "critical";
}

export function rules(s: Series, allSeries: Series[], today: string): Finding[] {
  const findings: Finding[] = [];

  if (s.dates.length >= 2) {
    const daysOld = diffDays(s.dates[0], today);
    if (daysOld > 180) {
      findings.push({
        type: "orphaned",
        message: `Haunting since ${s.dates[0]}, no end in sight`,
        severity: "warning",
      });
    }
  }

  if (s.annualToll >= 26) {
    findings.push({
      type: "heavy",
      message: `Takes ${s.annualToll.toFixed(1)} hours a year`,
      severity: "info",
    });
  }

  const eightWeeksOut = new Date(new Date(today).getTime() + 56 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  const thisOcc = s.dates.filter((d) => d >= today && d <= eightWeeksOut);
  if (thisOcc.length > 0) {
    for (const other of allSeries) {
      if (other.key === s.key) continue;
      const otherOcc = other.dates.filter((d) => d >= today && d <= eightWeeksOut);
      if (otherOcc.length === 0) continue;

      const thisDates = new Set(thisOcc);
      const otherDates = new Set(otherOcc);
      let overlaps = 0;
      for (const d of thisDates) {
        if (otherDates.has(d)) overlaps++;
      }

      const minOcc = Math.min(thisOcc.length, otherOcc.length);
      if (minOcc > 0 && overlaps / minOcc >= 0.5) {
        findings.push({
          type: "overlap",
          message: `Collides with ${other.label}`,
          severity: "info",
        });
      }
    }
  }

  return findings;
}
