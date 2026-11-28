# Structure steering

Your app structure mirrors the skeleton. Key directories:

```
/apps/[your-app]/
  src/
    normalize.ts       Parse input file, extract Occurrences
    rules.ts          Apply domain logic to Series
    main.ts           Wire normalize, rules, UI together
  index.html          With CSP meta tag
  tsconfig.json       Extends root
  test/               Fast-check properties
  README.md           How to use your app
```

## Pattern
1. **normalize(text, hint)**: Parse CSV/ICS → Occurrence[]
2. **rules(series, all, today)**: Return Finding[] (warnings, tips)
3. **UI**: Bind normalize + rules to rv-grave, rv-rising, etc.

## Import from skeleton
```ts
import {
  parseAmount, parseCsv, parseIcs,
  detectSeries, detectAll,
  groupBy, type Occurrence, type Series
} from "@revenant/skeleton";
```

Commits: `[app-name]: <title>` for app-specific changes.
