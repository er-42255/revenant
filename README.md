# REVENANT

A skeleton for apps that find **what keeps coming back**: recurring charges, recurring meetings, refills, any periodic drain hidden in a file you already have.

Live: https://jaengtae-3926.github.io/revenant/ (three apps and the UI kit demo; every app has a *Try the sample* button).

## Why?

According to C+R Research (22 Apr – 2 May 2022), consumers underestimate their subscription spending by 155%: they said $86/month, but it was $219. 42% had forgotten they were still paying for something.

REVENANT helps you spot the pattern. Drop a CSV or iCalendar file, and the skeleton finds every recurring item, tells you why, and gives you an action that makes something: a checklist, a reminder, a draft message.

## Three apps, one skeleton

**Zombie Subscriptions** (`apps/zombie-subscriptions`, 343 lines): bank statement CSV → every repeating charge as a grave with its rhythm, next charge and yearly cost at the latest price. Findings sit inside the card: price creep, a free trial that became a bill, one service under two names. *Lay to rest* = cancellation checklist and a reminder three days before the next charge.

**Poltergeist Meetings** (`apps/poltergeist-meetings`, 317 lines): iCalendar export → a haunted week (days × working hours) where overlapping series rattle, an 8-week load chart, and hours per year per series. *Lay to rest* = three draft messages: end the series, move it to every other week (saves half), or make it optional.

**Wraith Refills** (`apps/wraith-refills`, 144 lines): pharmacy CSV → when each medication runs out, days of supply left, late and early refills. *Refill reminder* = a short checklist and a reminder five days before run-out. Sample medicines are fictional. Not medical advice. How Kiro built it from the kit, including what went wrong, is in `docs/third-app-run.md`.

Line counts are non-blank TypeScript lines in each app's `src/`, checked by `npm run lint`.

## Principles

1. **Files never leave.** No upload, no server. Parse in the tab.
2. **The skeleton carries the weight.** Each app stays under 400 lines (Wraith under 150). The skeleton does cadence detection, date arithmetic, CSV/ICS parsing and the UI elements.
3. **Explain everything.** Every grave says how often it rose, at what rhythm and how regularly ("rose 14 times, every month (±3 days), 100% regular").
4. **Calendar-correct.** Monthly means calendar month (31 January + 1 month = end of February).
5. **Act, not alarm.** Every revenant has an action that makes something: a checklist, a reminder, a message.
6. **Nothing phones home.** CSP `connect-src 'none'` on every page.

## Build your own

Copy the **Kiro kit** in `skeleton/kiro-kit/` (steering and spec templates), write a five-line brief, and let Kiro fill the spec, the steering and the app. An app supplies three things:

- `normalize(label)`: what counts as "the same thing"
- `rules(series)`: what is worth flagging
- a theme: the `--rv-*` CSS variables on `:root`

Templates: `skeleton/kiro-kit/steering/{product,structure,tech}.md` and `skeleton/kiro-kit/spec-template/{requirements,design,tasks}.md`.

## Skeleton API

**Core** (`skeleton/src/core/`):
- `civil`: `toDays`, `fromDays`, `addDays`, `addMonthsClamped`, `weekday`, `diffDays`
- `occurrence`: `groupBy`, `Occurrence` type
- `cadence`: `detectSeries`, `detectAll`, `seriesFromRrule`, `Cadence`, `Series` (weekly, biweekly, four-weekly, monthly, quarterly, yearly, with jitter tolerance)
- `money`: `parseAmount` (US and European styles, any currency symbol)
- `text`: `levenshtein` for fuzzy matching
- `week`: `weekGrid` for hour-by-hour load
- `sample`: `genSampleCsv` (the synthetic bank statement used by Zombie Subscriptions; see CR-1)

**Adapters** (`skeleton/src/adapters/`):
- `csv`: `parseCsv`, `serializeCsv`, `sniffDelimiter`, `mapRows`, `parseDate`, `dateOrderHint`
- `ics`: `parseIcs` (RRULE, EXDATE, RECURRENCE-ID, cancelled events), `expandEvent`, `writeReminderIcs`, `unfold`

**UI** (`skeleton/src/ui/`): `defineRevenantElements()` registers seven framework-free custom elements with shadow DOM:

| Element | What it is | App-facing attributes |
|---|---|---|
| `rv-dropzone` | file drop zone, keyboard operable | `accept="csv"` or `"ics"` |
| `rv-crypt` | responsive grid of graves | |
| `rv-grave` | one recurring series | `name`, `cadence`, `next`, `toll`, `toll-unit`, `toll-label`, `next-label`, `lay-label`, `keep-label`, `stability`, `explain`; findings go in `slot="finding"` |
| `rv-rising` | countdown chip | `date`, `label` |
| `rv-haunted-week` | days × hours heat grid with a text table | `.weekData` |
| `rv-load-chart` | 8-week bar chart with a text table | `.chartData` |
| `rv-lay-to-rest` | action panel with checklist and reminder `.ics` | `heading`, `steps`, `legend`, `next-label`, `amount-unit`, `remind-date`, `remind-summary`, `confirm-label`, `keep-label` |

Every element is themed only through the `--rv-*` variables the page sets on `:root` (`--rv-bg`, `--rv-bg2`, `--rv-fg`, `--rv-accent`, `--rv-on-accent`, `--rv-amber`, `--rv-muted`, `--rv-danger`, `--rv-border`, `--rv-radius`, `--rv-shadow`); the kit's defaults apply only where a page sets none. Every chart has a text table beside it.

**Public import path:** `@revenant/skeleton`

```ts
import {
  parseAmount, parseCsv, parseIcs,
  detectSeries, detectAll, groupBy,
  defineRevenantElements,
  type Series, type Occurrence
} from "@revenant/skeleton";
```

## Dev

```bash
npm install
npm test          # vitest + fast-check, 19 files
npm run build     # esbuild: skeleton kit and the three apps, then site/
npm run lint      # public-API-only imports and per-app line budgets
```

The GitHub Actions workflow runs the build, the tests and the lint before it deploys `site/` to GitHub Pages.

## Repo

```
.kiro/            steering, specs, agents, hooks (written before any code)
skeleton/
  src/core/       civil dates, cadence detection, amounts, sample statement
  src/adapters/   CSV and iCalendar
  src/ui/         the seven rv-* elements
  kiro-kit/       steering and spec templates for the next app
  demo.html       UI kit demo page
  CHANGE_REQUESTS.md
  test/
apps/
  zombie-subscriptions/   bank CSV → graves
  poltergeist-meetings/   iCalendar → haunted week
  wraith-refills/         pharmacy CSV → run-out dates (built from the kit)
docs/             third-app brief and run log
scripts/          build, lint, smoke test, hook runner
.github/workflows/pages.yml
```

## License

MIT
