import config from "../../data/rules_config.json";
import { localISODate } from "./extract";
import type { Check, ClaimInput, ReasonCategory, Source } from "./types";

const DAY = 86_400_000;
const src = (key: keyof typeof config.sources): Source => {
  const s = config.sources[key];
  // shortcut: unverified official links fall back to the CIO site; replace once URLs are confirmed.
  return { name: s.name, url: s.url.startsWith("http") ? s.url : config.sources.cio_site.url };
};
const rules = () => src("ombudsman_rules");
// Whole calendar days between two YYYY-MM-DD dates, using the user's local "today".
const daysSince = (iso: string, today: Date) => Math.round((Date.parse(localISODate(today)) - Date.parse(iso)) / DAY);

export function admissibility(c: ClaimInput, today = new Date()): Check[] {
  const wait = config.insurer_reply_wait_days.value;
  const limit = config.ombudsman_filing_limit_days.value;
  const cap = config.ombudsman_money_limit_inr.value;
  const wrote = c.wroteToInsurer;

  const a1: Check = {
    id: "A1", title: "Wrote to the insurer first", source: rules(),
    ...(wrote === "yes"
      ? { result: "pass", message: "You have complained in writing to the insurer." }
      : wrote === "no"
        ? { result: "fail", message: "You must first complain in writing to the insurer. Send the grievance letter below." }
        : { result: "unknown", message: "Check whether you (or the hospital) sent a written complaint to the insurer's grievance officer." }),
  };

  let a2: Pick<Check, "result" | "message">;
  if (wrote === "no") a2 = { result: "fail", message: "Wait for the insurer's reply or the waiting period to end before going to the Ombudsman." };
  else if (wrote !== "yes" || !c.insurerReply) a2 = { result: "unknown", message: "We need to know whether the insurer replied to your complaint." };
  else if (c.insurerReply !== "no_reply") a2 = { result: "pass", message: "The insurer has replied to your complaint." };
  else if (!c.grievanceDate) a2 = { result: "unknown", message: "Add the date you wrote to the insurer so we can check the waiting period." };
  else if (daysSince(c.grievanceDate, today) >= wait) a2 = { result: "pass", message: `No reply for more than ${wait} days. You may go to the Ombudsman.` };
  else a2 = { result: "fail", message: "Wait for the insurer's reply or the waiting period to end before going to the Ombudsman." };

  // Counted from the grievance (or the rejection if none yet): the insurer's reply can only come later, so this never over-counts.
  const from = wrote === "yes" ? c.grievanceDate : c.rejectionDate;
  const a3: Pick<Check, "result" | "message"> = !from
    ? { result: "unknown", message: "Add the dates so we can check the time limit." }
    : daysSince(from, today) <= limit
      ? { result: "pass", message: "You appear to be within the time limit to approach the Ombudsman." }
      : { result: "fail", message: "This may be past the time limit for the Ombudsman. Consider consumer court; check with a lawyer." };

  const a4: Pick<Check, "result" | "message"> = c.claimAmount == null
    ? { result: "unknown", message: "Add the claim amount so we can check the Ombudsman's limit." }
    : c.claimAmount <= cap
      ? { result: "pass", message: `Your claim is within the Ombudsman's limit of ₹${(cap / 100000).toLocaleString("en-IN")} lakh.` }
      : { result: "fail", message: "Above the Ombudsman's limit. Consumer court may be the right forum." };

  const a5: Pick<Check, "result" | "message"> = c.caseInCourt === "no"
    ? { result: "pass", message: "No case is pending in a court or consumer forum." }
    : c.caseInCourt === "yes"
      ? { result: "fail", message: "The Ombudsman won't hear a matter already in court or consumer forum." }
      : { result: "unknown", message: "Make sure this matter is not already in a court or consumer forum." };

  return [
    a1,
    { id: "A2", title: "Insurer replied or waited long enough", source: rules(), ...a2 },
    { id: "A3", title: "Within the time limit", source: rules(), ...a3 },
    { id: "A4", title: "Within the Ombudsman's money limit", source: rules(), ...a4 },
    { id: "A5", title: "Not already in court or consumer forum", source: rules(), ...a5 },
    { id: "A6", title: "Personal health policy", source: rules(), result: "unknown",
      message: "Individual and family policies are covered. Group policies may be handled differently." },
  ];
}

export function letterChecks(c: ClaimInput, category: ReasonCategory): Check[] {
  const policy = { name: "Your policy wording", url: src("irdai_health_circular").url };
  const out: Check[] = [
    { id: "L1", title: "Policy clause cited", source: src("irdai_health_circular"),
      ...(c.clauseCited?.trim()
        ? { result: "pass", message: `The letter cites ${c.clauseCited.trim()}.` }
        : { result: "fail", message: "The letter cites no specific policy clause. Ask the insurer which clause they relied on." }) },
    { id: "L2", title: "Reason is specific", source: src("irdai_health_circular"),
      ...(!c.rejectionReasonText?.trim()
        ? { result: "unknown", message: "Add the reason given so we can check it." }
        : category.id === "other"
          ? { result: "fail", message: "The reason given is vague. You can ask for the exact reason in writing." }
          : { result: "pass", message: "The letter gives a specific reason." }) },
  ];
  if (category.id === "waiting_period") {
    const max = config.max_standard_waiting_period_days.value;
    const start = c.policyStartDate, end = c.rejectionDate;
    out.push({ id: "L3", title: "Waiting period logic", source: policy,
      ...(!start || !end
        ? { result: "unknown", message: "Add your policy start date to check whether the waiting period has passed." }
        : (Date.parse(end) - Date.parse(start)) / DAY > max
          ? { result: "fail", message: "Your policy appears older than the usual waiting periods. Ask the insurer to explain." }
          : { result: "pass", message: "The policy is recent enough that a waiting period may apply. Check renewal and portability history." }) });
  }
  if (category.id === "room_rent") {
    out.push({ id: "L4", title: "Proportionate deduction", source: src("irdai_health_circular"), result: "unknown",
      message: "Some bill items should not be cut in proportion to room rent. Ask for an itemised calculation." });
  }
  return out;
}
