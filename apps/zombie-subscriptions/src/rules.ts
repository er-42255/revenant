/**
 * Rules engine for Zombie Subscriptions
 * Detects price-creep, risen-from-trial, duplicate-haunting
 */

import { levenshtein, type Series } from "@revenant/skeleton";

export interface Finding {
  rule: "price-creep" | "risen-from-trial" | "duplicate-haunting";
  message: string;
}

/**
 * Price creep: latest amount is ≥ 5% above first
 */
function checkPriceCreep(series: Series): Finding | null {
  if (series.amounts.length < 2) return null;

  const first = series.firstAmount;
  const latest = series.lastAmount;

  // Skip if amounts are equal
  if (Math.abs(first - latest) < 0.01) return null;

  const percentIncrease = ((latest - first) / first) * 100;

  if (percentIncrease >= 5) {
    return {
      rule: "price-creep",
      message: `This zombie got hungrier: +${percentIncrease.toFixed(1)}%`,
    };
  }

  return null;
}

/**
 * Risen from trial: first ≤ 1.00 and a later ≥ 3× first
 */
function checkRisenFromTrial(series: Series): Finding | null {
  if (series.amounts.length < 2) return null;

  const first = series.firstAmount;
  if (first > 1.0) return null;

  for (let i = 1; i < series.amounts.length; i++) {
    if (series.amounts[i] >= first * 3) {
      return {
        rule: "risen-from-trial",
        message: `Rose from a free trial on ${new Intl.DateTimeFormat("en-US",
          { month: "short", day: "numeric", year: "numeric" })
          .format(new Date(series.dates[i] + "T00:00:00"))}`,
      };
    }
  }

  return null;
}

/**
 * Duplicate haunting: two series with similar keys and same cadence
 */
export function checkDuplicateHaunting(
  series: Series,
  allSeries: Series[]
): Finding | null {
  for (const other of allSeries) {
    if (other.key === series.key) continue;
    if (other.cadence !== series.cadence) continue;

    const distance = levenshtein(series.key, other.key);
    if (distance <= 2) {
      return {
        rule: "duplicate-haunting",
        message: `Two graves, one zombie?`,
      };
    }
  }

  return null;
}

/**
 * Apply all rules to a series
 */
export function rules(
  series: Series,
  allSeries: Series[]
): Finding[] {
  const findings: Finding[] = [];

  const risen = checkRisenFromTrial(series);
  if (risen) findings.push(risen);

  // Only check price-creep if not risen from trial —
  // the jump from trial price to full price is not creep.
  if (!risen) {
    const priceCreep = checkPriceCreep(series);
    if (priceCreep) findings.push(priceCreep);
  }

  const dupe = checkDuplicateHaunting(series, allSeries);
  if (dupe) findings.push(dupe);

  return findings;
}
