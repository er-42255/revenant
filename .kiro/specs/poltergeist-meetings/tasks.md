# Implementation Plan — Poltergeist Meetings (agent: poltergeist-builder; writes only apps/poltergeist-meetings/**)

- [ ] 1. App scaffold: `index.html` using `rv-dropzone`, `rv-crypt` and `rv-rising`; `theme.css` skin; `src/main.ts`. _Req 1.1, 5.3_
- [ ] 2. `src/normalize.ts` with the prefix and ticket-id stripping from poltergeist.md. Idempotence property. _Req 5.2_
- [ ] 3. Load: `parseIcs` → `expandEvent` over the horizon → occurrences in minutes. Also feed single events to `detectAll`. Tag each series as "from RRULE" or "detected from repeats". _Req 1.1, 1.2, 2.2_
- [ ] 4. `src/rules.ts`: orphaned, heavy and overlap, with numbers in each message. Example tests. _Req 3_
- [ ] 5. Main view: `rv-haunted-week` (7 × 24) with rattling overlaps. Secondary: `rv-load-chart` for the next 8 weeks, the lay-to-rest dialog with three drafts and copy, "still alive — keep", and the freed-hours header. _Req 2.3, 4_
- [ ] 6. Sample: write `apps/poltergeist-meetings/scripts/gen-sample.mjs`, which generates `samples/sample-calendar.ics`. Include fictional series: "Weekly Sync" (RRULE weekly, no end, started 14 months ago), "Sprint Planning" (biweekly), "Monthly All-Hands" (MONTHLY BYDAY=1TU), a 1:1 exported as repeated single events, a cancelled event, and EXDATE holidays. Add the "Try the sample" button. _Req 1.3_
- [ ] 7. App README and the size check. Missing skeleton features go to CHANGE_REQUESTS.md. _Req 5.1_
