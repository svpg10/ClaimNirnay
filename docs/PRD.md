# ClaimNirnay: Product Requirements

## One line
Upload your rejected health-insurance claim letter → get a verdict, an admissibility check, similar real Ombudsman rulings, and ready-to-send letters, in under a minute.

## Problem
- Health-insurance claim rejections are one of India's biggest consumer complaints: tens of thousands reach the regulator's grievance portal every year.
- When people do take rejections to the Insurance Ombudsman, they win a large share of cases. But many never try, and many complaints are thrown out for **procedural mistakes** (e.g. not writing to the insurer first, or filing too late).
- Families don't know: Is this rejection fair? Can I go to the Ombudsman? What happened in similar cases? What do I write?

## Why us (not ChatGPT, not existing tools)
- **Real precedents:** we search actual past Ombudsman awards. ChatGPT invents them.
- **Deterministic admissibility checks:** grounded in the Insurance Ombudsman Rules, with the rule shown for every check.
- **Abstains honestly** when there's no close match or data is missing.
- Existing tools draft appeal letters; none show "how did the Ombudsman rule on this same reason before?"

## User
One person with a rejection letter in hand: a patient, a family member, or a hospital TPA desk staffer. No login. No second party.

## MVP features
1. Upload letter (PDF / image) → extract fields (insurer, policy no., claim amount, rejection date, rejection reason, clause cited).
2. Short "details" step to confirm extracted fields + answer 3 questions (Did you write to the insurer's grievance cell? When? Did they reply?).
3. Rule engine → admissibility checks (pass / fail / unknown, each with source).
4. Rejection-reason classifier → one of ~10 normalised categories.
5. Precedent search → top 3 similar awards with outcome, or abstain.
6. Verdict card: "Looks challengeable" / "Mixed" / "Looks weak" / "Need more info".
7. Draft letters: Grievance Officer letter + Ombudsman complaint summary, downloadable.

## Non-goals
- Not legal advice, not a prediction of outcome.
- Not filing on the user's behalf.
- No accounts, no document storage.

## Success metrics (put these in the README)
- Admissibility gate accuracy on 100 hand-labelled scenarios
- Precedent Recall@3 on held-out awards
- Abstention rate
- Zero fabricated citations (every shown award ID exists in the dataset; enforced by a test)
- Time from upload to results (< 30 s)
