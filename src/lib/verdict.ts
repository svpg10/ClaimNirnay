import type { Award, Check, Verdict } from "./types";

export function verdict(checks: Check[], precedents: Award[]): Verdict {
  const unknowns = checks.filter((c) => ["A1", "A2", "A3", "A4"].includes(c.id) && c.result === "unknown").length;
  if (unknowns >= 2) return "need_info";
  if (precedents.length === 0) return "mixed";
  const allowed = precedents.filter((p) => p.outcome !== "dismissed").length / precedents.length;
  return allowed >= 0.6 ? "challengeable" : allowed >= 0.3 ? "mixed" : "weak";
}

export const admissibilityBlocked = (checks: Check[]) => checks.some((c) => c.id.startsWith("A") && c.result === "fail");
