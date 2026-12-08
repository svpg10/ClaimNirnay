import MiniSearch from "minisearch";
import awardsJson from "../../data/awards.json";
import meta from "../../data/awards_meta.json";
import type { Award } from "./types";

export const AWARDS = awardsJson as Award[];
export const AWARDS_ARE_SAMPLE = meta.sample === true;

const STOP = new Set("a an the and or of to in on for with as is was were be been by at from that this which it its your you we our not under policy claim claims insurer company".split(" "));
const MIN_SCORE = 1.5; // shortcut: hand-picked on the sample set; tune on a held-out set once real awards are loaded.
const INSURER_BOOST = 1.5;

const index = new MiniSearch<Award>({
  fields: ["summary"],
  storeFields: ["id"],
  processTerm: (t) => (STOP.has(t.toLowerCase()) || t.length < 3 ? null : t.toLowerCase()),
});
index.addAll(AWARDS);

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Top 3 awards in the same reason category, or [] (abstain) when nothing is close enough. */
export function findPrecedents(reasonText: string | null | undefined, categoryId: string, insurer?: string | null): Award[] {
  if (!reasonText?.trim() || categoryId === "other") return [];
  const byId = new Map(AWARDS.map((a) => [a.id, a]));
  return index
    .search(reasonText, { fuzzy: 0.2, prefix: true, filter: (r) => byId.get(r.id)!.reasonCategory === categoryId })
    .map((r) => {
      const a = byId.get(r.id)!;
      return { a, score: r.score * (insurer && norm(a.insurer) === norm(insurer) ? INSURER_BOOST : 1) };
    })
    .filter((x) => x.score >= MIN_SCORE)
    .sort((x, y) => y.score - x.score)
    .slice(0, 3)
    .map((x) => x.a);
}
