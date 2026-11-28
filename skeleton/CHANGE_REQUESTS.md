# Skeleton change requests

App builders cannot edit `skeleton/`. When an app needs something the public API does not provide, append a request here using the format in `.kiro/steering/skeleton-contract.md`. The skeleton keeper implements it with a test and marks it done.

<!-- requests below this line -->

## CR-1 genSampleCsv helper for Zombie Subscriptions
- app: zombie-subscriptions
- need: generate sample bank statement CSV without inflating app line count; sample generation logic is multi-purpose and belongs in skeleton
- proposed API: `genSampleCsv(months?: number): string` returns labeled CSV with synthetic merchants (MOONLIT STREAMING with price creep, BATWING FITNESS from trial, GHOUL GAZETTE yearly, HEXBOX {MUSIC,MUSIX} duplicate-haunting, plus RENT and groceries)
- acceptance: 14 months by default; 3+ merchants with findings (price-creep, risen-from-trial, duplicate-haunting); output is deterministic
