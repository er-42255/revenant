/**
 * genSampleCsv: generate a synthetic bank statement for testing
 *
 * Returns a CSV string with 14 months of transactions including:
 * - Monthly subscriptions with price creep (MOONLIT STREAMING)
 * - Monthly subscription risen from trial (BATWING FITNESS)
 * - Stable monthly subscriptions (CRYPTCLOUD STORAGE)
 * - Yearly subscription (GHOUL GAZETTE)
 * - Duplicate-haunting: two near-identical names (HEXBOX MUSIC/MUSIX)
 * - Rent (kept, negative) and groceries (noise, negative)
 *
 * Output is deterministic and includes header with no comment lines.
 */

export function genSampleCsv(months: number = 14, today: Date = new Date()): string {
  if (months < 1 || months > 60) {
    throw new Error("months must be between 1 and 60");
  }

  const lines = ["Date,Description,Amount"];
  // The statement runs up to today, as a real export would: a fixed start date put
  // charges in the future, so every monthly zombie "rose" months from now.
  const startDate = new Date(today.getFullYear(), today.getMonth() - (months - 1), 1);
  const due = (d: Date) => d.getTime() <= today.getTime();

  // Subscription specs: amounts can be fixed or per-month array
  const subs = [
    {
      name: "MOONLIT STREAMING",
      cadence: "monthly" as const,
      day: 15,
      amounts: [
        12.99, 13.49, 13.99, 14.49, 14.99, 15.49, 15.99, 16.49, 16.99, 17.49, 17.99, 17.99, 17.99,
        17.99,
      ],
    },
    {
      name: "CRYPTCLOUD STORAGE",
      cadence: "monthly" as const,
      day: 5,
      amount: 8.99,
    },
    {
      name: "BATWING FITNESS",
      cadence: "monthly" as const,
      day: 1,
      amounts: [
        1.0, 29.99, 29.99, 29.99, 29.99, 29.99, 29.99, 29.99, 29.99, 29.99, 29.99, 29.99, 29.99, 29.99,
      ],
    },
    {
      name: "GHOUL GAZETTE",
      cadence: "yearly" as const,
      month: 0, // month index inside the statement window (mod 12): charged twice in 14 months
      day: 20,
      amount: 49.99,
    },
    {
      name: "HEXBOX MUSIC",
      cadence: "monthly" as const,
      day: 10,
      amount: 9.99,
    },
    {
      name: "HEXBOX MUSIX",
      cadence: "monthly" as const,
      day: 10,
      amount: 9.99,
    },
  ];

  // Noise: regular non-subscription transactions
  const groceryDays = [5, 12, 19, 26];
  const groceryAmounts = [120, 150, 90, 110, 140, 130];

  function fmt(d: Date): string {
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const dy = String(d.getDate()).padStart(2, "0");
    return `${m}/${dy}/${d.getFullYear()}`;
  }

  for (let monthIdx = 0; monthIdx < months; monthIdx++) {
    const md = new Date(startDate);
    md.setMonth(md.getMonth() + monthIdx);

    // Subscriptions
    for (const sub of subs) {
      if (sub.cadence === "monthly") {
        const d = new Date(md.getFullYear(), md.getMonth(), sub.day);
        const amounts = "amounts" in sub ? sub.amounts : [sub.amount];
        const amt = amounts[Math.min(monthIdx, amounts.length - 1)];
        if (due(d)) lines.push(`${fmt(d)},"${sub.name}",${amt.toFixed(2)}`);
      } else if (sub.cadence === "yearly" && monthIdx % 12 === sub.month) {
        const d = new Date(md.getFullYear(), md.getMonth(), sub.day);
        if (due(d)) lines.push(`${fmt(d)},"${sub.name}",${sub.amount.toFixed(2)}`);
      }
    }

    // Rent (kept, negative)
    const rd = new Date(md.getFullYear(), md.getMonth(), 1);
    if (due(rd)) lines.push(`${fmt(rd)},RENT PAYMENT,-1500.00`);

    // Groceries (noise, negative)
    for (let i = 0; i < groceryDays.length; i++) {
      const gdt = new Date(md.getFullYear(), md.getMonth(), groceryDays[i]);
      const amt = groceryAmounts[(monthIdx * groceryDays.length + i) % groceryAmounts.length];
      if (due(gdt)) lines.push(`${fmt(gdt)},"GROCERY MARKET CHAIN",-${amt}.00`);
    }
  }

  return lines.join("\n");
}
