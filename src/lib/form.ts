import { localISODate } from "./extract";
import type { ClaimInput, Extracted } from "./types";

export type FormState = {
  insurer: string; policyNumber: string; claimAmount: string; rejectionDate: string;
  rejectionReasonText: string; clauseCited: string;
  wroteToInsurer: "" | "yes" | "no" | "not_sure"; grievanceDate: string;
  insurerReply: "" | "rejected_again" | "no_reply" | "partly_accepted";
};

export const fromExtracted = (e: Partial<Extracted> = {}): FormState => ({
  insurer: e.insurer ?? "", policyNumber: e.policyNumber ?? "", claimAmount: e.claimAmount != null ? e.claimAmount.toLocaleString("en-IN") : "",
  rejectionDate: e.rejectionDate ?? "", rejectionReasonText: e.rejectionReasonText ?? "", clauseCited: e.clauseCited ?? "",
  wroteToInsurer: "", grievanceDate: "", insurerReply: "",
});

const today = () => localISODate();

export function validate(f: FormState): Partial<Record<keyof FormState, string>> {
  const err: Partial<Record<keyof FormState, string>> = {};
  if (f.claimAmount && !/^[\d,]+(\.\d{1,2})?$/.test(f.claimAmount.trim())) err.claimAmount = "Enter the amount in numbers, like 1,42,500.";
  if (f.rejectionDate && f.rejectionDate > today()) err.rejectionDate = "This date is in the future.";
  if (f.grievanceDate && f.grievanceDate > today()) err.grievanceDate = "This date is in the future.";
  if (f.grievanceDate && f.rejectionDate && f.grievanceDate < f.rejectionDate) err.grievanceDate = "This is before the rejection letter's date.";
  return err;
}

export function toClaim(f: FormState): ClaimInput {
  const s = (v: string) => v.trim() || null;
  const wrote = f.wroteToInsurer || "not_sure"; // unanswered counts as not sure → "unknown", never "pass"
  return {
    insurer: s(f.insurer), policyNumber: s(f.policyNumber),
    claimAmount: f.claimAmount.trim() ? Number(f.claimAmount.replace(/,/g, "")) : null,
    rejectionDate: s(f.rejectionDate), rejectionReasonText: s(f.rejectionReasonText), clauseCited: s(f.clauseCited),
    wroteToInsurer: wrote,
    grievanceDate: wrote === "yes" ? s(f.grievanceDate) : null,
    insurerReply: wrote === "yes" && f.insurerReply ? f.insurerReply : null,
  };
}
