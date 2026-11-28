#!/usr/bin/env node
/**
 * Generate sample-calendar.ics with fictional recurring meetings
 * Runs as: node gen-sample.mjs > ../samples/sample-calendar.ics
 */

function formatDate(date) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  const h = String(date.getUTCHours()).padStart(2, "0");
  const min = String(date.getUTCMinutes()).padStart(2, "0");
  const s = String(date.getUTCSeconds()).padStart(2, "0");
  return `${y}${m}${d}T${h}${min}${s}Z`;
}

const events = [];
const baseDate = new Date("2025-09-15T09:00:00Z");

// Weekly Sync — started 14 months ago, no end date
events.push({
  summary: "Weekly Sync",
  start: formatDate(new Date("2024-09-16T09:00:00Z")),
  end: formatDate(new Date("2024-09-16T10:00:00Z")),
  rrule: "FREQ=WEEKLY;BYDAY=MO",
});

// Sprint Planning — biweekly, started 6 months ago
events.push({
  summary: "Sprint Planning",
  start: formatDate(new Date("2025-03-10T14:00:00Z")),
  end: formatDate(new Date("2025-03-10T15:00:00Z")),
  rrule: "FREQ=WEEKLY;BYDAY=MO;INTERVAL=2",
});

// Monthly All-Hands — first Tuesday of month
events.push({
  summary: "Monthly All-Hands",
  start: formatDate(new Date("2025-09-02T11:00:00Z")),
  end: formatDate(new Date("2025-09-02T12:00:00Z")),
  rrule: "FREQ=MONTHLY;BYDAY=1TU",
});

// 1:1 Check-in — repeated single events (3 occurrences)
for (let i = 0; i < 3; i++) {
  const d = new Date("2025-09-01T10:00:00Z");
  d.setDate(d.getDate() + i * 7);
  const end = new Date(d);
  end.setMinutes(end.getMinutes() + 30);
  events.push({
    summary: "1:1 Check-in",
    start: formatDate(d),
    end: formatDate(end),
  });
}

// Cancelled event (should be ignored per RFC 5545)
events.push({
  summary: "Cancelled Event",
  start: formatDate(new Date("2025-09-15T16:00:00Z")),
  end: formatDate(new Date("2025-09-15T17:00:00Z")),
  status: "CANCELLED",
});

// Generate ICS
console.log("BEGIN:VCALENDAR");
console.log("VERSION:2.0");
console.log("PRODID:-//Revenant//EN");
console.log("CALSCALE:GREGORIAN");

for (const ev of events) {
  console.log("BEGIN:VEVENT");
  console.log(`SUMMARY:${ev.summary}`);
  console.log(`DTSTART:${ev.start}`);
  console.log(`DTEND:${ev.end}`);
  if (ev.rrule) console.log(`RRULE:${ev.rrule}`);
  if (ev.status) console.log(`STATUS:${ev.status}`);
  console.log("END:VEVENT");
}

console.log("END:VCALENDAR");
