import { describe, it, expect } from "vitest";
import { parseIcs, expandEvent, detectAll, groupBy } from "@revenant/skeleton";
import { SAMPLE_ICS } from "../src/sample";
import { normalize } from "../src/normalize";
import { rules } from "../src/rules";

describe("sample data", () => {
  it("generates valid ICS from sample", () => {
    expect(SAMPLE_ICS).toContain("BEGIN:VCALENDAR");
    expect(SAMPLE_ICS).toContain("END:VCALENDAR");
    expect(SAMPLE_ICS).toContain("BEGIN:VEVENT");
  });

  it("parses sample ICS without errors", () => {
    const events = parseIcs(SAMPLE_ICS);
    expect(events.length).toBeGreaterThan(0);
  });

  it("generates at least 6 recurring series from sample", () => {
    const events = parseIcs(SAMPLE_ICS);
    const today = new Date().toISOString().slice(0, 10);
    const from = new Date(new Date().getTime() - 365 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    const to = new Date(new Date().getTime() + 56 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);

    const occurrences: any[] = [];
    for (const ev of events) {
      if (ev.allDay || !ev.summary) continue;

      let dur = ev.duration || 60;
      if (ev.dtstart && ev.dtend) {
        const start = new Date(ev.dtstart + "Z").getTime();
        const end = new Date(ev.dtend + "Z").getTime();
        dur = Math.max(1, Math.round((end - start) / 60000));
      }

      if (ev.rrule) {
        // Normalize dtstart to date-only format for expandEvent
        const dateOnlyStart = ev.dtstart ? ev.dtstart.slice(0, 10) : ev.dtstart;
        const normalizedEv = { ...ev, dtstart: dateOnlyStart };
        const instances = expandEvent(normalizedEv, from, to);
        console.log(
          `${ev.summary}: ${instances.length} instances, first few: ${instances
            .slice(0, 3)
            .join(", ")}`
        );
        for (const date of instances) {
          occurrences.push({
            key: normalize(ev.summary),
            label: ev.summary,
            date,
            amount: dur,
            unit: "minutes",
          });
        }
      }
    }

    console.log(`Total occurrences: ${occurrences.length}`);
    console.log(`Unique labels: ${Array.from(new Set(occurrences.map((o) => o.label))).join(", ")}`);
    const series = detectAll(groupBy(occurrences), normalize).series;
    console.log(`Series: ${series.map((s) => s.label).join(", ")}`);
    expect(series.length).toBeGreaterThanOrEqual(6);
  });

  it("has at least one weekly series with no end date (orphaned)", () => {
    const events = parseIcs(SAMPLE_ICS);
    const today = new Date().toISOString().slice(0, 10);
    const from = new Date(new Date().getTime() - 365 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    const to = new Date(new Date().getTime() + 56 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);

    const occurrences: any[] = [];
    for (const ev of events) {
      if (ev.allDay || !ev.summary || !ev.rrule) continue;

      let dur = ev.duration || 60;
      if (ev.dtstart && ev.dtend) {
        const start = new Date(ev.dtstart + "Z").getTime();
        const end = new Date(ev.dtend + "Z").getTime();
        dur = Math.max(1, Math.round((end - start) / 60000));
      }

      // Normalize dtstart to date-only format for expandEvent
      const dateOnlyStart = ev.dtstart ? ev.dtstart.slice(0, 10) : ev.dtstart;
      const normalizedEv = { ...ev, dtstart: dateOnlyStart };
      const instances = expandEvent(normalizedEv, from, to);
      for (const date of instances) {
        occurrences.push({
          key: normalize(ev.summary),
          label: ev.summary,
          date,
          amount: dur,
          unit: "minutes",
        });
      }
    }

    const series = detectAll(groupBy(occurrences), normalize).series;
    const orphaned = series.filter((s) => {
      const findings = rules(s, series, today);
      return findings.some((f) => f.type === "orphaned");
    });
    expect(orphaned.length).toBeGreaterThanOrEqual(1);
  });

  it("has at least one biweekly series", () => {
    const events = parseIcs(SAMPLE_ICS);
    const series = events
      .filter((e) => e.rrule && e.rrule.includes("INTERVAL=2"))
      .map((e) => e.summary);
    expect(series.length).toBeGreaterThanOrEqual(1);
  });

  it("excluded cancelled events", () => {
    const events = parseIcs(SAMPLE_ICS);
    const cancelled = events.filter((e) => e.status === "CANCELLED");
    expect(cancelled.length).toBe(0);
  });

  it("generates events relative to today", () => {
    const now = new Date();
    now.setUTCHours(0, 0, 0, 0);
    const today = now.toISOString().slice(0, 10);

    expect(SAMPLE_ICS).toContain(today.slice(0, 4)); // Year matches
  });
});
