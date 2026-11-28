# Implementation Plan — [App Name]

Each task ends with npm test passing and a commit `[app-name]: <title>`.

- [ ] 1. App scaffold: `apps/[app-name]/`, package.json, tsconfig.json, index.html with CSP
- [ ] 2. Normalize: `src/normalize.ts` with parser and Occurrence extraction
- [ ] 3. Rules: `src/rules.ts` with domain logic and Finding[] generation
- [ ] 4. Main: `src/main.ts` wiring normalize + rules + UI kit
- [ ] 5. UI: Bind dropzone, grave cards, lay-to-rest actions
- [ ] 6. README: Usage, examples, screenshots

All app code ≤ 400 non-blank lines (excluding tests). No line > 100 chars.
