# Design — Wraith Refills

## Normalize
```ts
export function normalize(text: string): Occurrence[] {
  // 1. Parse pharmacy CSV (date, medication name, days' supply)
  // 2. Extract: label (medication name), date (fill date), amount (days' supply)
  // 3. Each row becomes an Occurrence with label, date, amount, unit='days'
  // 4. No network calls
  return [];
}
```

## Rules
```ts
export function rules(s: Series, all: Series[], today: string): Finding[] {
  // Apply domain logic to each medication series:
  // - Late refill: gap between predicted run-out and next fill
  // - Early stockpiling: fill > 7 days before predicted run-out
  // - On-time: normal refill pattern
  // Return findings with severity (1=info, 2=warning, 3=critical)
  return [];
}
```

## UI Flow
1. rv-dropzone → CSV file drop
2. normalize(text) → Occurrence[] (medication occurrences)
3. detectAll() → Series[] (medication series with cadence)
4. rules(series, ...) → Finding[] (refill timing findings)
5. Render rv-grave cards with run-out dates and findings
6. User clicks "lay to rest" → export reminder `.ics` 5 days before run-out

## Lay to Rest Action
For each medication:
- Generate reminder event in `.ics` format
- Event date = predicted run-out date - 5 days
- Event title = "Refill [medication]"
- User can download and import into calendar

## Toll
- Metric: days covered per year
- Calculated as: (sum of days' supply across all fills) / (days in period from first to last fill) × 365
- Shows annual medication coverage

## Persistence
No server storage. User can:
- Download reminder `.ics` for one medication or all
- Save findings as JSON
- Print for reference

