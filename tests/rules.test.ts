import { describe, expect, it } from "vitest";
import scenarios from "./scenarios.json";
import { analyse } from "../src/lib/analyse";
import { grievanceLetter } from "../src/lib/letters";
import { classify } from "../src/lib/classify";
import { extractFields, localISODate, parseDate } from "../src/lib/extract";
import { findPrecedents } from "../src/lib/precedents";
import { admissibility, letterChecks } from "../src/lib/rules";
import type { Award, Check, ClaimInput } from "../src/lib/types";
import { verdict } from "../src/lib/verdict";
import { readFileSync } from "node:fs";

describe("admissibility scenarios", () => {
  for (const s of scenarios) {
    it(s.name, () => {
      const checks = admissibility(s.claim as ClaimInput, new Date(`${s.today}T12:00`));
      for (const [id, want] of Object.entries(s.expect)) expect(checks.find((c) => c.id === id)!.result, id).toBe(want);
      for (const c of checks) expect(c.source.url).toMatch(/^https?:\/\//);
    });
  }
});

describe("missing data is never a pass", () => {
  it("blank claim gives no pass at all", () => {
    const blank: ClaimInput = { insurer: null, claimAmount: null, rejectionDate: null, rejectionReasonText: null, wroteToInsurer: "not_sure" };
    expect(admissibility(blank).some((c) => c.result === "pass")).toBe(false);
    expect(letterChecks(blank, classify(null)).find((c) => c.id === "L2")!.result).toBe("unknown");
  });
});

describe("verdict", () => {
  const ok = (id: string): Check => ({ id, title: "", result: "pass", message: "", source: { name: "", url: "" } });
  const a = (outcome: Award["outcome"]) => ({ outcome }) as Award;
  const checks = ["A1", "A2", "A3", "A4"].map(ok);
  it("need_info on 2+ unknowns", () => expect(verdict([{ ...ok("A1"), result: "unknown" }, { ...ok("A3"), result: "unknown" }], [a("allowed")])).toBe("need_info"));
  it("mixed with no precedents", () => expect(verdict(checks, [])).toBe("mixed"));
  it("challengeable", () => expect(verdict(checks, [a("allowed"), a("partly_allowed"), a("dismissed")])).toBe("challengeable"));
  it("mixed", () => expect(verdict(checks, [a("allowed"), a("dismissed")])).toBe("mixed"));
  it("1 of 3 allowed is mixed", () => expect(verdict(checks, [a("allowed"), a("dismissed"), a("dismissed")])).toBe("mixed"));
  it("2 of 3 allowed is challengeable", () => expect(verdict(checks, [a("allowed"), a("partly_allowed"), a("dismissed")])).toBe("challengeable"));
  it("0 of 3 allowed is weak", () => expect(verdict(checks, [a("dismissed"), a("dismissed"), a("dismissed")])).toBe("weak"));
  it("weak", () => expect(verdict(checks, [a("dismissed"), a("dismissed")])).toBe("weak"));
});

describe("classify + precedents", () => {
  it("sample letter is PED", () => expect(classify("is a pre-existing disease which was not disclosed").id).toBe("ped_nondisclosure"));
  it("vague reason is other", () => expect(classify("not payable as per policy terms").id).toBe("other"));
  it("finds PED precedents, same insurer first", () => {
    const p = findPrecedents("Type 2 Diabetes with complications is a pre-existing disease not disclosed", "ped_nondisclosure", "Sample Health Insurance Co. Ltd.");
    expect(p.length).toBeGreaterThan(0);
    expect(p.length).toBeLessThanOrEqual(3);
    expect(p[0].insurer).toBe("Sample Health Insurance Co. Ltd.");
  });
  it("abstains on unrelated text", () => expect(findPrecedents("the weather was pleasant on tuesday", "ped_nondisclosure")).toEqual([]));
  it("abstains for 'other'", () => expect(findPrecedents("not payable", "other")).toEqual([]));
});

describe("extract", () => {
  it("reads the sample letter", () => {
    const f = extractFields(readFileSync("public/sample_letter.txt", "utf8"));
    expect(f).toMatchObject({ insurer: "Sample Health Insurance Co. Ltd.", policyNumber: "SHI/2024/000123", claimAmount: 142500, rejectionDate: "2026-09-12", clauseCited: null });
    expect(f.rejectionReasonText).toMatch(/pre-existing disease/);
  });
  it("PDF text with no blank lines: reason has no stray amount", () => {
    const pdf = "Bright Shield General Insurance Company Ltd.\nDate: 14/11/2026\nPolicy No: BSG/2023/7781\nClaim amount: Rs. 2,15,000\nThe claim is repudiated as the treatment falls within the\ntwo years waiting period under Clause 3.1.\n";
    const f = extractFields(pdf);
    expect(f.rejectionReasonText).toBe("The claim is repudiated as the treatment falls within the two years waiting period under Clause 3.1.");
    expect(f).toMatchObject({ claimAmount: 215000, policyNumber: "BSG/2023/7781", rejectionDate: "2026-11-14" });
  });
  it("does not split a sentence at 'Rs.'", () =>
    expect(extractFields("Your claim of Rs. 50,000 is not admissible under the policy.").rejectionReasonText).toBe("Your claim of Rs. 50,000 is not admissible under the policy."));
  it("reads a labelled 'Reason:' line", () =>
    expect(extractFields("Claim No: 55\nReason for rejection: Pre-existing disease not disclosed").rejectionReasonText).toBe("Pre-existing disease not disclosed"));
  it("trims the sentence full stop off a clause, keeps its number", () => {
    expect(extractFields("Rejected under Clause 4.2.").clauseCited).toBe("Clause 4.2");
    expect(extractFields("Rejected under Exclusion 12 of the policy").clauseCited).toBe("Exclusion 12");
  });
  it("parses day-first dates", () => {
    expect(parseDate("5 Sept 2026")).toBe("2026-09-05");
    expect(parseDate("31.12.2025")).toBe("2025-12-31");
    expect(parseDate("13/13/2025")).toBeNull();
  });
});

describe("analyse (browser-side pipeline)", () => {
  it("sample letter end to end", () => {
    const f = extractFields(readFileSync("public/sample_letter.txt", "utf8"));
    const r = analyse({ ...f, wroteToInsurer: "no" }, new Date("2026-12-08T12:00"));
    expect(r.category.id).toBe("ped_nondisclosure");
    expect(r.precedents.length).toBeGreaterThan(0);
    expect(r.admissibilityBlocked).toBe(true);
    expect(r.letters.grievance).toMatch(/SHI\/2024\/000123/);
  });
  it("rejects malformed input", () => expect(() => analyse({ wroteToInsurer: "maybe" } as never)).toThrow());
});

describe("local dates (India is UTC+5:30)", () => {
  const oneAm = new Date(2026, 11, 9, 1, 0); // 1 am local on 9 Dec
  it("today is the local date, not UTC", () => expect(localISODate(oneAm)).toBe("2026-12-09"));
  it("letter is dated today, local", () => expect(grievanceLetter({ insurer: null, claimAmount: null, rejectionDate: null, rejectionReasonText: null, wroteToInsurer: "no" }, classify(null), oneAm)).toMatch(/Date: 09\/12\/2026/));
  it("a grievance sent today is 0 days old at 1 am", () => {
    const c = admissibility({ insurer: null, claimAmount: 1, rejectionDate: "2026-12-01", rejectionReasonText: null, wroteToInsurer: "yes", grievanceDate: "2026-12-09", insurerReply: "no_reply" }, oneAm);
    expect(c.find((k) => k.id === "A2")!.result).toBe("fail");
    expect(c.find((k) => k.id === "A3")!.result).toBe("pass");
  });
});
