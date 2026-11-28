/**
 * Civil date utilities
 * - Dates are "YYYY-MM-DD" strings
 * - Days are count from epoch (1970-01-01 = day 0)
 * - All arithmetic uses days-from-epoch to avoid Date object issues
 */

const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysInMonth(year: number, month: number): number {
  if (month === 1 && isLeapYear(year)) return 29;
  return DAYS_IN_MONTH[month];
}

/**
 * Convert civil date to days from 1970-01-01
 */
export function toDays(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  let days = 0;

  // Count days from 1970 to the year before target
  if (y >= 1970) {
    for (let year = 1970; year < y; year++) {
      days += isLeapYear(year) ? 366 : 365;
    }
  } else {
    for (let year = y; year < 1970; year++) {
      days -= isLeapYear(year) ? 366 : 365;
    }
  }

  // Count days for complete months in target year
  for (let month = 0; month < m - 1; month++) {
    days += daysInMonth(y, month);
  }

  // Add day of month
  days += d;
  return days;
}

/**
 * Convert days from 1970-01-01 to civil date
 */
export function fromDays(days: number): string {
  let year = 1970;
  let remaining = days;

  if (remaining >= 0) {
    while (remaining > 0) {
      const daysInYear = isLeapYear(year) ? 366 : 365;
      if (remaining >= daysInYear) {
        remaining -= daysInYear;
        year++;
      } else {
        break;
      }
    }
  } else {
    while (remaining < 0) {
      year--;
      const daysInYear = isLeapYear(year) ? 366 : 365;
      remaining += daysInYear;
    }
  }

  let month = 0;
  while (month < 12 && remaining > daysInMonth(year, month)) {
    remaining -= daysInMonth(year, month);
    month++;
  }

  const day = remaining;
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/**
 * Add days to a date
 */
export function addDays(date: string, numDays: number): string {
  return fromDays(toDays(date) + numDays);
}

/**
 * Add months to a date, clamping the day to the target month's max
 */
export function addMonthsClamped(date: string, months: number): string {
  const [y, m, d] = date.split("-").map(Number);
  let newMonth = m + months;
  let newYear = y;

  while (newMonth > 12) {
    newMonth -= 12;
    newYear++;
  }

  while (newMonth < 1) {
    newMonth += 12;
    newYear--;
  }

  const maxDay = daysInMonth(newYear, newMonth - 1);
  const clampedDay = Math.min(d, maxDay);

  return `${newYear}-${String(newMonth).padStart(2, "0")}-${String(clampedDay).padStart(2, "0")}`;
}

/**
 * Difference in days between two dates (can be negative)
 */
export function diffDays(a: string, b: string): number {
  return toDays(b) - toDays(a);
}

/**
 * Get weekday (0 = Monday, 6 = Sunday)
 */
export function weekday(date: string): number {
  const days = toDays(date);
  const epochWeekday = 3; // 1970-01-01 was a Thursday
  const wd = (days + epochWeekday) % 7;
  return wd < 0 ? wd + 7 : wd;
}
