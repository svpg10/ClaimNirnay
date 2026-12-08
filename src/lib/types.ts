import { z } from "zod";

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const ClaimInputSchema = z.object({
  insurer: z.string().max(200).nullable(),
  policyNumber: z.string().max(100).nullable().optional(),
  claimAmount: z.number().nonnegative().nullable(),
  rejectionDate: date.nullable(),
  rejectionReasonText: z.string().max(2000).nullable(),
  clauseCited: z.string().max(300).nullable().optional(),
  policyStartDate: date.nullable().optional(),
  wroteToInsurer: z.enum(["yes", "no", "not_sure"]),
  grievanceDate: date.nullable().optional(),
  insurerReply: z.enum(["rejected_again", "no_reply", "partly_accepted"]).nullable().optional(),
  caseInCourt: z.enum(["yes", "no"]).nullable().optional(),
});
export type ClaimInput = z.infer<typeof ClaimInputSchema>;

// What the extractor may return: letter fields only, never answers or verdicts.
export type Extracted = Pick<ClaimInput, "insurer" | "policyNumber" | "claimAmount" | "rejectionDate" | "rejectionReasonText" | "clauseCited">;

export type Source = { name: string; url: string };

export type Check = {
  id: string;
  title: string;
  result: "pass" | "fail" | "unknown";
  message: string;
  source: Source;
};

export const AwardSchema = z.object({
  id: z.string(),
  insurer: z.string(),
  year: z.number().int(),
  ombudsmanOffice: z.string().optional(),
  reasonCategory: z.string(),
  summary: z.string(),
  outcome: z.enum(["allowed", "partly_allowed", "dismissed"]),
  amountClaimed: z.number().optional(),
  amountAwarded: z.number().optional(),
  sourceUrl: z.string(),
  sourceRef: z.string().optional(),
});
export type Award = z.infer<typeof AwardSchema>;

export type ReasonCategory = {
  id: string;
  label: string;
  explain: string;
  helps: string[];
  keywords: string[];
};

export type Verdict = "challengeable" | "mixed" | "weak" | "need_info";

export type AnalyseResult = {
  checks: Check[];
  letterChecks: Check[];
  category: ReasonCategory;
  precedents: Award[];
  precedentsAreSample: boolean;
  verdict: Verdict;
  admissibilityBlocked: boolean;
  letters: { grievance: string; ombudsman: string };
  config: { replyWaitDays: number; ombudsmanUrl: string; verified: boolean };
};
