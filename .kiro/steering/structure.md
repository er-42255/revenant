---
inclusion: always
---

# Structure steering

```
/skeleton/
  src/index.ts                 PUBLIC API (the only import path for apps)
  src/core/civil.ts            civil dates: parse, toDays, fromDays, addMonthsClamped, weekday
  src/core/occurrence.ts       Occurrence type, groupBy(normalizer)
  src/core/cadence.ts          detectSeries(): cadence, regularity, next rising, annualise
  src/core/money.ts            amount parsing (signs, parentheses, separators, symbols)
  src/adapters/csv.ts          RFC 4180 parse/serialize, delimiter sniff, column mapping, date formats
  src/adapters/ics.ts          RFC 5545 unfold/parse VEVENT, RRULE subset expansion, EXDATE, ICS writer
  src/ui/                      rv-crypt, rv-grave, rv-rising, rv-lay-to-rest, rv-dropzone, theme.css
  kiro-kit/steering/*.md       steering templates for a new revenant app
  kiro-kit/spec-template/      requirements/design/tasks template for a new app
  test/
  CHANGE_REQUESTS.md           how app builders ask for skeleton changes
/apps/zombie-subscriptions/    index.html, src/(normalize|rules|main).ts, theme.css, samples/, test/, README.md
/apps/poltergeist-meetings/    index.html, src/(normalize|rules|main).ts, theme.css, samples/, test/, README.md
/site/                         landing page + built apps (generated)
/scripts/                      check-boundaries.mjs, check-app-size.mjs, run-hook.mjs
/apps/wraith-refills/          kit-proof app built by Kiro from skeleton/kiro-kit (see docs/third-app-run.md)
/docs/third-app-brief.md       the only input for the kit-proof run
```
Commits: `task N: <title>`. Commits from an app spec are prefixed with the app name.
