# ClaimNirnay: Data Model

## ClaimInput (from extraction + details step)
```ts
type ClaimInput = {
  insurer: string | null;
  policyNumber?: string | null;
  claimAmount: number | null;          // INR
  rejectionDate: string | null;        // YYYY-MM-DD
  rejectionReasonText: string | null;
  clauseCited?: string | null;
  policyStartDate?: string | null;
  wroteToInsurer: "yes" | "no" | "not_sure";
  grievanceDate?: string | null;
  insurerReply?: "rejected_again" | "no_reply" | "partly_accepted" | null;
  caseInCourt?: "yes" | "no" | null;
};
```

## Check
```ts
type Check = {
  id: string;                          // "A1"
  title: string;
  result: "pass" | "fail" | "unknown";
  message: string;
  source: { name: string; url: string };
};
```

## Award (data/awards.json): the precedent corpus
```ts
type Award = {
  id: string;                          // stable unique id
  insurer: string;
  year: number;
  ombudsmanOffice?: string;
  reasonCategory: string;              // one of the 10 categories
  summary: string;                     // 1–2 lines, our own words
  outcome: "allowed" | "partly_allowed" | "dismissed";
  amountClaimed?: number;
  amountAwarded?: number;
  sourceUrl: string;                   // compilation / dataset link
  sourceRef?: string;                  // page / award number
};
```

## Where the awards come from
- **Seed:** the Kaggle dataset "Indian Insurance Claim Rejections and Outcomes" (parsed published Ombudsman awards). Check its licence before redistributing. If needed, ship only derived fields + source links.
- **Expand:** archived Council for Insurance Ombudsmen award compilations (text PDFs).
- Keep a `data/awards_meta.json` with counts per insurer/year, shown on the About page so users see the skew.

## Precedent search
- Filter by `reasonCategory` first, then rank by BM25 + embedding similarity on `summary` vs the user's rejection text; boost same insurer.
- **Abstain** if top similarity < threshold (tune on held-out set).
- Return max 3.
