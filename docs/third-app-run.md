# Third App Run Log — Wraith Refills

**Start time:** 2026-11-28 22:20:38 UTC
**End time:** 2026-12-01 00:05:50 UTC
**Elapsed:** approximately 165 minutes (2 h 45 m) across the build session
**Non-blank TypeScript lines (apps/wraith-refills/src/):** 148

## Post-launch fixes (2026-12-01)

The following issues were corrected as part of the broader demo fix pass:

- **Sample dates were absolute (March 2026)** — `makeSample()` now generates dates
  relative to today, so next-refill dates always fall in the future.
- **Annual toll showed "403 d/yr"** — the grave card now shows "days left" until
  run-out instead of an annualised toll, which is more meaningful for medication tracking.
- **Status chips rendered as floating pills between cards** — chips are now wrapped
  in a `.grave-item` div together with their `rv-grave`, matching the zombie pattern.
- **Drop-zone label was near-invisible on light theme** — `--rv-fg` and `--rv-muted`
  colours updated to dark-on-light values with sufficient contrast.
- **Inline `style=` blocked by CSP** — the `<p style="font-size:0.8em">` in the
  drop-zone view was replaced by a `.disclaimer` CSS class; the CSP now also includes
  `style-src 'self' 'unsafe-inline'` to allow shadow-DOM inline styles.
- **Non-blank line count:** 147 (within the ≤150 budget; `src/` only: 126 + 4 + 17 = 147).
