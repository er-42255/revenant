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
  const tIdx = dtstart.indexOf("T");
  if (tIdx !== -1) {
    const h = parseInt(dtstart.slice(tIdx + 1, tIdx + 3), 10);
    return isNaN(h) ? 9 : h;
  }
  const spIdx = dtstart.indexOf(" ");
  if (spIdx !== -1) {
    const h = parseInt(dtstart.slice(spIdx + 1, spIdx + 3), 10);
    return isNaN(h) ? 9 : h;
  }
  return 9;
}

/** Mirrors computeDuration in main.ts (floating local times). */
function computeDuration(s: string, e: string): number {
  const toLocal = (v: string) => {
    const clean = v.replace(/Z$/i, "");
    if (clean.length >= 15 && clean[8] === "T") {
      return `${clean.slice(0,4)}-${clean.slice(4,6)}-${clean.slice(6,8)}` +
             `T${clean.slice(9,11)}:${clean.slice(11,13)}:${clean.slice(13,15)}`;
    }
    return clean.replace(" ", "T");
  };
  const ms = new Date(toLocal(s)).getTime();
  const me = new Date(toLocal(e)).getTime();
  return isNaN(ms) || isNaN(me) ? 60 : Math.max(1, Math.round((me - ms) / 60000));
}

describe("poltergeist sample render path", () => {
  it("produces no NaN, at least 6 series, 15+ lit grid cells across 5+ hours, 8 non-zero weekly bars",
    () => {
      const events = parseIcs(SAMPLE_ICS);
      const today = new Date().toISOString().slice(0, 10);
      const from = addDays(today, -365);
      const to = addDays(today, 56);

      const hourMap = new Map<string, number>();
      const durationMap = new Map<string, number>();
      const rawOccs: Array<{
        key: string; label: string; date: string;
        amount: number; unit: string; source: string;
      }> = [];

      for (const ev of events) {
        if (ev.allDay || !ev.summary) continue;
        let dur = ev.duration ?? 60;
        if (ev.dtstart && ev.dtend) dur = computeDuration(ev.dtstart, ev.dtend);
        const key = normalize(ev.summary);
        if (!hourMap.has(key)) {
          hourMap.set(key, extractHour(ev.dtstart ?? ""));
          durationMap.set(key, dur);
        }
        if (!ev.rrule) continue;
        const dateOnly = ev.dtstart ? ev.dtstart.slice(0, 10) : ev.dtstart;
        const instances = expandEvent({ ...ev, dtstart: dateOnly }, from, to);
        for (const date of instances) {
          rawOccs.push({
            key, label: ev.summary, date, amount: dur,
            unit: "minutes", source: "from RRULE",
          });
        }
      }

      const series = detectAll(groupBy(rawOccs), normalize).series;

      // Convert annualToll to hours
      for (const s of series) s.annualToll = s.annualToll / 60;

      // ── at least 6 recurring series ──────────────────────────────────────
      expect(series.length).toBeGreaterThanOrEqual(6);

      // ── no NaN in numeric fields ──────────────────────────────────────────
      for (const s of series) {
        expect(isNaN(s.annualToll)).toBe(false);
        expect(isNaN(s.typicalAmount)).toBe(false);
        expect(isNaN(s.stability)).toBe(false);
        expect(s.annualToll).toBeGreaterThan(0);
      }

      const freed = series.reduce((sum, s) => sum + s.annualToll, 0);
      expect(isNaN(freed)).toBe(false);
      expect(freed).toBeGreaterThan(0);

      // ── 8 weekly load bars, all non-zero (8-week window, recurring meetings) ─
      const loadData: { value: number }[] = [];
      for (let w = 0; w < 8; w++) {
        const ws = addDays(today, w * 7);
        const we = addDays(ws, 6);
        let hours = 0;
        for (const s of series) {
          const dur = durationMap.get(s.key) ?? s.typicalAmount;
          for (const occ of s.dates) {
            if (occ >= ws && occ <= we) hours += dur / 60;
          }
        }
        loadData.push({ value: Math.round(hours * 10) / 10 });
      }
      const nonZeroBars = loadData.filter((d) => d.value > 0).length;
      expect(nonZeroBars).toBeGreaterThanOrEqual(8);

      // ── grid: ≥15 lit cells across ≥5 different hours (8-week window) ─────
      const todayDate = new Date(today + "T00:00:00Z");
      const dow2 = todayDate.getUTCDay();
      const diff = dow2 === 0 ? -6 : 1 - dow2;
      const mondayDate = new Date(todayDate);
      mondayDate.setUTCDate(todayDate.getUTCDate() + diff);
      const eightWeeks = new Date(mondayDate);
      eightWeeks.setUTCDate(mondayDate.getUTCDate() + 56);

      const cellMap = new Map<string, { label: string; count: number }>();
      for (const s of series) {
        const h = hourMap.get(s.key) ?? 9;
        const dur = durationMap.get(s.key) ?? s.typicalAmount;
        const spanHours = Math.max(1, Math.ceil(dur / 60));
        for (const d of s.dates) {
          const eventDate = new Date(d + "T00:00:00Z");
          if (eventDate < mondayDate || eventDate >= eightWeeks) continue;
          const dayOfWeek = eventDate.getUTCDay();
          for (let dh = 0; dh < spanHours; dh++) {
            const cellHour = (h + dh) % 24;
            const k = `${dayOfWeek}-${cellHour}`;
            const ex = cellMap.get(k) ?? { label: s.label, count: 0 };
            cellMap.set(k, { label: ex.label, count: ex.count + 1 });
          }
        }
      }

      expect(cellMap.size).toBeGreaterThanOrEqual(15);

      const distinctHours = new Set([...cellMap.keys()].map((k) => k.split("-")[1]));
      expect(distinctHours.size).toBeGreaterThanOrEqual(5);
    },
  );
});
