# Poltergeist Meetings

Drop an iCalendar export to find recurring meetings that haunt your calendar.

## What it finds

**Orphaned haunts:** Recurring series with no end date, running for 6+ months.
**Heavy haunts:** Series taking ≥ 26 hours per year.
**Collisions:** Two series fighting over the same hour in 50%+ of their overlapping weeks.

## How it works

1. Drop a `.ics` file or click to upload
2. Poltergeist expands RRULE series over the next 8 weeks and detects patterns in repeated single events
3. Each recurring meeting shows:
   - Cadence (weekly, monthly, etc.)
   - Next occurrence
   - Hours per year
   - Findings (orphaned, heavy, overlaps)
   - Source (RRULE or detected)

4. Click a meeting to lay it to rest:
   - Copy one of three message drafts (end, biweekly, optional)
   - Each draft includes the annual hours saved
   - Nothing is sent — only copied to your clipboard

## Technical

- **Files stay local.** No upload, no server. Parsing is in-browser.
- **Built from:** Skeleton API for cadence detection, RRULE expansion, civil date math.
- **Thin app:** 398 non-blank lines of TypeScript + tests.
- **Styled:** Spectral violet theme with optional flicker animation (prefers-reduced-motion respected).
- **Sample:** Fictional recurring meetings (Weekly Sync, Sprint Planning, All-Hands, 1:1s) pre-generated.

## Try it

Click "Try the sample" to see a demo calendar.

## CSP

The page enforces `connect-src 'none'` — no network requests possible.
