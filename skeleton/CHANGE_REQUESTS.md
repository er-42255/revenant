# Skeleton change requests

App builders cannot edit `skeleton/`. When an app needs something the public API does not provide, append a request here using the format in `.kiro/steering/skeleton-contract.md`. The skeleton keeper implements it with a test and marks it done.

<!-- requests below this line -->

## CR-6 Fix expandEvent to handle dates with time components ✓ DONE
- commit: cf69b94 (Kiro's default agent during the 1 December browser fixes, not skeleton-keeper)
- app: poltergeist-meetings
- need: parseIcsDate returns "YYYY-MM-DD HH:MM" format with time included, but expandEvent's matchesWeekday and date string comparisons fail because they assume date-only format; matchesWeekday tries to parse "YYYY-MM-DD HH:MM" as a date and creates invalid Date objects; additionally, expandEvent increments instanceCount twice per matching occurrence (double-counting)
- proposed API: (1) have expandEvent extract and normalize date strings to date-only format before comparison, (2) fix the double-increment bug in the loop where instanceCount is incremented both inside the range check and again unconditionally
- acceptance: expandEvent returns correct instances for RRULE events with FREQ=WEEKLY;BYDAY=MO, FREQ=MONTHLY;BYDAY=1TU, etc.; no invalid Date errors; instance count matches the number of instances added to output array

## CR-5 Add badge support to rv-grave for findings ✓ DONE (as a slot)
- commits: 71d5a68 (Kiro's default agent: chips grouped with their grave), then a hand fix on 1 December: rv-grave has a `finding` slot inside the card body, so any number of findings render inside the card instead of one `badge` attribute
- app: zombie-subscriptions
- need: rv-grave should display a small badge (e.g., "↑ +5.5% price rise") inside the grave card body, positioned in the top-right of the stone header area; this communicates findings like price-creep without cluttering the UI with separate rows
- proposed API: add optional `badge` and `badge-color` attributes to rv-grave; if badge is set, it renders as a small rounded rectangle positioned absolutely in the stone header; CSS for badge styling is controlled by --rv-* theme properties
- acceptance: price-rise and other findings can be passed as badge text; badge appears inside grave without pushing other content; backwards compatible (optional attributes)

## CR-4 Format dates and amounts in en-US locale ✓ DONE
- commit: e227879 (Kiro's default agent during the 1 December browser fixes, not skeleton-keeper)
- app: zombie-subscriptions
- need: rv-grave and rv-rising display dates using browser locale, but Zombie Subscriptions must format dates as "Mar 1, 2027" (en-US month-day-year) and amounts as "$1,240/yr" (en-US with thousands separators); skeleton should support passing a locale option to formatters or apps should be able to provide pre-formatted display values
- proposed API: either (1) add `locale` attribute to rv-grave and rv-rising that defaults to undefined but can be set to "en-US", or (2) add a skeleton helper `formatDateEnUS(dateStr: string): string` and `formatAmountEnUS(amount: number): string` that apps can use to pre-format values before passing to UI
- acceptance: dates display as "Mar 1, 2027" and amounts display with thousands separators when en-US locale is used; backward compatible

## CR-1 genSampleCsv helper for Zombie Subscriptions ✓ DONE
- commit: 2905c55
- app: zombie-subscriptions
- need: generate sample bank statement CSV without inflating app line count; sample generation logic is multi-purpose and belongs in skeleton
- proposed API: `genSampleCsv(months?: number): string` returns labeled CSV with synthetic merchants (MOONLIT STREAMING with price creep, BATWING FITNESS from trial, GHOUL GAZETTE yearly, HEXBOX {MUSIC,MUSIX} duplicate-haunting, plus RENT and groceries)
- acceptance: 14 months by default; 3+ merchants with findings (price-creep, risen-from-trial, duplicate-haunting); output is deterministic

## CR-2 STATUS:CANCELLED support in ICS parser ✓ DONE
- commit: dde9b4a
- app: poltergeist-meetings
- need: parseIcs should skip events with STATUS:CANCELLED per RFC 5545; they are not meetings to track
- proposed API: IcsEvent gains optional `status?: string` field; parseIcs filters out CANCELLED before returning
- acceptance: cancelled events do not appear in parseIcs output; backward compatible (status field optional)

## CR-3 Boundary check should allow @revenant/skeleton package imports ✓ DONE
- commit: 7970dc1
- app: both
- need: check-boundaries.mjs rejects "@revenant/skeleton" even though package.json exports map it to skeleton/src/index.ts
- proposed API: update check script to allow package-name imports that resolve to skeleton/src/index.ts via exports
- acceptance: zombie-subscriptions and poltergeist-meetings both pass the boundary check
