/**
 * CSV parsing and serialization (RFC 4180)
 * Supports delimiter sniffing, header detection, date parsing with format hints
 */

export interface CsvRow {
  [key: string]: string;
}

/**
 * Parse CSV text into array of objects
 * Handles quotes, delimiters, newlines, and optional headers
 */
export function parseCsv(
  text: string,
  options?: { delimiter?: string; headers?: string[] }
): CsvRow[] {
  const delimiter = options?.delimiter || ",";
  const rows = parseCsvRaw(text, delimiter);

  if (rows.length === 0) return [];

  const headers = options?.headers || rows[0];
  const dataRows = options?.headers ? rows : rows.slice(1);

  return dataRows.map((row) => {
    const obj: CsvRow = {};
    for (let i = 0; i < headers.length; i++) {
      obj[headers[i]] = row[i] || "";
    }
    return obj;
  });
}

/**
 * Parse CSV text, handling quotes properly
 */
function parseCsvRaw(text: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = "";
  let inQuotes = false;
  let i = 0;

  while (i < text.length) {
    const char = text[i];

    if (char === '"') {
      if (inQuotes && text[i + 1] === '"') {
        // Escaped quote
        currentField += '"';
        i += 2;
        continue;
      } else {
        // Toggle quote state
        inQuotes = !inQuotes;
        i++;
        continue;
      }
    }

    if (char === delimiter && !inQuotes) {
      currentRow.push(currentField);
      currentField = "";
      i++;
      continue;
    }

    if ((char === "\n" || char === "\r") && !inQuotes) {
      if (currentField || currentRow.length > 0) {
        currentRow.push(currentField);
        if (currentRow.some((f) => f)) {
          rows.push(currentRow);
        }
        currentRow = [];
        currentField = "";
      }
      if (char === "\r" && text[i + 1] === "\n") {
        i += 2;
      } else {
        i++;
      }
      continue;
    }

    currentField += char;
    i++;
  }

  // Final field
  if (currentField || currentRow.length > 0) {
    currentRow.push(currentField);
    if (currentRow.some((f) => f)) {
      rows.push(currentRow);
    }
  }

  return rows;
}

/**
 * Serialize array of objects to CSV
 */
export function serializeCsv(rows: CsvRow[], delimiter = ","): string {
  if (rows.length === 0) return "";

  const headers = Object.keys(rows[0]);
  const lines: string[] = [];

  // Header line
  lines.push(headers.map((h) => escapeField(h, delimiter)).join(delimiter));

  // Data lines
  for (const row of rows) {
    const values = headers.map((h) => escapeField(row[h] || "", delimiter));
    lines.push(values.join(delimiter));
  }

  return lines.join("\n");
}

/**
 * Escape field for CSV (quote if needed)
 */
function escapeField(field: string, delimiter: string): string {
  if (
    field.includes(delimiter) ||
    field.includes('"') ||
    field.includes("\n") ||
    field.includes("\r")
  ) {
    return `"${field.replace(/"/g, '""')}"`;
  }
  return field;
}

/**
 * Sniff delimiter from CSV text
 */
export function sniffDelimiter(text: string): string {
  const candidates = [",", ";", "\t", "|"];
  const firstLine = text.split(/\r?\n/)[0] || "";

  let bestDelimiter = ",";
  let bestCount = 0;

  for (const delim of candidates) {
    const count = firstLine.split(delim).length;
    if (count > bestCount) {
      bestCount = count;
      bestDelimiter = delim;
    }
  }

  return bestDelimiter;
}

/**
 * Map rows using a mapping function
 */
export function mapRows(
  rows: CsvRow[],
  mapper: (row: CsvRow) => CsvRow
): CsvRow[] {
  return rows.map(mapper);
}

/**
 * Parse a date string with optional format hint
 * Supports YYYY-MM-DD, MM/DD/YYYY, DD/MM/YYYY, DD.MM.YYYY
 */
export function parseDate(dateStr: string, hint?: string): string | null {
  if (!dateStr) return null;

  dateStr = dateStr.trim();

  // ISO format YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [year, month, day] = dateStr.split("-").map(Number);
    if (isValidDate(year, month, day)) {
      return dateStr;
    }
    return null;
  }

  // Handle various separators
  let parts: string[] = [];

  if (dateStr.includes("-")) {
    parts = dateStr.split("-");
  } else if (dateStr.includes("/")) {
    parts = dateStr.split("/");
  } else if (dateStr.includes(".")) {
    parts = dateStr.split(".");
  }

  if (parts.length !== 3) return null;

  const nums = parts.map(Number).filter((n) => !isNaN(n));
  if (nums.length !== 3) return null;

  // Try to determine format
  if (parts[0].length === 4) {
    // YYYY-MM-DD or YYYY-DD-MM
    const year = nums[0];
    const a = nums[1];
    const b = nums[2];

    if (a >= 1 && a <= 12 && isValidDate(year, a, b)) {
      return formatDate(year, a, b);
    } else if (b >= 1 && b <= 12 && isValidDate(year, b, a)) {
      return formatDate(year, b, a);
    }
  } else if (parts[2].length === 4) {
    // MM/DD/YYYY or DD/MM/YYYY
    const year = nums[2];
    const a = nums[0];
    const b = nums[1];

    // If hint says "mdy", use MM/DD/YYYY
    if (hint === "mdy") {
      if (a >= 1 && a <= 12 && isValidDate(year, a, b)) {
        return formatDate(year, a, b);
      }
    } else if (hint === "dmy") {
      if (b >= 1 && b <= 12 && isValidDate(year, b, a)) {
        return formatDate(year, b, a);
      }
    } else {
      // Try to infer: if first > 12, must be day
      if (a > 12 && b >= 1 && b <= 12 && isValidDate(year, b, a)) {
        return formatDate(year, b, a);
      } else if (b > 12 && a >= 1 && a <= 12 && isValidDate(year, a, b)) {
        return formatDate(year, a, b);
      } else if (a >= 1 && a <= 12 && isValidDate(year, a, b)) {
        // Ambiguous, default to MDY
        return formatDate(year, a, b);
      }
    }
  }

  return null;
}

/**
 * Check if a date is valid
 */
function isValidDate(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12) return false;
  if (day < 1) return false;

  const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  const max = month === 2 && isLeap ? 29 : daysInMonth[month - 1];

  return day <= max;
}

/**
 * Format date components to ISO string
 */
function formatDate(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/**
 * Detect date order from a sample of dates
 */
export function dateOrderHint(dates: string[]): "mdy" | "dmy" | "unknown" {
  for (const date of dates) {
    const parts = date.split(/[-/.]/).map(Number);
    if (parts.length === 3) {
      const a = parts[0];
      const b = parts[1];
      if (a > 12) return "dmy";
      if (b > 12) return "mdy";
    }
  }
  return "unknown";
}
