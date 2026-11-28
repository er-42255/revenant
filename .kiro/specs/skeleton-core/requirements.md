# Requirements Document — REVENANT skeleton

## Introduction
The skeleton turns rows from local files into periodic series ("revenants") and gives apps a UI kit and a Kiro kit. Two apps, Zombie Subscriptions and Poltergeist Meetings, must be buildable from it with three plug-ins each (normaliser, rules, skin).

## Requirements

### Requirement 1 — Civil dates
**User Story:** As an app builder, I want calendar-correct date arithmetic, so that monthly and yearly cadences never drift.
#### Acceptance Criteria
1. THE skeleton SHALL represent dates as `YYYY-MM-DD` strings and convert them to and from day numbers without `Date` arithmetic.
2. WHEN adding N months to a date whose day does not exist in the target month THEN `addMonthsClamped` SHALL return the last day of that month (Jan 31 + 1 month = Feb 28 or Feb 29).
3. THE skeleton SHALL compute the weekday of any date between 1900-01-01 and 2199-12-31 correctly.

### Requirement 2 — Occurrences and grouping
**User Story:** As an app builder, I want to group raw rows by a key I control, so that each app decides what "the same thing" means.
#### Acceptance Criteria
1. THE skeleton SHALL define `Occurrence { label, key, date, amount, unit, source }`, where `unit` is `"money"` or `"minutes"`.
2. WHEN `groupBy(occurrences, normalizer)` runs THEN it SHALL group by `normalizer(label)` and sort each group by date, then by input order.
3. THE skeleton SHALL treat an empty normalised key as ungroupable and report it in a `skipped` list.

### Requirement 3 — Cadence detection
**User Story:** As a user, I want things that repeat to be found automatically, so that I don't audit hundreds of rows.
#### Acceptance Criteria
1. THE skeleton SHALL recognise the cadences weekly (7 ± 1 days), biweekly (14 ± 2), four-weekly (28 ± 2, common for billing every 4 weeks), monthly (same calendar day ± 3, with clamping), quarterly (3 calendar months ± 4 days) and yearly (12 calendar months ± 5 days).
2. THE skeleton SHALL require at least 3 occurrences for weekly, biweekly, monthly and quarterly, and at least 2 for yearly.
3. THE skeleton SHALL compute `regularity` = the share of consecutive gaps that match the cadence, and SHALL accept a series only if regularity ≥ 0.75.
4. WHEN several cadences match THEN the skeleton SHALL choose the one with the highest regularity, then the shorter period.
5. THE skeleton SHALL predict `nextDate` from the last occurrence by the cadence (calendar-aware for monthly, quarterly and yearly).
6. THE skeleton SHALL compute `typicalAmount` (median), `firstAmount`, `lastAmount`, `periodsPerYear` (52, 26, 13, 12, 4, 1), `annualToll = typicalAmount × periodsPerYear`, and `stability` = 1 − (median absolute deviation ÷ median), clamped to [0, 1].
7. THE skeleton SHALL return for every series the matched occurrence dates and a plain-language `explain` string, for example "rose 6 times, every month (±3 days), 100% regular".

### Requirement 4 — CSV adapter
**User Story:** As a user with a bank export, I want any reasonable CSV to load, so that I don't need to clean it first.
#### Acceptance Criteria
1. THE adapter SHALL parse RFC 4180 CSV (quoted fields, escaped quotes, embedded newlines) and sniff the delimiter among `,` `;` `\t`.
2. THE adapter SHALL detect a header row and offer a column mapping (date, description, amount).
3. THE adapter SHALL parse dates in `YYYY-MM-DD`, `MM/DD/YYYY`, `DD/MM/YYYY`, `DD.MM.YYYY`. IF any value has a first or second part > 12 THEN it SHALL resolve the ambiguity, otherwise it SHALL ask the app to let the user choose.
4. THE adapter SHALL parse amounts with currency symbols, thousands separators (`,` or `.` or space), decimal comma, a leading minus or parentheses for negatives.
5. THE adapter SHALL serialize rows back to CSV such that parsing the output returns the same rows.

### Requirement 5 — iCalendar adapter
**User Story:** As a user with a calendar export, I want recurring events expanded, so that meetings defined by rules are counted.
#### Acceptance Criteria
1. THE adapter SHALL unfold RFC 5545 lines and parse `VEVENT` blocks with `UID`, `SUMMARY`, `DTSTART`, `DTEND` or `DURATION`, `RRULE`, `EXDATE` and `STATUS`.
2. THE adapter SHALL expand `RRULE` with `FREQ` (DAILY, WEEKLY, MONTHLY, YEARLY), `INTERVAL`, `COUNT`, `UNTIL`, `BYDAY` (weekly lists and monthly ordinal such as `2TU`, `-1FR`) and `BYMONTHDAY`, within a given horizon.
3. THE adapter SHALL drop dates listed in `EXDATE` and events with `STATUS:CANCELLED`. It SHALL apply `RECURRENCE-ID` overrides (moved or retimed instances), and SHALL mark all-day events (`VALUE=DATE`) so that apps can exclude them.
4. THE adapter SHALL treat `TZID` times as floating local times and SHALL document this.
5. THE adapter SHALL write a valid single-event `.ics` (for reminders) that it can parse back.

### Requirement 6 — UI kit
**User Story:** As an app builder, I want ready-made spooky components, so that an app needs only a skin.
#### Acceptance Criteria
1. THE kit SHALL provide `rv-dropzone` (file input and drag-drop, read locally), `rv-crypt` (grid of graves sorted by toll), `rv-grave` (one series: name, cadence badge, next rising, toll, sparkline of amounts, findings, explain), `rv-rising` (strip of the next 60 days marking predicted risings), `rv-haunted-week` (a 7 × 24 grid of recurring time slots, with a text-table twin), `rv-load-chart` (weekly bars with a table twin) and `rv-lay-to-rest` (an accessible dialog hosting the app's actions, including "still alive — keep").
2. THE kit SHALL be themed only through `--rv-*` CSS variables, and SHALL meet WCAG 2.2 AA with the default theme.
3. THE components SHALL be keyboard operable and SHALL respect reduced motion.

### Requirement 7 — Kiro kit
**User Story:** As a developer, I want templates to specify a new revenant app with Kiro, so that the skeleton is reusable beyond the two demos.
#### Acceptance Criteria
1. THE skeleton SHALL include `kiro-kit/steering/` templates (product, skeleton-contract) and a `kiro-kit/spec-template/` (requirements, design, tasks) whose placeholders name the three plug-ins.
2. THE README SHALL show how to copy the kit into `.kiro/` and ask Kiro to build a third app.
3. THE kit SHALL be proven by Wraith Refills (`apps/wraith-refills`), specified and built by Kiro from the kit and `docs/third-app-brief.md` only, with the run recorded in `docs/third-app-run.md`.

### Requirement 8 — Privacy
#### Acceptance Criteria
1. THE skeleton SHALL read files only through `FileReader` and blobs in the page, and SHALL make no network request.
