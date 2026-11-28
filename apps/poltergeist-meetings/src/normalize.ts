/**
 * Normalize meeting summaries for poltergeist detection.
 * Strip prefixes (fwd:, updated:, [external], etc.) and ticket IDs.
 * Must be idempotent: normalize(normalize(x)) === normalize(x).
 */

export function normalize(summary: string): string {
  if (!summary) return "";

  let text = summary.trim();

  text = text.replace(/\s*\[[^\]]*\]\s*/g, " ");

  const prefixes = "fwd|fw|re|updated|new|urgent|follow\\s*up|action|closed";
  text = text.replace(new RegExp(`^\\s*(${prefixes}):\\s*`, "i"), "");

  text = text.replace(/\s*(#\d+|[A-Z]+-\d+|TICKET[-:]?\d+)\s*/g, " ");

  text = text.toLowerCase();

  text = text.replace(/\s+/g, " ");

  return text.trim();
}
