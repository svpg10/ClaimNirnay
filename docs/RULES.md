# ClaimNirnay: Rule Engine (deterministic)

The rule engine is a pure function in `src/lib/rules.ts`:
`evaluate(claim: ClaimInput) => { checks: Check[], reasonCategory, verdictInputs }`

Each check returns `pass | fail | unknown`, a one-line message, and a `source` (name + URL).

> ⚠️ **Verify every number and rule below against the official Insurance Ombudsman Rules 2017 (as amended) and current IRDAI circulars before launch.** Items marked TODO are not yet confirmed. Store final values in `data/rules_config.json`, not hardcoded.

## Admissibility checks (Insurance Ombudsman)

| ID | Check | Pass when | Fail message | Unknown when |
|---|---|---|---|---|
| A1 | Wrote to insurer first | User says they complained in writing to the insurer's grievance officer | "You must first complain in writing to the insurer. Send the grievance letter below." | User said "Not sure" |
| A2 | Insurer replied / waited long enough | Insurer rejected the grievance, OR no reply within the waiting period (TODO: confirm, commonly 1 month) | "Wait for the insurer's reply or the waiting period to end before going to the Ombudsman." | Dates missing |
| A3 | Within time limit | Ombudsman complaint can still be filed within the limit after the insurer's reply (TODO: confirm, commonly 1 year) | "This may be past the time limit for the Ombudsman. Consider consumer court; check with a lawyer." | Dates missing |
| A4 | Within Ombudsman's money limit | Claim amount ≤ limit (TODO: confirm current cap, reported as ₹50 lakh) | "Above the Ombudsman's limit. Consumer court may be the right forum." | Amount missing |
| A5 | Not already in court/consumer forum | User confirms no case pending elsewhere | "The Ombudsman won't hear a matter already in court or consumer forum." | Not asked / not answered |
| A6 | Personal lines policy | Individual/family health policy (not a group policy handled differently; TODO: confirm group-policy treatment) | "This policy type may not be covered." | Unknown |

## Letter quality checks (did the insurer do its job?)

| ID | Check | Flag when |
|---|---|---|
| L1 | Clause cited | Rejection letter cites no specific policy clause |
| L2 | Reason is specific | Reason is vague ("not payable as per terms") |
| L3 | Waiting period logic | Reason is "waiting period" but user's policy start date suggests it has elapsed (needs policy start date) |
| L4 | Proportionate deduction | Room-rent proportionate deduction applied to items it typically shouldn't touch (TODO: confirm current IRDAI rule) |

## Rejection reason categories (normalise to one)
1. Pre-existing disease (PED) not disclosed
2. Waiting period not completed
3. Not medically necessary / hospitalisation not required
4. Day-care / OPD treatment excluded
5. Room-rent limit / proportionate deduction
6. Documents incomplete / late intimation
7. Exclusion clause (specific treatment excluded)
8. Policy lapsed / not in force
9. Fraud / misrepresentation alleged
10. Other / unclear

For each category, store in `data/reason_categories.json`: plain-English explanation, "documents that usually help" list, and keywords for the classifier.

## Verdict logic
```
if too many unknowns (>=2 of A1–A4): verdict = "need_info"
else take top-3 precedents (if any above similarity threshold):
   allowedShare = share with outcome Allowed/Partly allowed
   if no precedents: verdict = based on letter checks only → "mixed" (with note)
   elif allowedShare >= 0.6: "challengeable"
   elif allowedShare >= 0.3: "mixed"    # 1 of 3 allowed (0.33) is mixed
   else: "weak"
admissibility failures don't change the verdict colour, but show a banner:
   "Fix the steps below before going to the Ombudsman."
```

## Tests (Vitest), must pass
- 100 hand-labelled scenarios in `tests/scenarios.json` → expected check results
- Every precedent ID returned exists in `data/awards.json` (no fabrication)
- Missing dates → `unknown`, never `pass`
