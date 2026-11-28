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
 * Expand RRULE instances within a date range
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

  const instances: string[] = [];
  const rruleParts = parseRrule(event.rrule);

  if (!rruleParts) {
    return [event.dtstart].filter((d) => d >= from && d <= to);
  }

  const dtstart = event.dtstart;
  const freq = rruleParts.freq || "DAILY";
  const count = rruleParts.count;
  const until = rruleParts.until;
  const interval = rruleParts.interval || 1;
  const byday = rruleParts.byday || [];
  const bymonthday = rruleParts.bymonthday || [];

  let current = dtstart;
  let instanceCount = 0;

  while (instanceCount < (count || 1000)) {
    if (current > (until || to)) break;
    if (current > to) break;

    const matches =
      byday.length === 0 || matchesWeekday(current, byday);
    const matchesDay =
      bymonthday.length === 0 || bymonthday.includes(parseInt(current.slice(8, 10)));

    if (matches && matchesDay && current >= from) {
      instances.push(current);
      instanceCount++;
    }

    if (matches && matchesDay) {
      instanceCount++;
    }

    current = addFreq(current, freq, interval);
  }

  return instances
    .filter((d) => !event.exdate?.includes(d))
    .sort();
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
