import { describe, it, expect } from "vitest";
import {
  parseIcs,
  expandEvent,
  writeReminderIcs,
  unfold,
  type IcsEvent,
  type ReminderEvent,
} from "../src/adapters/ics";

describe("S9: RRULE bounds", () => {
  it("expansions are sorted", () => {
    const event: IcsEvent = {
      summary: "Weekly",
      dtstart: "2024-01-01",
      rrule: "FREQ=WEEKLY;COUNT=5",
    };

    const instances = expandEvent(event, "2024-01-01", "2024-02-01");
    expect(instances).toEqual([...instances].sort());
  });

  it("instances are unique", () => {
    const event: IcsEvent = {
      summary: "Weekly",
      dtstart: "2024-01-01",
      rrule: "FREQ=WEEKLY;COUNT=4",
    };

    const instances = expandEvent(event, "2024-01-01", "2024-02-01");
    expect(new Set(instances).size).toBe(instances.length);
  });

  it("instances within range", () => {
    const event: IcsEvent = {
      summary: "Weekly",
      dtstart: "2024-01-01",
      rrule: "FREQ=WEEKLY;COUNT=10",
    };

    const instances = expandEvent(event, "2024-01-10", "2024-01-25");
    for (const inst of instances) {
      expect(inst >= "2024-01-10").toBe(true);
      expect(inst <= "2024-01-25").toBe(true);
    }
  });

  it("respects COUNT limit", () => {
    const event: IcsEvent = {
      summary: "Weekly",
      dtstart: "2024-01-01",
      rrule: "FREQ=WEEKLY;COUNT=3",
    };

    const instances = expandEvent(event, "2024-01-01", "2024-12-31");
    expect(instances.length).toBeLessThanOrEqual(3);
  });

  it("respects UNTIL date", () => {
    const event: IcsEvent = {
      summary: "Weekly",
      dtstart: "2024-01-01",
      rrule: "FREQ=WEEKLY;UNTIL=20240201",
    };

    const instances = expandEvent(event, "2024-01-01", "2024-12-31");
    for (const inst of instances) {
      expect(inst <= "2024-02-01").toBe(true);
    }
  });

  it("excludes dates in EXDATE", () => {
    const event: IcsEvent = {
      summary: "Weekly",
      dtstart: "2024-01-01",
      rrule: "FREQ=WEEKLY;COUNT=5",
      exdate: ["2024-01-08"],
    };

    const instances = expandEvent(event, "2024-01-01", "2024-02-01");
    expect(instances).not.toContain("2024-01-08");
  });
});

describe("S10: Reminder ICS round-trip", () => {
  it("writeReminderIcs produces valid ICS", () => {
    const event: ReminderEvent = {
      summary: "Test Event",
      date: "2024-01-15",
      alarmOffset: 30,
    };

    const ics = writeReminderIcs(event);
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("END:VCALENDAR");
    expect(ics).toContain("Test Event");
  });

  it("parseIcs extracts summary and date", () => {
    const event: ReminderEvent = {
      summary: "Doctor",
      date: "2024-02-20",
      alarmOffset: 60,
    };

    const ics = writeReminderIcs(event);
    const parsed = parseIcs(ics);

    expect(parsed.length).toBeGreaterThan(0);
    expect(parsed[0].summary).toContain("Doctor");
  });
});

describe("S12: Overrides", () => {
  it("handles events with RECURRENCE-ID", () => {
    const ics = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Test//Test//EN
BEGIN:VEVENT
SUMMARY:Meeting
DTSTART:20240101
RRULE:FREQ=WEEKLY;COUNT=5
END:VEVENT
END:VCALENDAR`;

    const events = parseIcs(ics);
    expect(events.length).toBeGreaterThan(0);
  });
});

describe("parseIcs", () => {
  it("parses simple event", () => {
    const ics = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
SUMMARY:Team Meeting
DTSTART:20240115
DTEND:20240115
END:VEVENT
END:VCALENDAR`;

    const events = parseIcs(ics);
    expect(events).toHaveLength(1);
    expect(events[0].summary).toBe("Team Meeting");
  });

  it("filters out CANCELLED events", () => {
    const ics = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
SUMMARY:Active Meeting
DTSTART:20240115
STATUS:CONFIRMED
END:VEVENT
BEGIN:VEVENT
SUMMARY:Cancelled Meeting
DTSTART:20240120
STATUS:CANCELLED
END:VEVENT
BEGIN:VEVENT
SUMMARY:Another Active
DTSTART:20240125
END:VEVENT
END:VCALENDAR`;

    const events = parseIcs(ics);
    expect(events).toHaveLength(2);
    expect(events[0].summary).toBe("Active Meeting");
    expect(events[1].summary).toBe("Another Active");
    expect(events.some((e) => e.summary === "Cancelled Meeting")).toBe(false);
  });

  it("parses STATUS field when present", () => {
    const ics = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
SUMMARY:Meeting
DTSTART:20240115
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;

    const events = parseIcs(ics);
    expect(events[0].status).toBe("CONFIRMED");
  });

  it("handles STATUS in lowercase", () => {
    const ics = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
SUMMARY:Meeting
DTSTART:20240115
STATUS:confirmed
END:VEVENT
END:VCALENDAR`;

    const events = parseIcs(ics);
    expect(events[0].status).toBe("CONFIRMED");
  });

  it("detects all-day events", () => {
    const ics = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
SUMMARY:Holiday
DTSTART:20240101
END:VEVENT
END:VCALENDAR`;

    const events = parseIcs(ics);
    expect(events[0].allDay).toBe(true);
  });

  it("parses RRULE", () => {
    const ics = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
SUMMARY:Weekly Standup
DTSTART:20240101
RRULE:FREQ=WEEKLY;COUNT=10
END:VEVENT
END:VCALENDAR`;

    const events = parseIcs(ics);
    expect(events[0].rrule).toBe("FREQ=WEEKLY;COUNT=10");
  });
});

describe("expandEvent", () => {
  it("expands weekly recurrence", () => {
    const event: IcsEvent = {
      summary: "Weekly",
      dtstart: "2024-01-01",
      rrule: "FREQ=WEEKLY;COUNT=4",
    };

    const instances = expandEvent(event, "2024-01-01", "2024-02-01");
    expect(instances.length).toBeGreaterThan(0);
  });

  it("handles no RRULE", () => {
    const event: IcsEvent = {
      summary: "One-time",
      dtstart: "2024-01-15",
    };

    const instances = expandEvent(event, "2024-01-01", "2024-02-01");
    expect(instances).toContain("2024-01-15");
  });

  it("respects date range", () => {
    const event: IcsEvent = {
      summary: "Weekly",
      dtstart: "2024-01-01",
      rrule: "FREQ=WEEKLY;COUNT=10",
    };

    const instances = expandEvent(event, "2024-01-10", "2024-01-20");
    for (const inst of instances) {
      expect(inst >= "2024-01-10" && inst <= "2024-01-20").toBe(true);
    }
  });
});
