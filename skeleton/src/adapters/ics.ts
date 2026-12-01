/**
 * iCalendar (RFC 5545) parsing and expansion
 * Handles VEVENT, RRULE, EXDATE, RECURRENCE-ID, all-day flags
 */

export interface IcsEvent {
  summary: string;
  dtstart: string;
  dtend?: string;
  duration?: number;
  rrule?: string;
  exdate?: string[];
  status?: string;
  allDay?: boolean;
}

export interface ReminderEvent {
  summary: string;
  date: string;
  alarmOffset?: number;
}

/**
 * Unfold iCalendar lines (handle CRLF + space/tab)
 */
export function unfold(text: string): string[] {
  const lines = text.split(/\r?\n/);
  const unfolded: string[] = [];
  let current = "";

  for (const line of lines) {
    if (line.match(/^[ \t]/) && current) {
      current += line.slice(1);
    } else {
      if (current) unfolded.push(current);
      current = line;
    }
  }

  if (current) unfolded.push(current);
  return unfolded;
}

/**
 * Parse iCalendar text into events
 */
export function parseIcs(text: string): IcsEvent[] {
  const lines = unfold(text);
  const events: IcsEvent[] = [];
  let current: Partial<IcsEvent> | null = null;
  let inEvent = false;

  for (const line of lines) {
    const [key, ...rest] = line.split(":");
    const value = rest.join(":");
    const baseKey = key.split(";")[0];

    if (baseKey === "BEGIN" && value === "VEVENT") {
      inEvent = true;
      current = {};
    } else if (baseKey === "END" && value === "VEVENT") {
      if (current && current.status !== "CANCELLED") {
        events.push(current as IcsEvent);
      }
      current = null;
      inEvent = false;
    } else if (inEvent && current) {
      if (baseKey === "SUMMARY") {
        current.summary = value;
      } else if (baseKey === "DTSTART") {
        const allDay = /^\d{8}$/.test(value);
        current.dtstart = parseIcsDate(value);
        current.allDay = allDay;
      } else if (baseKey === "DTEND") {
        current.dtend = parseIcsDate(value);
      } else if (baseKey === "DURATION") {
        // Parse duration (e.g., PT1H30M)
        const match = value.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
        if (match) {
          const h = parseInt(match[1] || "0") * 60;
          const m = parseInt(match[2] || "0");
          const s = parseInt(match[3] || "0") / 60;
          current.duration = h + m + s;
        }
      } else if (baseKey === "RRULE") {
        current.rrule = value;
      } else if (baseKey === "EXDATE") {
        if (!current.exdate) current.exdate = [];
        const dates = value.split(",").map(parseIcsDate);
        current.exdate.push(...dates);
      } else if (baseKey === "STATUS") {
        current.status = value.toUpperCase();
      }
    }
  }

  return events;
}

/**
 * Parse ICS date format: YYYYMMDD or YYYYMMDDTHHMMSS[Z]
 */
function parseIcsDate(isoStr: string): string {
  if (isoStr.length === 8) {
    // Date only
    return `${isoStr.slice(0, 4)}-${isoStr.slice(4, 6)}-${isoStr.slice(6, 8)}`;
  }

  if (isoStr.includes("T")) {
    const [datePart, timePart] = isoStr.split("T");
    const time = timePart.replace("Z", "").slice(0, 6);
    return `${datePart.slice(0, 4)}-${datePart.slice(4, 6)}-${datePart.slice(6, 8)} ${time.slice(0, 2)}:${time.slice(2, 4)}`;
  }

  return isoStr;
}

/**
 * Expand RRULE instances within a date range.
 * Handles FREQ=WEEKLY with multiple BYDAY entries (advance daily),
 * FREQ=MONTHLY with BYDAY positional specifiers (e.g. 1TU),
 * and COUNT/UNTIL bounds without double-counting.
 */
