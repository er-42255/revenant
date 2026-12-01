---
inclusion: always
---

# REVENANT — product steering

## One line
A skeleton for apps that find **what keeps coming back**: recurring charges, recurring meetings, any periodic drain hidden in a file you already have.

## Category: Skeleton Crew
- **The skeleton** (`/skeleton`): a local-first core that turns rows from a file into *occurrences*, groups them, detects their cadence (weekly → yearly, calendar-aware), predicts the next "rising", and annualises the toll. It ships with CSV and iCalendar adapters, a small web-component UI kit, and a **Kiro kit** (steering + spec template) so the next app can be specified and built with Kiro in an afternoon.
- **App 1 — Zombie Subscriptions** (`/apps/zombie-subscriptions`): drop in a bank-statement CSV and see every subscription as a zombie. It shows how often each one rises, what it costs per year, which ones got hungrier (price creep) and which rose from a free trial. "Lay to rest" gives a cancellation checklist and a calendar reminder set before the next charge.
- **App 2 — Poltergeist Meetings** (`/apps/poltergeist-meetings`): drop in an `.ics` export and see every recurring meeting as a poltergeist. It shows hours per year, series with no end date that are older than six months ("orphaned"), and the weekly load. "Lay to rest" drafts a polite message proposing to end the series, make it biweekly or make it optional.

Money and time, CSV and ICS, a bank and a calendar: two different apps from one skeleton, with **two different main views**. Zombie Subscriptions is a graveyard of cards. Poltergeist Meetings is a haunted week grid, seven days by twenty-four hours, where recurring meetings rattle in their time slots.

**The kit is tested, not just promised.** A third micro-app, **Wraith Refills** (medication refill timing from a pharmacy history CSV), is specified and built by Kiro from `skeleton/kiro-kit` and a five-line brief. It is capped at 150 non-blank lines. `docs/third-app-run.md` records the run from git history, including that the first session left 312 lines and that later Kiro sessions and hand fixes brought it under the cap. (Updated by hand on 2026-12-01; the original line promised one session from the kit alone.)

## Why it matters (sourced)
C+R Research surveyed 1,000 US consumers (22 April – 2 May 2022). They first estimated their monthly subscription spending at $86 on average. When they itemised it, the figure was $219. In the same survey, 42% said they had stopped using a subscription but forgot they were still paying for it. (https://www.crresearch.com/blog/subscription-service-statistics-and-costs/). These are the only statistics the apps and README may quote about subscriptions.

## Who it is for
- People who suspect their bank statement or calendar is haunted, but will not audit 300 rows by hand.
- Developers who want a tested periodicity core and a Kiro-ready template for their own "what keeps coming back" app (medication refills, utility bills, chores, invoices).

## Pillars
1. **Files never leave the device.** No upload, no server, no analytics. Parsing happens in the tab, and closing the tab forgets everything unless the user saves.
2. **The skeleton carries the weight.** Each app is thin: a normaliser, a few rules and a skin. App code (excluding tests and CSS) stays under **400 lines of TypeScript** per app. That number is the proof of the skeleton.
3. **Explain every detection.** Each grave card shows the dates that formed the series, the cadence rule that matched, and a confidence score. No black boxes.
4. **Calendar-correct.** Monthly means calendar months (the 31st rises on 28/29 February). Daylight-saving shifts never break weekly detection.
5. **Act, don't just alarm.** Every revenant has a "lay to rest" action that produces something usable: a checklist, a reminder `.ics` or a message draft. It also has a **"still alive — keep"** action for things that are meant to recur, such as rent or a weekly team meeting you value. Kept items leave the toll but stay visible.
6. **Nothing phones home.** Every page ships a CSP with `connect-src 'none'`, so the browser itself blocks network access. The demo shows an empty network panel.

## Non-goals
- No bank or calendar API connections, no OAuth.
- No merchant-specific cancellation instructions, which would be invented facts. Only generic steps.
- Sample files are synthetic, with fictional merchants and meetings, and are labelled as such.
