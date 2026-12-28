<div align="center">

# ClaimNirnay

**Claim rejected? Find out if it's fair.**

<p><a href="https://claimnirnay.vercel.app"><img src="https://img.shields.io/badge/Live_demo-2563eb?style=for-the-badge" alt="Live demo"></a></p>

<p><img src="https://img.shields.io/badge/Next.js-1f2937?style=flat-square" alt="Next.js"> <img src="https://img.shields.io/badge/TypeScript-1f2937?style=flat-square" alt="TypeScript"> <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-16a34a?style=flat-square" alt="License"></a></p>

<p><a href="#why-it-exists">Why it exists</a> · <a href="#what-you-can-do">What you can do</a> · <a href="#quick-start">Quick start</a> · <a href="#status-and-limits">Status and limits</a></p>

</div>

<p align="center"><img src="docs/screenshot.png" alt="ClaimNirnay home page" width="100%"></p>

A free, open-source checker for rejected health-insurance claims in India. Upload the rejection letter and in under a minute it shows whether the rejection looks challengeable, whether you can take it to the Insurance Ombudsman right now, what happened in similar past rulings, and ready-to-send letters. It all runs in your browser, and nothing is uploaded.

> **Not affiliated with any insurer, IRDAI or the Insurance Ombudsman.** ClaimNirnay gives information, not legal advice, and never predicts the outcome. Check the official rules at [cioins.co.in](https://www.cioins.co.in) before you file.

## Why it exists

When a health claim is rejected, most people don't know whether the reason holds up, whether they first have to write to the insurer, or how long they have before the Ombudsman stops accepting the complaint. A general chatbot will answer, but it can invent past cases. ClaimNirnay checks the claim against fixed rules, shows the source of each rule, and only cites rulings that exist in its dataset. When none come close, it says so.

## What you can do

| Step | What happens |
|---|---|
| Upload | Drop in the rejection letter as a PDF or photo, or try the sample letter. Text is read in the browser, with OCR for photos. |
| Confirm | Check the insurer, dates, amount and reason picked out of the letter, and say whether you have already written to the insurer and heard back. |
| Results | A verdict (challengeable, mixed, weak, or need more information), each Ombudsman admissibility check with its rule and source, and similar past rulings. |
| Letters | A grievance letter to the insurer and a complaint to the Ombudsman, ready to copy, download as `.docx` or print. |

![Confirm the details picked out of the letter](docs/screenshot-details.png)

![Verdict and Ombudsman admissibility checks](docs/screenshot-results.png)

<img src="docs/screenshot-mobile.png" alt="ClaimNirnay on a phone" width="300">

## Quick start

You need [Node.js](https://nodejs.org) 20 or later.

```bash
git clone https://github.com/svpg10/ClaimNirnay.git
cd ClaimNirnay
npm install
npm run dev        # open http://localhost:3000
```

Other commands:

| Command | What it does |
|---|---|
| `npm test` | Runs the rule, extraction, upload and no-fabrication tests (Vitest) |
| `npm run build` | Builds the production site |

`npm run dev` and `npm run build` first copy the OCR engine into `public/ocr`, so it is served from the site itself and not from a CDN.

## How your data stays private

<details>
<summary>Show details</summary>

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
| **How it is enforced** | A Content-Security-Policy (`connect-src 'self'`, `form-action 'none'`, `frame-ancestors 'none'`) stops the page from sending data to any other site, even if someone injected code. See [`next.config.ts`](next.config.ts). |

The only copies that ever exist are the ones you make yourself: a letter you copy, download as `.docx` or print.

**Check it yourself:** open your browser's DevTools → Network tab, run a claim, and you will see only downloads from this site, never an upload.

</details>

## How the verdict is made

<details>
<summary>Show details</summary>

- Fixed rules decide, not a language model. The admissibility checks (wrote to the insurer first, waited long enough, time limit, money limit, not in court, personal policy) live in [`src/lib/rules.ts`](src/lib/rules.ts), and their numbers in [`data/rules_config.json`](data/rules_config.json).
- Every check shows the rule it comes from, with a link.
- Past rulings come only from [`data/awards.json`](data/awards.json). If no ruling is close enough, the result says "No close past award found". A test checks that no shown ruling is missing from the dataset.
- The wording never promises a win: "looks challengeable", "may be admissible", "similar past cases".

| | A general chatbot | ClaimNirnay |
|---|---|---|
| Past Ombudsman rulings | Can be invented | Only from the dataset, or "none found" |
| Admissibility | General advice | Rule-by-rule checks with sources |
| Your letter | Sent to an AI service | Never leaves your browser |

The rule engine is documented in [`docs/RULES.md`](docs/RULES.md).

</details>

## Project structure

<details>
<summary>Show details</summary>

```
data/             rule numbers, reason categories, past-rulings dataset
docs/             product, architecture, data model, design and rule specs
public/           sample letter (OCR files are copied in at build time)
scripts/          copies the OCR engine into public/ocr
src/app/          the single page, layout and 404 (Next.js App Router)
src/components/   landing, form, results, letters and dialogs
src/lib/          text extraction, rules, verdict, precedent search, letters
tests/            rule scenarios, extraction, upload and no-fabrication tests
```

Built with Next.js 16, React 19, TypeScript, CSS Modules, pdf.js, Tesseract.js, MiniSearch, Zod and docx. No backend, no database, no tracking.

More detail: [product](docs/PRD.md), [architecture](docs/ARCHITECTURE.md), [data model](docs/DATA_MODEL.md), [design](docs/DESIGN.md).

</details>

## Status and limits

- The 20 past rulings in `data/awards.json` are **sample data** for development, and the app labels them that way. Real awards are still to be added.
- The time and money limits in `data/rules_config.json` are still being checked against the official Ombudsman rules, and the results page says so.
- Extraction is pattern-based. It works on typed letters; unusual layouts may need the details corrected by hand on the Confirm step.
- The site is not hosted yet.

## License

The code is under the [MIT License](LICENSE).

Made by [SVPG](https://github.com/svpg10).

---

<div align="center">
<sub>Built by <a href="https://github.com/svpg10">SVPG</a> · <a href="https://svpg.vercel.app">Portfolio</a> · <a href="https://www.linkedin.com/in/svpg-vlsi">LinkedIn</a></sub>
</div>
