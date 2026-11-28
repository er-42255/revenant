# Third app brief: Wraith Refills

The only input for the kit-proof run, besides `skeleton/kiro-kit/`.

- **Input:** a pharmacy refill history CSV with three columns: date filled, medication name, days' supply.
- **Revenant:** each medication is a series. Its cadence is learned from the fill dates. Its "toll" is the number of days covered per year.
- **Findings:** the predicted run-out date (last fill + days' supply), late refills (a fill after the previous supply ran out, with the gap in days), and early stockpiling (a fill more than 7 days before run-out).
- **Lay to rest / keep:** a reminder `.ics` 5 days before each predicted run-out. "Still alive — keep" is the default for every medication.
- **Rules:** synthetic sample data only, with fictional medication names. Say "not medical advice" on the page. Keep it to 150 non-blank lines of app TypeScript or fewer, using only `skeleton/src/index.ts`.
