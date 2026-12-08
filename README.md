# ClaimNirnay

**Claim rejected? Find out if it's fair.**

Upload your rejected health-insurance claim letter. In under a minute, ClaimNirnay shows:
- whether the rejection looks challengeable
- whether you can take it to the Insurance Ombudsman right now (rule-by-rule, with sources)
- what happened in similar **real** past Ombudsman rulings
- ready-to-send letters

> ClaimNirnay is an independent, open-source tool. It is not affiliated with any insurer, IRDAI or the Insurance Ombudsman. It gives information, not legal advice. Your documents are never stored.

## Your data never leaves your browser

ClaimNirnay has **no backend, no database and no accounts**. Your letter is read, checked and turned into a result inside your own browser tab, in memory. The server only hands out the app itself (code, the OCR engine and the public dataset of past rulings); nothing comes back to it.

```mermaid
flowchart LR
    subgraph host["ClaimNirnay host: static files only"]
        files["Page code<br/>OCR engine<br/>Past-rulings dataset"]
    end

    subgraph tab["Your browser tab: runs in memory"]
        direction TB
        letter["Your letter<br/>PDF or photo"] --> read["Read the text<br/>pdf.js / Tesseract OCR"]
        read --> fields["Pick out the details<br/>insurer, dates, amount, reason"]
        fields --> confirm["You confirm the details"]
        confirm --> check["Rule checks, similar past rulings,<br/>draft letters"]
        check --> result["Your result on screen"]
        result --> gone["Close or refresh the tab:<br/>everything is erased"]
    end

    files -- "one-way download" --> tab
    tab -. "blocked by the page's security policy" .-x outside["Our server, trackers, AI APIs,<br/>any other website"]
```

| | |
|---|---|
| **What is sent to us** | Nothing. There are no API routes to send it to. |
| **What is stored** | Nothing: no database, cookies, localStorage, sessionStorage or IndexedDB. Form autofill is off. |
| **Where your result lives** | Only in the open tab's memory. Refresh, close, or come back later and it is gone. |
| **Third parties** | None. Fonts and the OCR engine are served from our own site; no analytics, no CDN, no AI service. |
| **How it is enforced** | A Content-Security-Policy (`connect-src 'self'`, `form-action 'none'`, `frame-ancestors 'none'`) stops the page from sending data to any other site, even if someone injected code. See `next.config.ts`. |

The only copies that ever exist are the ones you make yourself: a letter you copy, download as `.docx` or print.

**Check it yourself:** open your browser's DevTools → Network tab, run a claim, and you will see only downloads from this site, never an upload.

## Why not just ask ChatGPT?
| | ChatGPT | ClaimNirnay |
|---|---|---|
| Past Ombudsman rulings | Often invented | Real awards from a dataset, or "none found" |
| Admissibility | General advice | Rule-by-rule checks with sources |
| Verdict logic | Model opinion | Deterministic rules + precedents |

## Metrics
| Metric | Result |
|---|---|
| Admissibility gate accuracy (100 scenarios) | TBD |
| Precedent Recall@3 | TBD |
| Abstention rate | TBD |
| Fabricated citations | 0 (enforced by test) |

## Run locally
```bash
npm install
npm run dev      # copies the OCR files into public/ocr, then starts http://localhost:3000
npm test         # rule, extraction, upload and no-fabrication tests
```

See `docs/` for the full spec.
