import { expect, it } from "vitest";
import awards from "../data/awards.json";
import { CATEGORIES } from "../src/lib/classify";
import { findPrecedents } from "../src/lib/precedents";
import { AwardSchema } from "../src/lib/types";

const ids = new Set(awards.map((a) => a.id));

it("every award is valid and unique", () => {
  for (const a of awards) AwardSchema.parse(a);
  expect(ids.size).toBe(awards.length);
});

it("every returned precedent exists in awards.json, unchanged", () => {
  const queries = ["pre-existing diabetes not disclosed", "room rent proportionate deduction on medicines", "late intimation emergency", "chemotherapy day care", "fraud bills", "lorem ipsum"];
  for (const q of queries)
    for (const c of CATEGORIES)
      for (const p of findPrecedents(q, c.id)) {
        expect(ids.has(p.id)).toBe(true);
        expect(p).toEqual(awards.find((a) => a.id === p.id));
        expect(p.reasonCategory).toBe(c.id);
      }
});
