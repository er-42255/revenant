---
inclusion: always
---

# Tech steering — hard rules

- **TypeScript (strict)** everywhere. **esbuild** bundles each app into `apps/<app>/dist/app.js`. **vitest + fast-check** for tests. No runtime dependencies.
- One root `package.json` with npm workspaces: `skeleton`, `apps/zombie-subscriptions`, `apps/poltergeist-meetings`. `npm test` runs every suite (the skeleton's and each app's, Wraith Refills included), and `npm run build` builds the kit, the three apps, the kit demo and the landing page into `site/`.
- GitHub Pages: `.github/workflows/pages.yml` builds and uploads `site/`, which contains `/`, `/zombie-subscriptions/`, `/poltergeist-meetings/`, `/wraith-refills/` and `/skeleton-demo/`; the workflow runs the tests and the lint before it deploys.
- `skeleton/src/core/**` is pure: no DOM, no `Date.now()` (the current date is always passed in), no timers, no randomness. Dates inside core are civil dates `YYYY-MM-DD` handled by `skeleton/src/core/civil.ts` (days-from-epoch arithmetic). There is no `Date` object arithmetic in core.
- Adapters (`skeleton/src/adapters/**`) are pure string → data functions.
- UI kit (`skeleton/src/ui/**`): framework-free custom elements, prefixed `rv-`, themed only through CSS custom properties (`--rv-*`).
- Apps import **only** from `skeleton/src/index.ts` (the public API). Deep imports into skeleton internals are a build error, enforced by `scripts/check-boundaries.mjs`.
- Budgets: each app's first load ≤ 90 KB. App TypeScript ≤ 400 **non-blank** lines excluding tests, and no line longer than 100 characters (`scripts/check-app-size.mjs`). Wraith Refills is ≤ 150 non-blank lines.
- Accessibility: WCAG 2.2 AA, keyboard operable, `prefers-reduced-motion` honoured, colour never the only signal.
