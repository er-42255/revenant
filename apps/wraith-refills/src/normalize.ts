export function normalize(label: string): string {
  if (!label || typeof label !== "string") return "";
  return label.trim().toUpperCase().replace(/\s+/g, " ");
}
