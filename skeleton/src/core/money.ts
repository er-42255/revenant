/**
 * Money parsing utilities
 * Handles various number formats:
 * - Signs: +, -, parentheses
 * - Separators: comma, period (as thousands or decimal)
 * - Currency symbols: $, €, £, ¥, ₹, etc.
 */

/**
 * Parse amount from a string
 * Returns the numeric value within 1e-9 precision
 */
export function parseAmount(text: string): number {
  if (!text || typeof text !== "string") return 0;

  // Remove whitespace
  let s = text.trim();

  // Check for negative (parentheses or minus sign)
  let isNegative = false;
  if (s.startsWith("(") && s.endsWith(")")) {
    isNegative = true;
    s = s.slice(1, -1);
  } else if (s.startsWith("-")) {
    isNegative = true;
    s = s.slice(1);
  } else if (s.startsWith("+")) {
    s = s.slice(1);
  }

  // Remove currency symbols and whitespace
  s = s.replace(/[\s$€£¥₹₽₩₪₦₱₨₡₵₴₸₹₺₼₾฿₿₱฿¢¤]/g, "");

  // Extract all digits, commas, and periods
  const matches = s.match(/[\d.,]/g);
  if (!matches) return isNegative ? -0 : 0;

  const numStr = matches.join("");

  // Determine decimal separator:
  // If there's exactly one separator, it's the decimal point
  // If there are multiple, the last one is decimal, earlier ones are thousands
  const lastCommaIdx = numStr.lastIndexOf(",");
  const lastPeriodIdx = numStr.lastIndexOf(".");
  const lastSepIdx = Math.max(lastCommaIdx, lastPeriodIdx);

  let cleanNum = numStr;

  if (lastSepIdx > -1) {
    // Check if it looks like a decimal separator
    const afterSep = numStr.length - lastSepIdx - 1;
    const beforeSep = lastSepIdx;

    // If exactly 2 or 3 digits after and comma/period is last, likely decimal
    // Otherwise, it's a thousands separator
    if (afterSep === 2 || afterSep === 3) {
      // Could be decimal
      const decimalChar = numStr[lastSepIdx];
      // Remove all thousands separators (the other character)
      const otherSep = decimalChar === "," ? "." : ",";
      cleanNum = numStr.replace(new RegExp("\\" + otherSep, "g"), "");
      // Replace decimal separator with period
      cleanNum = cleanNum.replace(decimalChar, ".");
    } else {
      // No decimal part, remove all separators
      cleanNum = numStr.replace(/[,.]/g, "");
    }
  }

  const value = parseFloat(cleanNum);
  return isNegative ? -value : value;
}
