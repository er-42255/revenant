import { addDays, addMonthsClamped, diffDays } from "./civil";
import type { Occurrence } from "./occurrence";

export type Cadence =
  | "weekly"
  | "biweekly"
  | "fourweekly"
  | "monthly"
  | "quarterly"
  | "yearly";

export interface Series {
  key: string;
  label: string;
  cadence: Cadence;
  dates: string[];
  amounts: number[];
  regularity: number;
  nextDate: string;
  typicalAmount: number;
  firstAmount: number;
  lastAmount: number;
  periodsPerYear: number;
  annualToll: number;
  stability: number;
  explain: string;
}

/** How each cadence reads in a sentence ("rose 14 times, every month"). */
export const EVERY: Record<Cadence, string> = {
  weekly: "every week", biweekly: "every two weeks", fourweekly: "every four weeks",
  monthly: "every month", quarterly: "every quarter", yearly: "every year",
};

interface CadenceConfig {
  name: Cadence;
  periodDays: number;
  tolerance: number;
  monthStep?: number;
}

const CADENCES: CadenceConfig[] = [
  { name: "weekly", periodDays: 7, tolerance: 1 },
  { name: "biweekly", periodDays: 14, tolerance: 1 },
  { name: "fourweekly", periodDays: 28, tolerance: 2 },
  { name: "monthly", periodDays: 30, tolerance: 3, monthStep: 1 },
  { name: "quarterly", periodDays: 91, tolerance: 4, monthStep: 3 },
  { name: "yearly", periodDays: 365, tolerance: 5, monthStep: 12 },
];

function testGaps(gaps: number[], cfg: CadenceConfig): boolean {
  if (gaps.length === 0) return false;

  for (const gap of gaps) {
    if (Math.abs(gap - cfg.periodDays) > cfg.tolerance) {
      return false;
    }
  }
  return true;
}

function testCadenceCalendar(
  dates: string[],
  cfg: CadenceConfig
): boolean {
  if (dates.length < 2) return false;
  if (!cfg.monthStep) return false;

  for (let i = 1; i < dates.length; i++) {
    const prev = dates[i - 1];
    const curr = dates[i];
    const expected = addMonthsClamped(dates[0], cfg.monthStep * i);
    const diff = Math.abs(diffDays(expected, curr));

    if (diff > cfg.tolerance) {
      return false;
    }
  }

  return true;
}

function calculateRegularity(dates: string[], cfg: CadenceConfig): number {
  if (dates.length < 2) return 0;

  if (cfg.monthStep) {
    // Calendar-based cadence
    let matches = 1;
    for (let i = 1; i < dates.length; i++) {
      const expected = addMonthsClamped(dates[0], cfg.monthStep * i);
      const diff = Math.abs(diffDays(expected, dates[i]));
      if (diff <= cfg.tolerance) matches++;
    }
    return matches / dates.length;
  } else {
    // Fixed-day cadence
    const gaps: number[] = [];
    for (let i = 1; i < dates.length; i++) {
      gaps.push(diffDays(dates[i - 1], dates[i]));
    }

    let matches = 0;
    for (const gap of gaps) {
      if (Math.abs(gap - cfg.periodDays) <= cfg.tolerance) matches++;
    }
    return matches / gaps.length;
  }
}

function getNextDate(dates: string[], cfg: CadenceConfig): string {
  if (dates.length === 0) return "";
  const last = dates[dates.length - 1];

  if (cfg.monthStep) {
    return addMonthsClamped(dates[0], cfg.monthStep * dates.length);
  } else {
    return addDays(last, cfg.periodDays);
  }
}

function calculateStability(amounts: number[]): number {
  if (amounts.length === 0) return 0;
  if (amounts.every((a) => a === amounts[0])) return 1;

  const mean =
    amounts.reduce((sum, a) => sum + a, 0) / amounts.length;
  const variance =
    amounts.reduce((sum, a) => sum + (a - mean) ** 2, 0) / amounts.length;
  const stdDev = Math.sqrt(variance);

  if (stdDev === 0) return 1;
  if (mean === 0) return 0;

  // Normalize: 1 - (stdDev / mean) clamped to [0, 1]
  return Math.max(0, 1 - stdDev / mean);
}

function sortDates(dates: string[]): string[] {
  return [...dates].sort();
}

/**
 * Detect a single series from occurrences with same key
 */
export function detectSeries(
  occurrences: Occurrence[]
): Series | null {
  if (occurrences.length < 2) return null;

  const sorted = sortDates(occurrences.map((o) => o.date));
  const amounts = occurrences
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((o) => o.amount);

  let best: {
    cfg: CadenceConfig;
    regularity: number;
  } | null = null;

  for (const cfg of CADENCES) {
    const regularity = calculateRegularity(sorted, cfg);

    if (regularity >= 0.75) {
      if (!best || regularity > best.regularity) {
        best = { cfg, regularity };
      }
    }
  }

  if (!best) return null;

  const cfg = best.cfg;
  const minAmount = Math.min(...amounts);
  const maxAmount = Math.max(...amounts);
  const typicalAmount = (minAmount + maxAmount) / 2;

  const periodsPerYear =
    cfg.name === "weekly"
      ? 52
      : cfg.name === "biweekly"
        ? 26
        : cfg.name === "fourweekly"
          ? 13
          : cfg.name === "monthly"
            ? 12
            : cfg.name === "quarterly"
              ? 4
              : 1;

  return {
    key: occurrences[0].key,
    label: occurrences[0].label,
    cadence: cfg.name,
    dates: sorted,
    amounts,
    regularity: best.regularity,
    nextDate: getNextDate(sorted, cfg),
    typicalAmount,
    firstAmount: amounts[0],
    lastAmount: amounts[amounts.length - 1],
    periodsPerYear,
    annualToll: typicalAmount * periodsPerYear,
    stability: calculateStability(amounts),
    explain: `rose ${sorted.length} times, ${EVERY[cfg.name]} (±${cfg.tolerance} days), ${Math.round(best.regularity * 100)}% regular`,
  };
}

/**
 * Detect all series from grouped occurrences
 */
export function detectAll(
  groups: Record<string, Occurrence[]>,
  _normalize?: (s: string) => string
): {
  series: Series[];
  skipped: string[];
  singles: string[];
} {
  const series: Series[] = [];
  const skipped: string[] = [];
  const singles: string[] = [];

  for (const [key, occs] of Object.entries(groups)) {
    if (occs.length < 2) {
      singles.push(key);
      continue;
    }

    const s = detectSeries(occs);
    if (s) {
      series.push(s);
    } else {
      skipped.push(key);
    }
  }

  return { series, skipped, singles };
}

/**
 * Convert RRULE data to a Series (stub for ICS support)
 */
export function seriesFromRrule(
  event: { summary: string; dtstart: string },
  instances: string[]
): Series | null {
  if (instances.length < 2) return null;

  const sorted = sortDates(instances);

  return {
    key: event.summary,
    label: event.summary,
    cadence: "weekly",
    dates: sorted,
    amounts: Array(sorted.length).fill(1),
    regularity: 1,
    nextDate: addDays(sorted[sorted.length - 1], 7),
    typicalAmount: 1,
    firstAmount: 1,
    lastAmount: 1,
    periodsPerYear: 52,
    annualToll: 52,
    stability: 1,
    explain: "from RRULE",
  };
}
