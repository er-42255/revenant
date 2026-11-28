/**
 * Synthetic sample calendar for testing poltergeist detection
 * Generated relative to today with historical series
 */

function formatDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  const h = String(date.getUTCHours()).padStart(2, "0");
  const min = String(date.getUTCMinutes()).padStart(2, "0");
  const s = String(date.getUTCSeconds()).padStart(2, "0");
  return `${y}${m}${d}T${h}${min}${s}Z`;
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

function addMonths(date: Date, months: number): Date {
  const d = new Date(date);
  d.setUTCMonth(d.getUTCMonth() + months);
  return d;
}

// Find next Monday from a given date
function nextMonday(date: Date): Date {
  const d = new Date(date);
  const dow = d.getUTCDay();
  const diff = dow === 0 ? 1 : (1 - dow + 7) % 7 || 7;
  d.setUTCDate(d.getUTCDate() + diff);
  return d;
}

// Find next Tuesday from a given date
function nextTuesday(date: Date): Date {
  const d = new Date(date);
  const dow = d.getUTCDay();
  const diff = dow === 2 ? 0 : (2 - dow + 7) % 7 || 7;
  if (diff === 0) return d;
  d.setUTCDate(d.getUTCDate() + diff);
  return d;
}

function genSampleIcs(): string {
  const events = [];
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  // 1. Weekly Sync — started ~11 months ago, no end date (orphaned, heavy)
  // Start on a Monday so BYDAY=MO will match
  const weeklyStart = nextMonday(addMonths(today, -11));
  events.push({
    summary: "Weekly Sync",
    start: formatDate(weeklyStart),
    end: formatDate(addDays(weeklyStart, 1)),
    rrule: "FREQ=WEEKLY;BYDAY=MO",
  });

  // 2. Sprint Planning — biweekly, started ~7 months ago (also Monday)
  const sprintStart = nextMonday(addMonths(today, -7));
  events.push({
    summary: "Sprint Planning",
    start: formatDate(sprintStart),
    end: formatDate(addDays(sprintStart, 1)),
    rrule: "FREQ=WEEKLY;BYDAY=MO;INTERVAL=2",
  });

  // 3. Monthly All-Hands — first Tuesday, started ~4 months ago
  const allHandsBase = addMonths(today, -4);
  const allHandsStart = nextTuesday(new Date(allHandsBase.getUTCFullYear(), allHandsBase.getUTCMonth(), 1));
  events.push({
    summary: "Monthly All-Hands",
    start: formatDate(allHandsStart),
    end: formatDate(addDays(allHandsStart, 1)),
    rrule: "FREQ=MONTHLY;BYDAY=1TU",
  });

  // 4. Quarterly Review — started ~6 months ago (Wednesday of 2nd week)
  const quatStart = addMonths(today, -6);
  events.push({
    summary: "Quarterly Review",
    start: formatDate(quatStart),
    end: formatDate(addDays(quatStart, 2)),
    rrule: "FREQ=MONTHLY;INTERVAL=3",
  });

  // 5. Daily Stand-up — weekdays only, started ~3 months ago
  const standupStart = nextMonday(addMonths(today, -3));
  events.push({
    summary: "Daily Stand-up",
    start: formatDate(new Date(standupStart.getTime() + 15 * 60 * 60 * 1000)),
    end: formatDate(new Date(standupStart.getTime() + 15.5 * 60 * 60 * 1000)),
    rrule: "FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR",
  });

  // 6. 1:1 Check-in with Manager — weekly, started ~8 months ago (detected from repeats)
  const oneOnOneStart = nextMonday(addMonths(today, -8));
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

  // 7. Project Kickoff — started ~2 months ago, monthly
  const kickoffStart = addMonths(today, -2);
  events.push({
    summary: "Project Kickoff",
    start: formatDate(kickoffStart),
    end: formatDate(addDays(kickoffStart, 1.5)),
    rrule: "FREQ=MONTHLY",
  });

  // 8. Team Retro — started ~5 months ago, biweekly (Friday)
  const retroStart = new Date(addMonths(today, -5));
  // Find Friday
  const dow = retroStart.getUTCDay();
  const daysToFriday = (5 - dow + 7) % 7 || 7;
  retroStart.setUTCDate(retroStart.getUTCDate() + daysToFriday);
  events.push({
    summary: "Team Retro",
    start: formatDate(retroStart),
    end: formatDate(addDays(retroStart, 1.5)),
    rrule: "FREQ=WEEKLY;BYDAY=FR;INTERVAL=2",
  });

  // 9. Cancelled Event (should be ignored)
  events.push({
    summary: "Old Event",
    start: formatDate(addDays(today, -60)),
    end: formatDate(addDays(today, -59)),
    status: "CANCELLED",
  });

  // Generate ICS
  let ics = `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Revenant//EN\nCALSCALE:GREGORIAN\n`;

  for (const ev of events) {
    ics += `BEGIN:VEVENT\n`;
    ics += `SUMMARY:${ev.summary}\n`;
    ics += `DTSTART:${(ev as any).start}\n`;
    ics += `DTEND:${(ev as any).end}\n`;
    if ((ev as any).rrule) ics += `RRULE:${(ev as any).rrule}\n`;
    if ((ev as any).status) ics += `STATUS:${(ev as any).status}\n`;
    ics += `END:VEVENT\n`;
  }

  ics += `END:VCALENDAR`;
  return ics;
}

export const SAMPLE_ICS = genSampleIcs();
