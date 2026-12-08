import config from "../../data/rules_config.json";
import { classify } from "./classify";
import { grievanceLetter, ombudsmanSummary } from "./letters";
import { AWARDS_ARE_SAMPLE, findPrecedents } from "./precedents";
import { admissibility, letterChecks } from "./rules";
import { ClaimInputSchema, type AnalyseResult, type ClaimInput } from "./types";
import { admissibilityBlocked, verdict } from "./verdict";

/** Runs entirely in the browser: the claim never leaves the user's device. */
export function analyse(input: ClaimInput, today = new Date()): AnalyseResult {
  const claim = ClaimInputSchema.parse(input);
  const category = classify(claim.rejectionReasonText);
  const checks = admissibility(claim, today);
  const precedents = findPrecedents(claim.rejectionReasonText, category.id, claim.insurer);
  return {
    checks,
    letterChecks: letterChecks(claim, category),
    category,
    precedents,
    precedentsAreSample: AWARDS_ARE_SAMPLE,
    verdict: verdict(checks, precedents),
    admissibilityBlocked: admissibilityBlocked(checks),
    letters: { grievance: grievanceLetter(claim, category, today), ombudsman: ombudsmanSummary(claim, category, checks) },
    config: { replyWaitDays: config.insurer_reply_wait_days.value, ombudsmanUrl: config.sources.cio_site.url, verified: config.verified },
  };
}
