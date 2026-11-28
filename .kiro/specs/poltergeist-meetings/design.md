# Design Document — Poltergeist Meetings

```
rv-dropzone ─(rv-file)─▶ main.ts ─▶ parseIcs ─▶ events
      events with RRULE ─▶ expandEvent(horizon) ─▶ series "from RRULE" (cadence from FREQ/INTERVAL)
      single events      ─▶ occurrences (unit "minutes") ─▶ detectAll(occ, normalize) ─▶ series "detected from repeats"
                                      ▼
                     rules.ts (orphaned · heavy · overlap) ─▶ rv-crypt · weekly load chart · rv-rising
                                      │  rv-lay-to-rest
                                      ▼
                     three message drafts (end · biweekly · optional) with hours/year, copy only
```

- The RRULE series cadence maps FREQ/INTERVAL to the skeleton cadences (WEEKLY/1 → weekly, WEEKLY/2 → biweekly, MONTHLY/1 → monthly, MONTHLY/3 → quarterly, YEARLY/1 → yearly). Any other rule shows as "custom" with its period in days.
- Overlap compares predicted instances over the next 8 weeks, as minute intervals on the same civil date.
- Properties: normaliser idempotence; hours per year = median minutes × periods per year ÷ 60; `orphaned` never raised for rules with COUNT or UNTIL.
