import { describe, it, expect } from "vitest";
import { parseCsv, parseDate, detectAll, groupBy, type Series } from "@revenant/skeleton";
import { normalize } from "../src/normalize";

describe("sample detection", () => {
  it("should detect 8+ series from the sample", () => {
    // Generate sample as main.ts does it
    const lines = ["Date,Description,Amount"];
    const today = new Date(2026, 10, 29);
    const yesterday = new Date(today); yesterday.setDate(yesterday.getDate() - 1);
    const startDate = new Date(yesterday); startDate.setMonth(startDate.getMonth() - 13);

    const subs = [
      { n: "MOONLIT STREAMING", c: "m", d: 15, a: [12.99, 13.49, 13.99, 14.49, 14.99, 15.49, 15.99,
        16.49, 16.99, 17.49, 17.99, 17.99, 17.99, 17.99] },
      { n: "CRYPTCLOUD STORAGE", c: "m", d: 5, a: 8.99 },
      { n: "BATWING FITNESS", c: "m", d: 1, a: [1.00, 29.99, 29.99, 29.99, 29.99, 29.99, 29.99, 29.99,
        29.99, 29.99, 29.99, 29.99, 29.99, 29.99] },
      { n: "GHOUL GAZETTE", c: "y", d: 20, a: 49.99 },
      { n: "HEXBOX MUSIC", c: "m", d: 10, a: 9.99 },
      { n: "HEXBOX MUSIX", c: "m", d: 10, a: 9.99 },
      { n: "PHANTOM BACKUPS", c: "4w", a: 19.99 },
      { n: "PHANTOM ANALYTICS", c: "m", d: 8, a: 24.99 },
    ];

    function fmt(d: Date): string {
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const dy = String(d.getDate()).padStart(2, "0");
      return `${m}/${dy}/${d.getFullYear()}`;
    }

    for (let m = 0; m < 14; m++) {
      const md = new Date(startDate); md.setMonth(md.getMonth() + m);
      for (const s of subs) {
        if (s.c === "m") {
          const d = new Date(md.getFullYear(), md.getMonth(), (s as any).d);
          const amt = Array.isArray((s as any).a) ? (s as any).a[m] : (s as any).a;
          lines.push(`${fmt(d)},"${s.n}",${amt.toFixed(2)}`);
        } else if (s.c === "4w") {
          const baseDate = new Date(2026, 8, 15);
          const daysSinceBase = Math.floor((md.getTime() - baseDate.getTime()) / 86400000);
          const occurrenceInMonth = Math.floor(daysSinceBase / 28) % 1;
          if (occurrenceInMonth < 1) {
            const d = new Date(baseDate); d.setDate(d.getDate() + Math.floor(daysSinceBase / 28) * 28);
            if (d.getMonth() === md.getMonth() && d.getFullYear() === md.getFullYear()) {
              lines.push(`${fmt(d)},"${s.n}",${(s as any).a.toFixed(2)}`);
            }
          }
        } else if (s.c === "y" && md.getMonth() === 0) {
          const d = new Date(md.getFullYear(), 0, (s as any).d);
          lines.push(`${fmt(d)},"${s.n}",${(s as any).a.toFixed(2)}`);
        }
      }
      const rentDate = new Date(md.getFullYear(), md.getMonth(), 1);
      lines.push(`${fmt(rentDate)},RENT PAYMENT,-1500.00`);
      const gd = [5, 12, 19, 26], ga = [120, 150, 90, 110, 140, 130];
      for (let i = 0; i < 4; i++) {
        const gdt = new Date(md.getFullYear(), md.getMonth(), gd[i]);
        const amt = ga[(m * 4 + i) % 6];
        lines.push(`${fmt(gdt)},"GROCERY MARKET CHAIN",-${amt}.00`);
      }
    }

    const csv = lines.join("\n");
    const rows = parseCsv(csv);

    // Parse as the app does
    const occurrences = [];
    for (const row of rows) {
      const dateStr = row.Date?.trim();
      const desc = row.Description?.trim();
      const amtStr = row.Amount?.trim();
      if (!dateStr || !desc || !amtStr) continue;
      const date = parseDate(dateStr);
      if (!date) continue;
      const key = normalize(desc);
      if (!key) continue;
      const rawAmt = parseFloat(amtStr);
      // Sample uses: positive for subscriptions, negative for rent/groceries
      const isDebit = rawAmt !== 0; // Both positive and negative are debits
      if (!isDebit) continue;
      occurrences.push({
        label: desc,
        key,
        date,
        amount: Math.abs(rawAmt),
        unit: "money",
        source: desc,
      });
    }

    const groups = groupBy(occurrences);
    const { series } = detectAll(groups, normalize);

    // Should detect at least 8 subscriptions
    // Expected: MOONLIT, CRYPTCLOUD, BATWING, HEXBOX (×2), PHANTOM BACKUPS, PHANTOM ANALYTICS, RENT (+GROCERY)
    const detectedKeys = series.map((s) => s.key);
    console.log("Detected series:", detectedKeys);

    expect(series.length).toBeGreaterThanOrEqual(8);

    // Verify specific ones are present
    expect(detectedKeys).toContain("MOONLIT STREAMING");
    expect(detectedKeys).toContain("BATWING FITNESS");
    expect(detectedKeys).toContain("RENT PAYMENT");
  });
});
