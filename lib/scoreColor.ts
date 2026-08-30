export function scoreTone(scored: number | null, max: number): "good" | "warn" | "bad" | "muted" {
  if (scored === null) return "muted";
  const ratio = max === 0 ? 0 : scored / max;
  if (ratio >= 0.7) return "good";
  if (ratio > 0) return "warn";
  return "bad";
}

export const toneClasses: Record<string, { bg: string; text: string }> = {
  good: { bg: "bg-good-bg", text: "text-good" },
  warn: { bg: "bg-warn-bg", text: "text-warn" },
  bad: { bg: "bg-bad-bg", text: "text-bad" },
  muted: { bg: "bg-paper", text: "text-muted" },
};
