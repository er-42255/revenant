# Tech steering — hard rules

- **TypeScript (strict)** everywhere
- **Fast-check properties** for normalize, rules, and UI behavior
- **esbuild** bundles to `dist/app.js` (< 90 KB)
- **npm test** runs all three suites (skeleton + apps)
- **Apps are pure**: no network, no server uploads
- **CSP**: `default-src 'self'; connect-src 'none'`
- **Accessibility**: WCAG 2.2 AA, keyboard navigable
- **Code budget**: app ≤ 400 non-blank lines (excluding tests)
- **Line length**: ≤ 100 characters
