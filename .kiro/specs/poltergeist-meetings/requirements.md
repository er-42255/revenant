# Requirements Document — Poltergeist Meetings (app 2)

Built only from the skeleton's public API, plus three plug-ins (normaliser, rules, skin). See `.kiro/steering/poltergeist.md`.

### Requirement 1 — Load a calendar
1. WHEN the user drops or picks an `.ics` file THEN the app SHALL parse it locally and expand recurring events over the horizon `[today − 365 days, today + 56 days]`.
2. THE app SHALL also detect series among repeated single events with the same normalised summary.
3. THE app SHALL offer "Try the sample calendar", which loads the synthetic `samples/sample-calendar.ics` labelled "synthetic sample".

### Requirement 2 — Find the poltergeists
1. THE app SHALL show each recurring meeting series as a grave in `rv-crypt`, sorted by hours per year.
2. EACH grave SHALL show the summary, cadence, next occurrence, typical duration, hours per year, the source ("from RRULE" or "detected from repeats"), the explain string and findings.
3. THE app SHALL show a weekly load chart of meeting hours for the next 8 weeks, with the poltergeist share highlighted.

### Requirement 3 — Findings
1. THE app SHALL raise `orphaned`, `heavy` and `overlap` exactly as defined in poltergeist.md.

### Requirement 4 — Lay to rest
1. WHEN the user lays a poltergeist to rest THEN the app SHALL show three message drafts (end, biweekly, optional) with the computed hours per year, and a copy button. The app SHALL NOT send anything.
2. Laid-to-rest series SHALL move to a separate row, and the header SHALL show the hours per year freed if the proposal is accepted.

### Requirement 5 — Thinness and quality
1. App TypeScript (excluding tests) SHALL be ≤ 400 lines.
2. The normaliser SHALL be idempotent (fast-check).
3. THE app SHALL make no network requests.