export function expandEvent(
  event: IcsEvent,
  from: string,
  to: string
): string[] {
  if (!event.rrule) {
    if (event.dtstart >= from && event.dtstart <= to) {
      return [event.dtstart];
    }
    return [];
  }

  const rruleParts = parseRrule(event.rrule);

  if (!rruleParts) {
    return [event.dtstart].filter((d) => d >= from && d <= to);
  }

  const instances: string[] = [];
  const freq = rruleParts.freq || "DAILY";
  const count = rruleParts.count;
  const until = rruleParts.until;
  const interval = rruleParts.interval || 1;
  const byday = rruleParts.byday || [];
  const bymonthday = rruleParts.bymonthday || [];

  // For WEEKLY with multiple BYDAY values, advance one day at a time
  // so we can visit every weekday specified. For everything else use the
  // normal frequency step.
  const stepIsDaily = freq === "WEEKLY" && byday.length > 1;

  // For MONTHLY with positional BYDAY (e.g. "1TU", "-1FR"), generate the
  // target date for each month directly instead of day-stepping.
  const hasPositionalByday =
    freq === "MONTHLY" &&
    byday.length > 0 &&
    byday.some((d) => /^[+-]?\d+/.test(d));

  if (hasPositionalByday) {
    // Generate month-by-month from dtstart
    let [sy, sm] = event.dtstart.split("-").map(Number);
    for (let n = 0; n < (count ?? 2000); n++) {
      for (const bd of byday) {
        const target = nthWeekdayOfMonth(sy, sm, bd);
        if (!target) continue;
        if (target > (until ?? to)) break;
        if (target > to) break;
        if (target >= event.dtstart && target >= from) {
          instances.push(target);
        }
      }
      sm += interval;
      if (sm > 12) { sy += Math.floor((sm - 1) / 12); sm = ((sm - 1) % 12) + 1; }
      // Safety: stop if we've gone past 'to'
      if (`${sy}-${String(sm).padStart(2,"0")}-01` > to) break;
    }
    return instances.filter((d) => !event.exdate?.includes(d)).sort();
  }

  let current = event.dtstart;
  let instanceCount = 0;
  const limit = count ?? 2000;

  while (instanceCount < limit) {
    if (current > (until ?? to)) break;
    if (current > to) break;

    const matchesByday =
      byday.length === 0 || matchesWeekday(current, byday);
    const matchesBymonthday =
      bymonthday.length === 0 ||
      bymonthday.includes(parseInt(current.slice(8, 10), 10));

    // For WEEKLY with multi-BYDAY, also enforce that we're in a valid week
    // (i.e. in the same week-of-interval as dtstart).
    const matchesWeekInterval = (() => {
      if (freq !== "WEEKLY") return true;
      if (interval === 1) return true;
      // Count how many full weeks elapsed since dtstart
      const startD = toDayNum(event.dtstart);
      const currD  = toDayNum(current);
      const weeksSince = Math.floor((currD - startD) / 7);
      return weeksSince % interval === 0;
    })();

    if (matchesByday && matchesBymonthday && matchesWeekInterval) {
      instanceCount++;
      if (current >= from) instances.push(current);
    }

    // Advance: daily step for multi-BYDAY weekly, otherwise use frequency
    current = stepIsDaily
      ? addFreq(current, "DAILY", 1)
      : addFreq(current, freq, interval);
  }

  return instances
    .filter((d) => !event.exdate?.includes(d))
    .sort();
}

/** Convert YYYY-MM-DD to a day number for arithmetic. */
function toDayNum(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return Math.floor(new Date(y, m - 1, d).getTime() / 86_400_000);
}

/**
 * Parse RRULE string into components
 */
function parseRrule(rrule: string): {
  freq?: string;
  interval?: number;
  count?: number;
  until?: string;
  byday?: string[];
  bymonthday?: number[];
} | null {
  const parts: Record<string, string> = {};

  for (const part of rrule.split(";")) {
    const [key, value] = part.split("=");
    if (key && value) {
      parts[key.toUpperCase()] = value;
    }
  }

  return {
    freq: parts.FREQ,
    interval: parts.INTERVAL ? parseInt(parts.INTERVAL) : undefined,
    count: parts.COUNT ? parseInt(parts.COUNT) : undefined,
    until: parts.UNTIL ? parseIcsDate(parts.UNTIL) : undefined,
    byday: parts.BYDAY ? parts.BYDAY.split(",") : [],
    bymonthday: parts.BYMONTHDAY
      ? parts.BYMONTHDAY.split(",").map(Number)
      : [],
  };
}

/**
 * Return the Nth weekday of a given month, e.g. "1TU" = first Tuesday.
 * Supports positive (1..5) and negative (-1 = last) positions.
 * Returns null if the Nth occurrence doesn't exist in that month.
 */
