import categories from "../../data/reason_categories.json";
import type { ReasonCategory } from "./types";

export const CATEGORIES = categories as ReasonCategory[];
const OTHER = CATEGORIES.find((c) => c.id === "other")!;

// Keyword count per category; most hits wins. "other" when nothing matches: an honest "unclear" beats a guess.
export function classify(reason: string | null | undefined): ReasonCategory {
  const text = (reason ?? "").toLowerCase();
  let best = OTHER;
  let bestHits = 0;
  for (const c of CATEGORIES) {
    const hits = c.keywords.filter((k) => text.includes(k.toLowerCase())).length;
    if (hits > bestHits) [best, bestHits] = [c, hits];
  }
  return best;
}
