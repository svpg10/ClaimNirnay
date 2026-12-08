import type { Extracted } from "./types";

const MONTHS = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
const pad = (n: number) => String(n).padStart(2, "0");

/** Today (or `d`) as YYYY-MM-DD in the user's own time zone. toISOString() is UTC: before 05:30 in India it gives yesterday. */
export const localISODate = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Indian letters use day-first dates: 12/09/2026 or 12 Sep 2026 → 2026-09-12. */
export function parseDate(s: string): string | null {
  let m = s.match(/(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})/);
  let d: number, mo: number, y: number;
  if (m) [d, mo, y] = [+m[1], +m[2], +m[3]];
  else {
    m = s.match(/(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3})[a-z]*,?\s+(\d{4})/);
    if (!m || !MONTHS.includes(m[2].toLowerCase())) return null;
    [d, mo, y] = [+m[1], MONTHS.indexOf(m[2].toLowerCase()) + 1, +m[3]];
  }
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return `${y}-${pad(mo)}-${pad(d)}`;
}

const MAX_CHARS = 50_000;
const REASON_WORDS = /not admissible|repudiat|reject|denied|not payable|declined/i;
// "Key: value" header lines (Date:, Policy No:, Claim amount:) are not prose; keep them out of sentence splitting.
const LABEL_LINE = /^[A-Za-z][A-Za-z .\/]{0,30}:\s*\S/;
const LABELLED_REASON = /^\s*(?:reason|remarks?|grounds?)(?:\s+for\s+\w+)?\s*[:\-]\s*(.+)$/im;
// Sentence end, but not after abbreviations common in Indian insurance letters ("Rs. 50,000", "Policy No. 12").
const SENTENCE_END = /\n\s*\n|(?<=[.!?])(?<!\b(?:Rs|No|Dr|Mr|Mrs|Ms|viz|vs)\.)\s+/i;

/** In-browser field extractor. Returns only letter fields; anything not found stays null. */
export function extractFields(input: string): Extracted {
  const text = input.slice(0, MAX_CHARS);
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const find = (re: RegExp) => text.match(re)?.[1]?.trim() ?? null;

  const insurer = lines.find((l) => /(insurance|assurance)\b.*\b(ltd|limited|company|co\.?)\b/i.test(l) && !/sample only/i.test(l)) ?? null;
  const amount = find(/(?:claim(?:ed)?\s*amount|amount\s*claimed)\s*[:\-]?\s*(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d+)?)/i);
  const dateLine = lines.find((l) => /^date\b/i.test(l));
  const prose = text.split(/\r?\n/).filter((l) => !LABEL_LINE.test(l.trim())).join("\n");
  const sentences = prose.split(SENTENCE_END).map((s) => s.replace(/\s+/g, " ").trim());
  const reason = find(LABELLED_REASON) ?? sentences.find((s) => REASON_WORDS.test(s)) ?? null;
  const clause = find(/\b((?:clause|section|exclusion)\s*(?:no\.?\s*)?[\dA-Za-z]+(?:[.()\d\w-]*))/i);

  return {
    insurer,
    policyNumber: find(/policy\s*(?:no|number)\.?\s*[:\-]?\s*([A-Z0-9][A-Z0-9\/\-]{3,})/i),
    claimAmount: amount ? Number(amount.replace(/,/g, "")) : null,
    rejectionDate: dateLine ? parseDate(dateLine) : null,
    rejectionReasonText: reason?.slice(0, 600) ?? null,
    clauseCited: clause?.replace(/\.$/, "") ?? null,
  };
}