function nthWeekdayOfMonth(year: number, month: number, byday: string): string | null {
  const rfcDays = ["MO","TU","WE","TH","FR","SA","SU"];
  const m = byday.match(/^([+-]?\d+)([A-Z]{2})$/i);
  if (!m) return null;
  const nth = parseInt(m[1], 10);
  const dayAbbr = m[2].toUpperCase();
  const target = rfcDays.indexOf(dayAbbr); // 0=MO…6=SU
  if (target === -1) return null;

  if (nth > 0) {
    // Find first occurrence of target weekday in month, then skip (nth-1) weeks
    const first = new Date(year, month - 1, 1);
    // JS: 0=Sun,1=Mon,...,6=Sat; RFC: 0=Mon,...,6=Sun
    const jsTarget = target === 6 ? 0 : target + 1;
    const delta = (jsTarget - first.getDay() + 7) % 7;
    const day = 1 + delta + (nth - 1) * 7;
    const daysInMonth = new Date(year, month, 0).getDate();
    if (day > daysInMonth) return null;
    return `${year}-${String(month).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
  } else {
    // Negative: count from end of month
    const daysInMonth = new Date(year, month, 0).getDate();
    const last = new Date(year, month - 1, daysInMonth);
    const jsTarget = target === 6 ? 0 : target + 1;
    const delta = (last.getDay() - jsTarget + 7) % 7;
    const day = daysInMonth - delta + (nth + 1) * 7;
    if (day < 1) return null;
    return `${year}-${String(month).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
  }
}

/**
 * Check if date matches BYDAY weekdays
 */
function matchesWeekday(date: string, byday: string[]): boolean {
  const weekdays = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];
  const daysInWeek = new Date(date + "T00:00:00").getDay();
  const dayIndex = (daysInWeek + 6) % 7; // Convert JS weekday to RFC weekday (MO=0)

  return byday.some(
    (day) => day.replace(/^[+-]?\d+/, "").toUpperCase() === weekdays[dayIndex]
  );
}

/**
 * Add frequency to date
 */
function addFreq(date: string, freq: string, interval: number): string {
  const [y, m, d] = date.split("-").map(Number);

  if (freq === "DAILY") {
    const newDate = new Date(y, m - 1, d + interval);
    return `${newDate.getFullYear()}-${String(newDate.getMonth() + 1).padStart(2, "0")}-${String(newDate.getDate()).padStart(2, "0")}`;
  }

  if (freq === "WEEKLY") {
    const newDate = new Date(y, m - 1, d + 7 * interval);
    return `${newDate.getFullYear()}-${String(newDate.getMonth() + 1).padStart(2, "0")}-${String(newDate.getDate()).padStart(2, "0")}`;
  }

  if (freq === "MONTHLY") {
    const newMonth = m + interval;
    const newYear = y + Math.floor((newMonth - 1) / 12);
    const finalMonth = ((newMonth - 1) % 12) + 1;

    // Clamp day to month
    const daysInMonth = new Date(newYear, finalMonth, 0).getDate();
    const finalDay = Math.min(d, daysInMonth);

    return `${newYear}-${String(finalMonth).padStart(2, "0")}-${String(finalDay).padStart(2, "0")}`;
  }

  if (freq === "YEARLY") {
    return `${y + interval}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  }

  return date;
}

/**
 * Write a reminder event as ICS format
 */
export function writeReminderIcs(event: ReminderEvent): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//REVENANT//Reminder//EN",
    "BEGIN:VEVENT",
    `SUMMARY:${event.summary}`,
    `DTSTART:${formatIcsDate(event.date)}`,
    `DTEND:${formatIcsDate(addDayToDate(event.date))}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `TRIGGER:-PT${event.alarmOffset || 0}M`,
    "DESCRIPTION:Reminder",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return lines.join("\r\n");
}

/**
 * Format date to ICS format
 */
function formatIcsDate(date: string): string {
  if (!date) return "";
  const [y, m, d] = date.split("-");
  return `${y}${m}${d}`;
}

/**
 * Add one day to a date
 */
function addDayToDate(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const newDate = new Date(y, m - 1, d + 1);
  return `${newDate.getFullYear()}-${String(newDate.getMonth() + 1).padStart(2, "0")}-${String(newDate.getDate()).padStart(2, "0")}`;
}
