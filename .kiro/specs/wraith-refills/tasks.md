# Implementation Plan — Wraith Refills

Each task ends with npm test passing and a commit `wraith: <title>`.

- [ ] 1. App scaffold: `apps/wraith-refills/`, package.json, tsconfig.json, index.html with CSP
- [ ] 2. Normalize: `src/normalize.ts` with CSV parser and Occurrence extraction (date, medication, days)
- [ ] 3. Rules: `src/rules.ts` with refill timing logic (late, early, on-time findings)
- [ ] 4. Main: `src/main.ts` wiring normalize + rules + UI kit
- [ ] 5. UI: Bind dropzone, grave cards, lay-to-rest action (reminder `.ics` export)
- [ ] 6. README: Usage, examples, samples, screenshots

All app code ≤ 150 non-blank lines (excluding tests). No line > 100 chars.

