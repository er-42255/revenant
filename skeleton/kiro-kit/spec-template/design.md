# Design — [App Name]

## Normalize
```ts
export function normalize(text: string): Occurrence[] {
  // 1. Parse file (CSV, ICS, etc.)
  // 2. Extract: label, date, amount, unit, source
  // 3. Return array of Occurrence
  // 4. No network calls
  return [];
}
```

## Rules
```ts
export function rules(s: Series, all: Series[], today: string): Finding[] {
  // Apply domain logic to each series:
  // - Price creep warnings
  // - Orphaned series (no end, too old)
  // - Unusual patterns
  // Return findings with severity (1=info, 2=warning, 3=critical)
  return [];
}
```

## UI Flow
1. rv-dropzone → file drop
2. normalize(text) → Occurrence[]
3. detectAll() → Series[]
4. rules(series, ...) → Finding[]
5. Render rv-grave cards
6. User clicks "lay to rest" → custom action

## Example action
"Lay to rest" for [your app]:
- Export reminder .ics
- Generate cancellation email
- Create checklist

## Persistence
No server storage. User can:
- Save results as JSON
- Export as [format]
- Print for reference
