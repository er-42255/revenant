#!/usr/bin/env node
/**
 * Generate a synthetic bank statement sample for Zombie Subscriptions
 * 14 months of data with fictional merchants
 *
 * Writes:
 *   samples/sample-bank.csv   — raw CSV for download / reference
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appRoot   = path.join(__dirname, "..");
const samplesDir = path.join(appRoot, "samples");

// Ensure directories exist
if (!fs.existsSync(samplesDir)) fs.mkdirSync(samplesDir, { recursive: true });

// Deterministic date helper
function formatDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${m}/${d}/${y}`;
}

// Generate 14 months starting 2026-01-01
const startDate = new Date(2026, 0, 1);
const rows = [];

// Header
rows.push("Date,Description,Amount");

const subscriptions = [
  // Monthly with price creep: 12.99 → 17.99 over 14 months
  { name: "MOONLIT STREAMING",   cadence: "monthly",  day: 15, amounts: [
      12.99, 13.49, 13.99, 14.49, 14.99, 15.49, 15.99, 16.49, 16.99, 17.49, 17.99, 17.99, 17.99, 17.99,
    ] },
  // Monthly stable
  { name: "CRYPTCLOUD STORAGE",  cadence: "monthly",  day: 5,  amount: 8.99 },
  // Monthly rising from trial
  { name: "BATWING FITNESS",     cadence: "monthly",  day: 1,  amounts: [
      1.00, 29.99, 29.99, 29.99, 29.99, 29.99, 29.99, 29.99, 29.99, 29.99, 29.99, 29.99, 29.99, 29.99,
    ] },
  // Yearly
  { name: "GHOUL GAZETTE",       cadence: "yearly",   month: 1, day: 20, amount: 49.99 },
  // Monthly — two near-identical spellings (duplicate-haunting)
  { name: "HEXBOX MUSIC",        cadence: "monthly",  day: 10, amount: 9.99 },
  { name: "HEXBOX MUSIX",        cadence: "monthly",  day: 10, amount: 9.99 },
];

// Noise
const groceryDays = [5, 12, 19, 26];
const groceryAmounts = [120, 150, 90, 110, 140, 130];

for (let month = 0; month < 14; month++) {
  const monthDate = new Date(startDate);
  monthDate.setMonth(monthDate.getMonth() + month);

  for (const sub of subscriptions) {
    if (sub.cadence === "monthly") {
      const txDate = new Date(monthDate.getFullYear(), monthDate.getMonth(), sub.day);
      const amount = sub.amounts ? sub.amounts[month] : sub.amount;
      rows.push(`${formatDate(txDate)},"${sub.name}",${amount.toFixed(2)}`);
    } else if (sub.cadence === "yearly" && monthDate.getMonth() === sub.month) {
      const txDate = new Date(monthDate.getFullYear(), monthDate.getMonth(), sub.day);
      rows.push(`${formatDate(txDate)},"${sub.name}",${sub.amount.toFixed(2)}`);
    }
  }

  // Rent (keep — debit is negative)
  const rentDate = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
  rows.push(`${formatDate(rentDate)},RENT PAYMENT,-1500.00`);

  // Groceries
  for (let i = 0; i < groceryDays.length; i++) {
    const gDate = new Date(monthDate.getFullYear(), monthDate.getMonth(), groceryDays[i]);
    const amount = groceryAmounts[(month * groceryDays.length + i) % groceryAmounts.length];
    rows.push(`${formatDate(gDate)},"GROCERY MARKET CHAIN",-${amount}.00`);
  }
}

const csv = rows.join("\n");
const labeledCsv = "# SYNTHETIC SAMPLE — FICTIONAL MERCHANTS\n" + csv;

// Write CSV
const csvPath = path.join(samplesDir, "sample-bank.csv");
fs.writeFileSync(csvPath, labeledCsv, "utf8");
console.log(`✓ Generated ${csvPath} (${rows.length - 1} transactions)`);
