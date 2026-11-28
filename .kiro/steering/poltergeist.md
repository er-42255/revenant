---
inclusion: fileMatch
fileMatchPattern: ["apps/poltergeist-meetings/**"]
---

# Poltergeist Meetings — app steering

- **Input:** an `.ics` calendar export. Events with an `RRULE` expand through the skeleton (EXDATE removed, `STATUS:CANCELLED` ignored). Repeated single events with the same normalised summary also form series through cadence detection, because many calendars export recurring meetings as separate events.
- **Normaliser:** lowercase. Strip prefixes such as `updated:`, `fwd:`, `[external]` and bracketed ticket ids. Collapse whitespace. It must be idempotent.
- **Occurrence amount:** duration in minutes (DTEND − DTSTART, or DURATION).
- **Rules → findings:**
  - `orphaned`: an RRULE with no `UNTIL` or `COUNT` whose first occurrence is more than 180 days before today. Copy: "Haunting since <date>, no end in sight".
  - `heavy`: ≥ 26 hours per year. Copy: "Takes N hours a year".
  - `overlap`: two series that collide in ≥ 50% of their occurrences in the next 8 weeks. Copy: "These two fight over the same hour".
- **Main view: the haunted week.** A 7 × 24 grid (Mon–Sun by hour) built with the skeleton component `rv-haunted-week`. Each recurring series occupies its usual slots. Cell intensity is the share of weeks that slot is haunted, and a series that overlaps another "rattles" (a small shake, none under reduced motion). The card list is secondary.
- **Toll:** hours per year = median minutes × periods per year ÷ 60. The weekly load chart covers the next 8 weeks.
- All-day events are not meetings and are excluded. Instances changed with `RECURRENCE-ID` use their override time.
- **Lay to rest:** a message draft the user can copy. It has three tones (end the series / move to biweekly / make it optional), each with the computed hours per year in the text. The app never sends anything.
- **Skin:** spectral violet `#b79cff` on midnight `#0f0c1d`. Occasional object-tilt flicker (≤ 1 per 8 s), none under reduced motion.
