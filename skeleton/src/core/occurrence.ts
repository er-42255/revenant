/**
 * Occurrence type and grouping utilities
 */

export interface Occurrence {
  label: string;
  key: string;
  date: string; // "YYYY-MM-DD"
  time?: string; // "HH:MM"
  amount: number;
  unit: "money" | "minutes" | "days";
  source: string;
  allDay?: boolean;
}

/**
 * Group occurrences by key, skipping those with skipped keys.
 * Returns object { [key]: Occurrence[] }
 */
export function groupBy(
  occurrences: Occurrence[],
  skipped?: Set<string>
): Record<string, Occurrence[]> {
  const groups: Record<string, Occurrence[]> = {};

  for (const occ of occurrences) {
    if (skipped?.has(occ.key)) continue;

    if (!groups[occ.key]) {
      groups[occ.key] = [];
    }
    groups[occ.key].push(occ);
  }

  return groups;
}
