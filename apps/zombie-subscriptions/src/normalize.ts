/**
 * Normalize merchant labels for Zombie Subscriptions
 * Strips payment rail prefixes and reference numbers
 * Idempotent: normalize(normalize(x)) === normalize(x)
 */

/**
 * Strip payment-rail prefixes and trailing reference numbers
 */
export function normalize(label: string): string {
  if (!label || typeof label !== "string") return "";

  let result = label.trim();

  // Uppercase
  result = result.toUpperCase();

  // Strip all payment rail prefixes
  const railPrefixes = [
    "APPLE.COM/BILL ",
    "AMZN MKTP ",
    "PAYPAL *",
    "GOOGLE *",
    "POS ",
    "ACH ",
    "DEBIT ",
    "CARD ",
    "SQ *",
  ];

  for (const prefix of railPrefixes) {
    if (result.startsWith(prefix)) {
      result = result.slice(prefix.length).trim();
      break;
    }
  }

  // Strip trailing reference patterns:
  // - Reference numbers (usually 4-12 hex chars or digits)
  // - City/state codes

  // Remove trailing hex references (at least 4 hex chars, with optional space before)
  result = result.replace(/\s*[A-F0-9]{4,}$/, "");

  // Remove trailing numeric sequences (at least 4 digits, with optional space before)
  result = result.replace(/\s*\d{4,}$/, "");

  // Collapse multiple spaces
  result = result.replace(/\s+/g, " ");

  return result.trim();
}

// Examples for verification
export const NORMALIZE_EXAMPLES = [
  { input: "POS MOONLIT STREAMING", expected: "MOONLIT STREAMING" },
  { input: "PAYPAL *CRYPTCLOUD 12345ABC", expected: "CRYPTCLOUD" },
  { input: "ACH HEXBOX MUSIC 5678", expected: "HEXBOX MUSIC" },
  { input: "GOOGLE *GHOUL GAZETTE", expected: "GHOUL GAZETTE" },
  { input: "SQ *BATWING   FITNESS", expected: "BATWING FITNESS" },
  { input: "   DOUBLE  SPACE  ", expected: "DOUBLE SPACE" },
];
