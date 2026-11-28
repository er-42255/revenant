# Implementation Plan — REVENANT skeleton (agent: skeleton-keeper)

Each item ends with green tests and a commit `task N: <title>`. Hook runs are logged by `scripts/run-hook.mjs` to `.kiro/ledger/hooks.ndjson`.

- [ ] 1. Workspace scaffold: root `package.json` with workspaces (`skeleton`, `apps/*`), `tsconfig.base.json`, vitest config, esbuild build script, the Pages workflow, and `scripts/check-boundaries.mjs` and `scripts/check-app-size.mjs` (non-blank lines, 100-character limit). Add `scripts/run-hook.mjs <name> -- <command…>`, a cross-platform runner every hook calls. Each app page carries the CSP meta `default-src 'self'; connect-src 'none'`. _Req 8_
- [ ] 2. `core/civil.ts`: days-from-epoch, weekday, addDays, addMonthsClamped, diffDays. Properties S1, S2. _Req 1_
- [ ] 3. `core/occurrence.ts` + `core/money.ts`: groupBy with skipped keys, parseAmount. Property S8. _Req 2, 4.4_
- [ ] 4. `core/cadence.ts`: detectSeries (with four-weekly), detectAll, seriesFromRrule, stability, explain strings. Add `core/text.ts` (levenshtein) and `core/week.ts` (weekGrid). Properties S3 (by gaps), S4, S5, S11, S13. _Req 3_
- [ ] 5. `adapters/csv.ts`: parse/serialize, sniff, header detection, mapRows, parseDate with dateOrderHint. Property S7, plus examples for each date format. _Req 4_
- [ ] 6. `adapters/ics.ts`: unfold, parse, expand (WEEKLY BYDAY, MONTHLY BYDAY ordinal, BYMONTHDAY, COUNT, UNTIL, EXDATE, RECURRENCE-ID overrides, all-day flag), writeReminderIcs. Properties S9, S10, S12. _Req 5_
- [ ] 7. UI kit: rv-dropzone, rv-crypt, rv-grave, rv-rising, rv-haunted-week, rv-load-chart and rv-lay-to-rest (with "still alive — keep"), each with a text-table twin where it shows data. Add the default theme with AA contrast and reduced motion, and a kit demo page in `skeleton/demo.html`. _Req 6_
- [ ] 8. Kiro kit: `kiro-kit/steering` and `kiro-kit/spec-template`, and a skeleton README section "Build your own revenant with Kiro". _Req 7_
- [ ] 9. Process `skeleton/CHANGE_REQUESTS.md`: implement each open CR with a test, then mark it done with the commit hash. _contract_
