# Design Document — Zombie Subscriptions

```
rv-dropzone ─(rv-file)─▶ main.ts ─▶ parseCsv ─▶ mapping step (mapRows · parseDate · parseAmount)
                                      │
                                      ▼
                    occurrences (debits only, unit "money")
                                      │  detectAll(occ, normalize)
                                      ▼
                     series ─▶ rules.ts (price-creep · risen-from-trial · duplicate-haunting)
                                      │
                                      ▼
               rv-crypt (graves by annual toll) · rv-rising (next 60 days) · header totals
                                      │  rv-lay-to-rest
                                      ▼
                     checklist + writeReminderIcs(next rising − 3 days)
```

- Plug-ins: `normalize.ts` (≈ 40 lines), `rules.ts` (≈ 80 lines), `theme.css`. `main.ts` does only wiring and the mapping step.
- State is in memory. "Remember this statement" (off by default) stores the mapped occurrences, not the raw file, in `localStorage`.
- Duplicate haunting uses Levenshtein distance ≤ 2 between keys with the same cadence. The distance comes from the skeleton; if it is missing, file a CR.
- Properties: normaliser idempotence; price-creep is never raised when all amounts are equal; risen-from-trial requires first ≤ 1.00 and a later amount ≥ 3× the first.
