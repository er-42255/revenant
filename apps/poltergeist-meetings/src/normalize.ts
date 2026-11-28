/**
 * Normalize meeting summaries for poltergeist detection.
 * Strip prefixes (fwd:, updated:, [external], etc.) and ticket IDs.
 * Must be idempotent: normalize(normalize(x)) === normalize(x).
 */

export function normalize(summary: string): string {
  if (!summary) return "";

  let text = summary.trim();

  // Strip all bracketed markers (anywhere): [external], [internal], [optional], etc.
  // Do this first so prefixes can be matched
  text = text.replace(/\s*\[[^\]]*\]\s*/g, " ");

  // Strip common prefixes (case-insensitive)
  text = text.replace(/^\s*(fwd|fw|re|updated|new|urgent|follow\s*up|action item|action|closed):\s*/i, "");

  // Strip ticket IDs: PROJ-1234, TICKET-999, #123, etc.
  text = text.replace(/\s*(#\d+|[A-Z]+-\d+|TICKET[-:]?\d+)\s*/g, " ");

  // Lowercase for consistency
  text = text.toLowerCase();

  // Collapse multiple spaces into one
  text = text.replace(/\s+/g, " ");

  return text.trim();
}
