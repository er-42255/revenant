# REVENANT

A skeleton for apps that find **what keeps coming back**: recurring charges, recurring meetings, any periodic drain hidden in a file you already have.

## Why?

According to C+R Research (22 Apr – 2 May 2022), consumers underestimate their subscription spending by 155%: they said $86/month, but it was $219. 42% had forgotten they were still paying for something.

REVENANT helps you spot the pattern. Drop a CSV or iCalendar file, and the skeleton finds every recurring item, tells you why, and gives you a "lay to rest" action (a checklist, a reminder, a draft email).

## Two apps, two views

**Zombie Subscriptions** (`/apps/zombie-subscriptions`): bank statement CSV → see every subscription as a grave. Hours per year per charge. Which ones rose in price. Lay to rest = cancellation checklist.

**Poltergeist Meetings** (`/apps/poltergeist-meetings`): iCalendar export → see every recurring meeting as a ghost. Hours per year per series. Which ones have no end date. Lay to rest = polite message draft.

Money and time. CSV and ICS. One skeleton, two skins.

## Principles

1. **Files never leave.** No upload, no server. Parse in the tab.
2. **The skeleton carries the weight.** Each app is thin (< 400 TypeScript lines). The skeleton does cadence detection, date arithmetic, CSV/ICS parsing.
3. **Explain everything.** Every grave shows the dates that formed the series, the cadence rule, the confidence.
4. **Calendar-correct.** Monthly means calendar month (31st rises on 28/29 Feb). Daylight saving never breaks it.
5. **Act, not alarm.** Every revenant has a "lay to rest" that makes something: a checklist, a reminder, a message.
6. **Nothing phones home.** CSP `default-src 'self'; connect-src 'none'` blocks all network.

## Build your own

The **Kiro kit** in `skeleton/kiro-kit` lets you specify and build a third app in an afternoon.

### Quick start

1. Copy `/skeleton/kiro-kit/steering/` to your `.kiro/steering/`.
2. Write your `.kiro/specs/[app]/requirements.md`, `design.md`, `tasks.md` using the templates.
3. Create `/apps/[your-app]/` from the scaffold and implement:
   - `normalize(text: string): Occurrence[]` — parse your file type, extract recurring items
   - `rules(series: Series, all: Series[], today: string): Finding[]` — apply domain rules
   - UI using `rv-grave`, `rv-rising`, `rv-lay-to-rest` from the skeleton
4. `npm test` to verify your fast-check properties.
5. `npm run build` bundles to < 90 KB.

### Example: Medication refills

A hospital pharmacy CSV: `Drug, Filled Date, Quantity`.

**Normalize:** Parse dates, extract refill intervals (every 30 days → monthly, every 90 days → quarterly).

**Rules:** Flag drugs with no refill for 6+ months (might be discontinued). Flag increasing quantity (escalating doses).

**Action:** Generate a reminder for the next refill date, or a message to call the pharmacy.

Code is ~ 150 lines. Full app ready in one session.

### Templates

- `skeleton/kiro-kit/steering/product.md` — what your app solves
- `skeleton/kiro-kit/steering/structure.md` — repo layout and import pattern
- `skeleton/kiro-kit/steering/tech.md` — TypeScript, build, budget, CSP
- `skeleton/kiro-kit/spec-template/requirements.md` — user stories, success criteria
- `skeleton/kiro-kit/spec-template/design.md` — normalize, rules, UI flow
- `skeleton/kiro-kit/spec-template/tasks.md` — implementation checklist

## Skeleton API

**Core** (`src/core/`):
- `civil`: `toDays`, `fromDays`, `addDays`, `addMonthsClamped`, `weekday`, `diffDays`
- `occurrence`: `groupBy`, `Occurrence` type
- `cadence`: `detectSeries`, `detectAll`, `seriesFromRrule`, `Cadence`, `Series` types
- `money`: `parseAmount` (US, European, any currency symbol)
- `text`: `levenshtein` for fuzzy matching
- `week`: `weekGrid` for hour-by-hour meeting load

**Adapters** (`src/adapters/`):
- `csv`: `parseCsv`, `serializeCsv`, `sniffDelimiter`, `mapRows`, `parseDate`, `dateOrderHint`
- `ics`: `parseIcs`, `expandEvent`, `writeReminderIcs`, `unfold`

**UI** (`src/ui/`):
- `defineRevenantElements()` registers `rv-dropzone`, `rv-grave`, `rv-rising`, `rv-lay-to-rest`, `rv-crypt`
- All use shadow DOM, CSS custom properties (`--rv-bg`, `--rv-fg`, `--rv-accent`, `--rv-muted`, `--rv-danger`, `--rv-radius`)
- WCAG 2.2 AA, keyboard navigable, dark mode, reduced motion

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
npm test          # vitest + fast-check for all suites
npm run build     # esbuild both apps to dist/app.js
npm run lint      # check-boundaries, check-app-size
```

## Repo

```
skeleton/
  src/
    core/         Civil dates, cadence detection, amount parsing
    adapters/     CSV and iCalendar parsing
    ui/           Custom elements (rv-*)
    index.ts      Public API
  kiro-kit/       Templates for a third app
  demo.html       UI kit showcase
  test/           Fast-check properties for core
  
apps/
  zombie-subscriptions/   Bank CSV → graves
  poltergeist-meetings/   iCalendar → haunted week
  
.github/workflows/pages.yml   Deploy to GitHub Pages
```

## License

MIT
