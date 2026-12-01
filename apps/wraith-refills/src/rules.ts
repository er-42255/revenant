import { addDays, diffDays, type Series } from "@revenant/skeleton";
export interface Finding { rule: "late-refill" | "early-stockpile" | "on-time"; message: string; }
export function rules(s: Series): Finding[] {
  if (s.amounts.length < 2) return [];
  const f: Finding[] = [];
  for (let i = 0; i < s.amounts.length - 1; i++) {
    // civil-date arithmetic from the skeleton, not raw Date math
    const diff = diffDays(addDays(s.dates[i], Math.round(s.amounts[i])), s.dates[i + 1]);
    if (diff > 1) f.push({ rule: "late-refill", message: `Late: ${diff}d after run-out` });
    else if (diff < -7) f.push({
      rule: "early-stockpile", message: `Early: ${Math.abs(diff)}d before run-out`,
    });
    else f.push({ rule: "on-time", message: "On-time" });
  }
  return f;
}
