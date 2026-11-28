# Skeleton change requests

App builders cannot edit `skeleton/`. When an app needs something the public API does not provide, append a request here using the format in `.kiro/steering/skeleton-contract.md`. The skeleton keeper implements it with a test and marks it done.

<!-- requests below this line -->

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
