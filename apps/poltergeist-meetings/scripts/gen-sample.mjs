#!/usr/bin/env node
/**
 * Generate sample-calendar.ics with fictional recurring meetings
 * Relative to today with historical series and ongoing events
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

function addDays(date, days) {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

function addMonths(date, months) {
  const d = new Date(date);
  d.setUTCMonth(d.getUTCMonth() + months);
  return d;
}

const events = [];
const today = new Date();
today.setUTCHours(0, 0, 0, 0);

// 1. Weekly Sync — started ~11 months ago, no end date (orphaned, heavy)
events.push({
  summary: "Weekly Sync",
  start: formatDate(addMonths(addDays(today, -1), -11)),
  end: formatDate(addDays(addMonths(addDays(today, -1), -11), 1)),
  rrule: "FREQ=WEEKLY;BYDAY=MO",
});

// 2. Sprint Planning — biweekly, started ~7 months ago
events.push({
  summary: "Sprint Planning",
  start: formatDate(addDays(addMonths(today, -7), 10)),
  end: formatDate(addDays(addMonths(today, -7), 11)),
  rrule: "FREQ=WEEKLY;BYDAY=MO;INTERVAL=2",
});

// 3. Monthly All-Hands — first Tuesday, started ~4 months ago
const firstTuesday = new Date(today);
firstTuesday.setUTCDate(1);
while (firstTuesday.getUTCDay() !== 2) {
  firstTuesday.setUTCDate(firstTuesday.getUTCDate() + 1);
}
const allHandsStart = addMonths(firstTuesday, -4);
events.push({
  summary: "Monthly All-Hands",
  start: formatDate(allHandsStart),
  end: formatDate(addDays(allHandsStart, 1)),
  rrule: "FREQ=MONTHLY;BYDAY=1TU",
});

// 4. Quarterly Review — every 3 months, started ~6 months ago
events.push({
  summary: "Quarterly Review",
  start: formatDate(addMonths(today, -6)),
  end: formatDate(addDays(addMonths(today, -6), 2)),
  rrule: "FREQ=MONTHLY;INTERVAL=3;BYDAY=2WE",
});

// 5. Daily Stand-up — weekdays only, started ~3 months ago
const standupStart = addMonths(today, -3);
events.push({
  summary: "Daily Stand-up",
  start: formatDate(new Date(standupStart.getTime() + 15 * 60 * 60 * 1000)),
  end: formatDate(new Date(standupStart.getTime() + 15.5 * 60 * 60 * 1000)),
  rrule: "FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR",
});

// 6. 1:1 Check-in with Manager — weekly, started ~8 months ago (can be detected from repeats)
const oneOnOneStart = addMonths(today, -8);
for (let i = 0; i < 12; i++) {
  const d = addDays(oneOnOneStart, i * 7);
  if (d < today) continue;
  const end = new Date(d.getTime() + 30 * 60 * 1000);
  events.push({
    summary: "1:1 Check-in with Manager",
    start: formatDate(d),
    end: formatDate(end),
  });
  if (i >= 3) break;
}

// 7. Project Kickoff — started ~2 months ago, with exceptions
const kickoffStart = addMonths(today, -2);
events.push({
  summary: "Project Kickoff",
  start: formatDate(kickoffStart),
  end: formatDate(addDays(kickoffStart, 1.5)),
  rrule: "FREQ=MONTHLY;BYDAY=4TH",
});

// 8. Cancelled Event (should be ignored per RFC 5545)
events.push({
  summary: "Old Event",
  start: formatDate(addDays(today, -60)),
  end: formatDate(addDays(today, -59)),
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
