# Design Document — REVENANT skeleton

## Public API (`skeleton/src/index.ts`)
```ts
export type Civil = string;                       // "YYYY-MM-DD"
export type Cadence = "weekly" | "biweekly" | "fourweekly" | "monthly" | "quarterly" | "yearly";
export interface Occurrence { label: string; key: string; date: Civil; time?: string /* "HH:MM" local */; amount: number; unit: "money" | "minutes" | "days"; source: string; allDay?: boolean; }
export interface Series { key: string; label: string; cadence: Cadence; dates: Civil[]; amounts: number[];
  regularity: number; nextDate: Civil; typicalAmount: number; firstAmount: number; lastAmount: number;
  periodsPerYear: number; annualToll: number; stability: number; explain: string; }
export interface Finding { kind: string; message: string; severity: 1 | 2 | 3; }
export interface RevenantApp { normalize(label: string): string; rules(s: Series, all: Series[], today: Civil): Finding[]; }

export { toDays, fromDays, addDays, addMonthsClamped, weekday, diffDays } from "./core/civil";
export { groupBy } from "./core/occurrence";
export { detectSeries, detectAll, seriesFromRrule } from "./core/cadence";   // detectAll(occ, normalize) → { series, skipped, singles }; seriesFromRrule(event, instances) → Series
export { levenshtein } from "./core/text";
export { weekGrid } from "./core/week";   // weekGrid(series[], from, weeks) → 7×24 cells {count, keys[]}
export { parseAmount } from "./core/money";
export { parseCsv, serializeCsv, sniffDelimiter, mapRows, parseDate, dateOrderHint } from "./adapters/csv";
export { parseIcs, expandEvent, writeReminderIcs } from "./adapters/ics";
export { defineRevenantElements } from "./ui/index";        // registers rv-* custom elements
```

## Cadence algorithm (`core/cadence.ts`)
1. For each group with ≥ 2 dates, compute the gaps in days.
2. For each cadence *c*, test each consecutive pair:
   - weekly/biweekly: `|gap − P| ≤ tol`.
   - monthly: `|diffDays(addMonthsClamped(prev, 1), cur)| ≤ 3`. Quarterly uses 3 months (tolerance 4) and yearly 12 months (tolerance 5). Every pair is compared with the calendar-predicted next date, never with a fixed 30.44.
3. `regularity(c) = matches / gaps`. Candidates need regularity ≥ 0.75 and the minimum count. Choose by regularity descending, then period ascending.
4. `nextDate` = the cadence step from the last date. Monthly stepping anchors on the **first** date's day of month, clamped, so a 31st series rises on 30 April, then 31 May.
5. `explain` = "rose {n} times, every {cadence} (±{tol} days), {round(regularity×100)}% regular".

## ICS expansion (`adapters/ics.ts`)
- Unfold lines (CRLF or LF followed by space or tab). Parse properties with parameters (`DTSTART;TZID=Europe/Paris:20261103T090000`). Values are date-time (`YYYYMMDDTHHMMSS[Z]`) or date (`YYYYMMDD`).
- Expand by walking periods from DTSTART by `INTERVAL`. For WEEKLY + BYDAY, generate the listed weekdays in each week (weeks start on MO by default). For MONTHLY + BYDAY ordinal, take the nth weekday of the month (negative counts from the end). For MONTHLY + BYMONTHDAY, skip months without that day (per RFC 5545). Stop at COUNT (which counts the generated instances, including DTSTART) or UNTIL (inclusive), and clip to the horizon `[from, to]`.
- Occurrence `amount` = duration in minutes.

## UI kit
- Custom elements with shadow DOM and `adoptedStyleSheets`. The theme tokens are `--rv-bg`, `--rv-fg`, `--rv-accent`, `--rv-muted`, `--rv-danger` and `--rv-radius`. `rv-grave` renders a tombstone silhouette (CSS clip-path) with the series data. Its sparkline is inline SVG.
- Events: `rv-file` (detail: name, text) from the dropzone, and `rv-lay-to-rest` (detail: series key) from a grave.

## Correctness properties (fast-check)
- **S1 Civil round-trip.** `fromDays(toDays(d)) = d` for all valid dates, and `toDays` is strictly increasing.
- **S2 Month clamping.** `addMonthsClamped(d, n)` is a valid date. Its day is `min(day(d), daysInMonth(target))`. `addMonthsClamped(addMonthsClamped(d,a),b)` has the same month as `addMonthsClamped(d,a+b)`.
- **S3 Recovery.** Generate a series by **gaps**, not dates. For the fixed-day cadences, each gap = period + j with |j| ≤ tolerance. For the calendar cadences, each date = the clamped calendar step from the previous date plus j with |j| ≤ tolerance. For any start date, cadence and count ≥ minimum, `detectSeries` returns that cadence with regularity 1.
- **S4 No phantom series.** For any group with fewer than the minimum occurrences, nothing is returned. For random dates whose gaps all differ from every cadence by more than the tolerance, nothing is returned.
- **S5 Annualisation.** `annualToll = typicalAmount × periodsPerYear`, and `typicalAmount` lies between the min and max amount.
- **S6 Normaliser idempotence** (contract for apps). The tests in each app assert `n(n(x)) = n(x)`.
- **S7 CSV round-trip.** `parseCsv(serializeCsv(rows))` returns the same rows for arbitrary strings, including quotes, delimiters and newlines.
- **S8 Amount parsing.** For any number formatted with any supported style, `parseAmount` returns it within 1e-9.
- **S9 RRULE bounds.** Expansions are sorted and unique, ≥ DTSTART, ≤ UNTIL, length ≤ COUNT, and every instance lies on a BYDAY weekday when one is given. No date in EXDATE appears.
- **S10 Reminder ICS round-trip.** `parseIcs(writeReminderIcs(e))` returns `e`'s summary, date and alarm offset.
- **S11 Stability.** `stability` is 1 for constant amounts, in [0, 1] always, and non-increasing as one amount moves away from the median.
- **S12 Overrides.** An instance with a `RECURRENCE-ID` override appears once, at the override time, and never at its original time.
- **S13 Week grid.** The total count over the cells of `weekGrid` equals the number of timed (non-all-day) instances in the range.
