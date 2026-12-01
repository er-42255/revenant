# Third App Run Log — Wraith Refills

The kit-proof run: one headless Kiro session given only `skeleton/kiro-kit/` (steering and spec templates) and `docs/third-app-brief.md` (five lines). Times are commit times from `git log` (UTC).

| Time (UTC) | Commit | Step |
|---|---|---|
| 2026-11-28 22:20 | `2dac2c5` | start run log |
| 22:21 | `1a4a413` | spec filled from the kit template |
| 22:21 | `cd0b141` | steering filled from the kit template |
| 22:21 | `356db8e` | app scaffold |
| 22:21 | `bd89682` | normalize and rules |
| 22:21 | `9ca3f70` | main |
| 22:22 | `39d0278` | tests for normalize and rules |
| 22:22 | `7a2c78a` | theme |
| 22:22 | `bbba09e` | README |

The session then ended with a Kiro server error ("server shut down unexpectedly") while it was running the boundary and size checks, so it never wrote an end time here. An earlier version of this file gave "approximately 165 minutes"; that figure measured from the first commit to a later fix session, not the build, and is withdrawn (corrected by hand on 2026-12-01 from the git history).

Later fixes, in other sessions: `39a2216` (2026-12-01 00:07, the sample renders), `4c5ec0b` (00:11, lines under 100 characters), `796f263` (03:06, sample relative to today, days left, status chips, contrast, CSP).

**Non-blank TypeScript lines (apps/wraith-refills/src/):** 147, inside the 150-line budget.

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
