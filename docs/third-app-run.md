# Third App Run Log — Wraith Refills

The kit-proof run: one headless Kiro CLI session given `skeleton/kiro-kit/` (steering and spec templates) and `docs/third-app-brief.md` (five lines). Times are commit times from `git log` (UTC). This file was rewritten by hand from the git history on 2026-12-01.

## What the session could see

It was not a clean room. The always-on steering (`product.md`, `tech.md`) and the root README already named a medication-refill app and its 150-line budget, and the two finished apps were in the same repository. The steering file the run wrote for the app (`wraith.md`) had no front matter, so it loaded in every later session until it was given a `fileMatch` on 1 December. What the run tested is whether the kit and the public API were enough to build a third app without touching the skeleton. They were: the run changed nothing under `skeleton/`.

## The session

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

The session then ended with a Kiro server error ("server shut down unexpectedly") while it was running the boundary and size checks. At that point the app was **312 non-blank lines** (main 261, rules 43, normalize 8), over its 150-line budget, and its sample did not render in a browser. An earlier version of this file gave "approximately 165 minutes" and "147 lines"; both described later states and are withdrawn.

## Later sessions and fixes

| Time (UTC) | Commit | By | Change | Lines after |
|---|---|---|---|---|
| 2026-12-01 00:07 | `39a2216` | Kiro | sample renders; app cut to the budget | 148 |
| 00:11 | `4c5ec0b` | Kiro | lines under 100 characters | 160 |
| 03:06 | `796f263` | Kiro | sample relative to today, days left, status chips, contrast, CSP | 147 |
| 04:56 | `b525f75` | by hand | days-left value, `getElementById`, three-medication sample | 149 |
| 12-01 | `3ee84bd` | by hand | fictional medicine names, six-fill sample with one late and one early refill, findings inside the card, "Refill reminder" wording, kit theming | 146 |
| 12-01 | this commit | by hand | late/early refills counted with the skeleton's `diffDays` instead of raw `Date` arithmetic | 144 |

Line counts are non-blank TypeScript lines in `apps/wraith-refills/src/`, as `npm run lint` counts them.
