import { localISODate } from "./extract";
import type { Check, ClaimInput, ReasonCategory } from "./types";

const inr = (n: number | null) => (n == null ? "[claim amount]" : `₹${n.toLocaleString("en-IN")}`);
const dmy = (iso?: string | null) => (iso ? iso.split("-").reverse().join("/") : "[date]");

export function grievanceLetter(c: ClaimInput, cat: ReasonCategory, today = new Date()): string {
  const helps = cat.helps.map((h) => `- ${h}`).join("\n");
  return `To,
The Grievance Redressal Officer
${c.insurer ?? "[Insurance company name]"}

Date: ${dmy(localISODate(today))}

Subject: Grievance against rejection of claim under Policy No. ${c.policyNumber || "[policy number]"}

Dear Sir/Madam,

I am writing about my health insurance claim of ${inr(c.claimAmount)}, which was rejected by your letter dated ${dmy(c.rejectionDate)}.

The reason given was: "${c.rejectionReasonText ?? "[reason given in the letter]"}"${c.clauseCited ? `, citing ${c.clauseCited}` : ""}.

I do not agree with this decision. ${c.clauseCited ? "" : "The letter does not cite the specific policy clause relied on. "}I request you to review the claim and settle it, or give me in writing the exact clause and the evidence on which the rejection is based.

I am enclosing the following documents in support:
${helps}
- Copy of the rejection letter
- Copy of the policy schedule

Please treat this as a formal grievance and reply within the period allowed by the regulations.

Yours faithfully,
[Your name]
[Address]
[Phone number]
[Email]`;
}

export function ombudsmanSummary(c: ClaimInput, cat: ReasonCategory, checks: Check[]): string {
  const reply =
    c.wroteToInsurer !== "yes" ? "Not yet written to the insurer (send the grievance letter first)."
    : c.insurerReply === "rejected_again" ? `Grievance sent on ${dmy(c.grievanceDate)}; the insurer rejected it again.`
    : c.insurerReply === "partly_accepted" ? `Grievance sent on ${dmy(c.grievanceDate)}; the insurer accepted it only in part.`
    : c.insurerReply === "no_reply" ? `Grievance sent on ${dmy(c.grievanceDate)}; no reply received.`
    : `Grievance sent on ${dmy(c.grievanceDate)}.`;
  const open = checks.filter((k) => k.id.startsWith("A") && k.result !== "pass").map((k) => `- ${k.title}: ${k.message}`);
  return `COMPLAINT SUMMARY FOR THE INSURANCE OMBUDSMAN

Complainant: [Your name], [Address], [Phone number], [Email]
Insurer: ${c.insurer ?? "[Insurance company name]"}
Policy number: ${c.policyNumber || "[policy number]"}
Claim amount: ${inr(c.claimAmount)}
Date of rejection letter: ${dmy(c.rejectionDate)}

Nature of complaint: Rejection of health insurance claim
Reason given by the insurer: ${c.rejectionReasonText ?? "[reason]"}
Category: ${cat.label}
Clause cited: ${c.clauseCited || "None cited"}

Grievance with the insurer: ${reply}

Relief sought: Settlement of the claim of ${inr(c.claimAmount)}.

Documents attached:
${cat.helps.map((h) => `- ${h}`).join("\n")}
- Rejection letter, policy schedule, grievance letter and the insurer's reply (if any)
${open.length ? `\nCheck before filing:\n${open.join("\n")}\n` : ""}
I confirm that this matter is not pending before any court, consumer forum or arbitrator.`;
}
