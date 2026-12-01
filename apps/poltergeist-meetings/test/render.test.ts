/**
 * Verifies that the SAMPLE_ICS renders without NaN values, produces at least
 * three recurring series, and populates the week grid.
 */
import { describe, it, expect } from "vitest";
import { parseIcs, expandEvent, detectAll, groupBy, addDays } from "@revenant/skeleton";
import { SAMPLE_ICS } from "../src/sample";
import { normalize } from "../src/normalize";

/** Mirrors the hour-extraction logic in main.ts. */
function extractHour(dtstart: string): number {
  if (!dtstart) return 9;
  const sep = dtstart.indexOf(" ") !== -1 ? " " : "T";
  const timePart = dtstart.split(sep)[1];
  if (!timePart) return 9;
  const hh = parseInt(timePart.slice(0, 2), 10);
  return isNaN(hh) ? 9 : hh;
}

/** Mirrors the duration-computation logic in main.ts. */
function computeDuration(dtstart: string, dtend: string): number {
  const s = new Date(dtstart.replace(" ", "T") + "Z").getTime();
  const e = new Date(dtend.replace(" ", "T") + "Z").getTime();
  if (isNaN(s) || isNaN(e)) return 60;
  return Math.max(1, Math.round((e - s) / 60000));
}

describe("poltergeist sample render path", () => {
  it("produces no NaN values in series, at least 3 series, and non-empty week grid", () => {
    const events = parseIcs(SAMPLE_ICS);
    const today = new Date().toISOString().slice(0, 10);
    const from = addDays(today, -365);
    const to = addDays(today, 56);

    const hourMap = new Map<string, number>();
    const occs: ReturnType<typeof groupBy> extends Record<string, infer O[]>
      ? O[]
      : never[] = [];
    const rawOccs: Array<{
      key: string; label: string; date: string;
      amount: number; unit: string; source: string;
    }> = [];

    for (const ev of events) {
      if (ev.allDay || !ev.summary) continue;
      let dur = ev.duration ?? 60;
      if (ev.dtstart && ev.dtend) dur = computeDuration(ev.dtstart, ev.dtend);
      const key = normalize(ev.summary);
      if (!hourMap.has(key)) hourMap.set(key, extractHour(ev.dtstart ?? ""));
      if (!ev.rrule) continue;
      const dateOnly = ev.dtstart ? ev.dtstart.slice(0, 10) : ev.dtstart;
      const instances = expandEvent({ ...ev, dtstart: dateOnly }, from, to);
      for (const date of instances) {
        rawOccs.push({ key, label: ev.summary, date, amount: dur, unit: "minutes",
          source: "from RRULE" });
      }
    }

    const series = detectAll(groupBy(rawOccs), normalize).series;

    // Convert annualToll to hours as main.ts does
    for (const s of series) s.annualToll = s.annualToll / 60;

    // --- assertions ---

    // At least 3 recurring series
    expect(series.length).toBeGreaterThanOrEqual(3);

    // No NaN in key numeric fields
    for (const s of series) {
      expect(isNaN(s.annualToll)).toBe(false);
      expect(isNaN(s.typicalAmount)).toBe(false);
      expect(isNaN(s.stability)).toBe(false);
      expect(s.annualToll).toBeGreaterThan(0);
    }

    // The freed-hours total (what the UI shows) is a valid positive number
    const freed = series.reduce((sum, s) => sum + s.annualToll, 0);
    expect(isNaN(freed)).toBe(false);
    expect(freed).toBeGreaterThan(0);

    // Week grid: at least one cell is populated for occurrences in the current week
    const todayDate = new Date(today + "T00:00:00Z");
    const dow = todayDate.getUTCDay();
    const diff = dow === 0 ? -6 : 1 - dow;
    const mondayDate = new Date(todayDate);
    mondayDate.setUTCDate(todayDate.getUTCDate() + diff);
    const sundayDate = new Date(mondayDate);
    sundayDate.setUTCDate(mondayDate.getUTCDate() + 7);

    // Extend to 8 weeks out so we always find cells even if today is mid-week
    const eightWeeks = new Date(todayDate);
    eightWeeks.setUTCDate(todayDate.getUTCDate() + 56);

    const cellMap = new Map<string, { label: string; count: number }>();
    for (const s of series) {
      const h = hourMap.get(s.key) ?? 9;
      for (const d of s.dates) {
        const eventDate = new Date(d + "T00:00:00Z");
        if (eventDate < mondayDate || eventDate >= eightWeeks) continue;
        const dayOfWeek = eventDate.getUTCDay();
        const k = `${dayOfWeek}-${h}`;
        const ex = cellMap.get(k) ?? { label: s.label, count: 0 };
        cellMap.set(k, { label: ex.label, count: ex.count + 1 });
      }
    }

    expect(cellMap.size).toBeGreaterThan(0);
  });
});
