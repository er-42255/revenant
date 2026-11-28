# Requirements Document — Zombie Subscriptions (app 1)

Built only from the skeleton's public API, plus three plug-ins (normaliser, rules, skin). See `.kiro/steering/zombie.md`.

### Requirement 1 — Load a statement
1. WHEN the user drops or picks a CSV THEN the app SHALL parse it locally with the skeleton adapter and show a column-mapping step (date, description, amount, sign convention, and date order when ambiguous).
2. THE app SHALL count only debits, and SHALL report how many rows were used, skipped as credits, and unparseable.
3. THE app SHALL offer "Try the sample statement", which loads the synthetic `samples/sample-bank.csv` labelled "synthetic sample — fictional merchants".

### Requirement 2 — Find the zombies
1. THE app SHALL detect series with `detectAll(occurrences, normalize)` and show each as a grave in `rv-crypt`, sorted by annual toll.
2. EACH grave SHALL show the merchant label, cadence ("rises every month"), next rising date, typical amount, annual toll, a sparkline of amounts, the explain string and findings.
3. THE header SHALL total the annual toll of all zombies and their count.

### Requirement 3 — Findings
1. THE app SHALL raise `price-creep`, `risen-from-trial` and `duplicate-haunting` exactly as defined in zombie.md.
2. EACH finding SHALL state the numbers it is based on.

### Requirement 4 — Lay to rest
1. WHEN the user lays a zombie to rest THEN the app SHALL show the generic cancellation checklist and offer a reminder `.ics`, dated 3 days before the next rising, made with `writeReminderIcs`.
2. WHEN a zombie is laid to rest THEN it SHALL move to a "laid to rest" row, and the header SHALL show the annual toll freed.

### Requirement 5 — Thinness and quality
1. App TypeScript (excluding tests) SHALL be ≤ 400 lines, as checked by `scripts/check-app-size.mjs`.
2. The normaliser SHALL be idempotent, with a fast-check property on arbitrary labels.
3. THE app SHALL make no network requests.
