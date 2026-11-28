/**
 * Normalize medication labels for Wraith Refills
 * Idempotent: normalize(normalize(x)) === normalize(x)
 */

export function normalize(label: string): string {
  if (!label || typeof label !== "string") return "";
  return label.trim().toUpperCase();
}
