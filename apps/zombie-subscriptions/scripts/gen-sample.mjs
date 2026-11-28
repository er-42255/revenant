#!/usr/bin/env node
/**
 * Generate a synthetic bank statement sample for Zombie Subscriptions
 * 14 months of data with fictional merchants
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const samplesDir = path.join(__dirname, "..", "samples");

// Ensure samples directory exists
if (!fs.existsSync(samplesDir)) {
  fs.mkdirSync(samplesDir, { recursive: true });
}

// Generate 14 months of data starting from Jan 2026
const startDate = new Date(2026, 0, 1);
const rows = [];

// Header
rows.push("Date,Description,Amount");

// Track recurring subscriptions with their dates
const subscriptions = [
  { name: "MOONLIT STREAMING", cadence: "monthly", day: 15, startAmount: 12.99, increment: 0.5 },
  { name: "CRYPTCLOUD STORAGE", cadence: "monthly", day: 5, amount: 8.99 },
  { name: "BATWING FITNESS", cadence: "monthly", day: 1, startAmount: 1.0, riseMonth: 1 },
  { name: "GHOUL GAZETTE", cadence: "yearly", day: 20, startMonth: 1, amount: 49.99 },
  { name: "HEXBOX MUSIC", cadence: "monthly", day: 10, amount: 9.99 },
  { name: "HEXBOX MUSIX", cadence: "monthly", day: 10, amount: 9.99 }, // Duplicate spelling
];

// Noise: regular groceries and rent
const noiseItems = [
  { name: "GROCERY MARKET", amounts: [120, 150, 90, 110, 140, 130] },
  { name: "RENT PAYMENT", amount: 1500 },
];

// Generate transactions for 14 months
for (let month = 0; month < 14; month++) {
  const date = new Date(startDate);
  date.setMonth(date.getMonth() + month);

  // Subscriptions
  for (const sub of subscriptions) {
    if (sub.cadence === "monthly") {
      const txDate = new Date(date);
      txDate.setDate(sub.day);
      if (txDate <= new Date()) {
        let amount = sub.amount || sub.startAmount;
        if (sub.name === "MOONLIT STREAMING") {
          amount += month * sub.increment;
        } else if (sub.name === "BATWING FITNESS" && month >= sub.riseMonth) {
          amount = 29.99;
        }
        rows.push(
          `${formatDate(txDate)},"${sub.name}",${amount.toFixed(2)}`
        );
      }
    } else if (sub.cadence === "yearly") {
      if (date.getMonth() === sub.startMonth) {
        const txDate = new Date(date);
        txDate.setDate(sub.day);
        if (txDate <= new Date()) {
          rows.push(
            `${formatDate(txDate)},"${sub.name}",${sub.amount.toFixed(2)}`
          );
        }
      }
    }
  }

  // Noise: rent on day 1
  if (date <= new Date()) {
    const rentDate = new Date(date);
    rentDate.setDate(1);
    rows.push(`${formatDate(rentDate)},RENT PAYMENT,-${noiseItems[1].amount}.00`);
  }

  // Noise: groceries on random days
  if (date <= new Date()) {
    const groceryDates = [5, 12, 19, 26];
    for (const day of groceryDates) {
      const gDate = new Date(date);
      gDate.setDate(day);
      if (gDate <= new Date()) {
        const amount = noiseItems[0].amounts[Math.floor(Math.random() * noiseItems[0].amounts.length)];
        rows.push(
          `${formatDate(gDate)},"GROCERY MARKET CHAIN",-${amount}.00`
        );
      }
    }
  }
}

// Shuffle rows (keep header first)
const header = rows.shift();
for (let i = rows.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  [rows[i], rows[j]] = [rows[j], rows[i]];
}
rows.unshift(header);

// Write to file
const csv = rows.join("\n");
const outputPath = path.join(samplesDir, "sample-bank.csv");
fs.writeFileSync(outputPath, csv, "utf8");

// Add a label comment at top
const labeledCsv = "# SYNTHETIC SAMPLE — FICTIONAL MERCHANTS\n" + csv;
fs.writeFileSync(outputPath, labeledCsv, "utf8");

console.log(`✓ Generated ${outputPath} (${rows.length - 1} transactions)`);

function formatDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${m}/${d}/${y}`;
}
