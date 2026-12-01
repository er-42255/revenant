---
inclusion: fileMatch
fileMatchPattern: ["apps/wraith-refills/**"]
---
# Wraith Refills — product steering

## One line
A pharmacy refill tracker that detects recurring medications, predicts run-out dates, and flags timing anomalies (late, early, stockpiling).

## Category: Revenant App
Wraith Refills is a micro-app built on the REVENANT skeleton, proving the kit works for a third use case beyond subscriptions and meetings.

## Pillars
1. **Files never leave the device.** No upload, no server.
2. **The skeleton carries the weight.** App code stays under 150 lines of TypeScript.
3. **Explain every detection.** Each medication shows fill dates, predicted run-out, and cadence.
4. **Calendar-correct.** Run-out dates respect the actual calendar.
5. **Act, don't just alarm.** "Refill reminder" exports a reminder `.ics` 5 days before run-out.
6. **Nothing phones home.** CSP blocks all network access.

## Who it is for
- Patients managing long-term medications
- Caregivers tracking refills for family members
- Anyone who wants to notice when a medication supply is running late or stacking up

## Non-goals
- Medical advice or drug checking
- Real medication or pharmacy names (fictional data only)
- API connections or OAuth
- Merchant-specific refill instructions

