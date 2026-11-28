# Requirements — Wraith Refills

## Context
Pharmacy refill histories hide patterns. Patients and caregivers often don't notice when medications run out early, refilled late, or stockpiled. This app detects recurring medications from a CSV export and predicts run-out dates, flagging timing anomalies.

## Must have
1. Parse pharmacy CSV files (date filled, medication name, days' supply) from user device
2. Detect recurring medication series using REVENANT skeleton
3. Show each medication as a grave card with predicted run-out date
4. Flag late refills (gap between run-out and next fill) and early stockpiling (fill > 7 days before run-out)
5. Provide "lay to rest" action: generate reminder `.ics` event 5 days before predicted run-out
6. CSP: no network access
7. Display "not medical advice" notice on page

## Users
- Patients managing long-term medications who want to notice refill timing anomalies
- Caregivers tracking medication refills for family members

## Success
- Users can drop a CSV, see medications with refill timing in < 1 second
- Each medication explains its predicted run-out date and shows findings (late, early, on-time)
- Users can export a reminder `.ics` to sync with calendar
- All logic runs client-side with no network requests

## Out of scope
- Medical advice or drug interaction checking
- Real medication or pharmacy merchant names (fictional data only)
- API connections to pharmacies or health systems
- Server storage or analytics

