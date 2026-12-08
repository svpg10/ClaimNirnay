# ClaimNirnay: Single-Page Flow and All UI Copy

Everything happens on one page. States: `landing → details → analysing → results`.
Transitions are smooth (see DESIGN.md). "Check another claim" resets to `landing` and scrolls to top.

---

## STATE 1: Landing

**Masthead:** How it works (left) · Claim*Nirnay* wordmark (centre) · About (right)

**Eyebrow:** For health insurance claims in India

**Headline:** Claim rejected? Find out if it's fair.

**Subheadline:** Upload your rejection letter. In under a minute, see whether you can challenge it, what happened in similar real cases, and get a ready-to-send letter.

**Primary button:** Upload rejection letter
**Under button (small):** PDF or photo · Free · Your document is never stored

**Secondary link:** Try with a sample letter →

### How it works (3 steps, icons)
1. **Upload your letter.** We read the insurer, dates, amount and the reason they gave.
2. **We check it against the rules.** Can you go to the Insurance Ombudsman? Did the insurer follow its own policy?
3. **See real past rulings.** Similar cases decided by the Ombudsman, plus letters you can send today.

### Trust strip (3 small items)
- 🔒 **Private:** your letter is read on your device and never saved. Close the tab and your result is gone.
- 📜 **Grounded:** every check shows the rule it comes from.
- 🚫 **No made-up cases:** we only show real past awards, or tell you we found none.

### Footer
ClaimNirnay is an independent, open-source tool. It is not affiliated with any insurer, IRDAI or the Insurance Ombudsman. It gives information, not legal advice. · About & limits · Council for Insurance Ombudsmen (GitHub link: TBD when the repo is public)

---

## STATE 2: Details (confirm + 3 questions)

**Heading:** Let's confirm a few details
**Sub:** We read these from your letter. Fix anything that's wrong.

Fields (pre-filled from extraction, editable):
- Insurance company
- Policy number (optional)
- Claim amount (₹)
- Date of rejection letter
- Reason given for rejection (short text)
- Policy clause they cited (optional)

Questions:
1. **Have you written to the insurer's grievance officer about this rejection?** Yes / No / Not sure
2. *(if Yes)* **When did you write to them?** [date]
3. *(if Yes)* **Did they reply?** Yes, they rejected again / No reply yet / They partly accepted

**Button:** Check my claim
**Small text:** Not sure about something? Leave it blank. We'll tell you what's missing.

---

## STATE 3: Analysing (animated checklist, ~3–6 s)

Lines appear one by one with a spinner → tick:
1. Reading your letter…
2. Identifying the rejection reason…
3. Checking admissibility rules…
4. Searching past Ombudsman rulings…
5. Preparing your letters…

---

## STATE 4: Results

### 4a. Verdict card (top, colour-coded)
One of:
- 🟢 **Looks challengeable.** The reason given is one that has often been overturned, and your complaint appears admissible.
- 🟡 **Mixed.** Some past rulings went each way for this reason. Worth challenging with good documents.
- 🔴 **Looks weak.** Similar past rulings mostly favoured the insurer. You can still complain, but expect a harder case.
- ⚪ **Need more info.** We couldn't check everything. See what's missing below.

Under verdict (small, always): This is information, not legal advice or a prediction of the outcome.

### 4b. Can you go to the Ombudsman? (rule checks)
**Heading:** Can you take this to the Insurance Ombudsman?
Each row: ✅ / ❌ / ❔ + one-line result + "Rule" link. See RULES.md for exact wording.

### 4c. Rejection reason
**Heading:** What the insurer said
Category chip (e.g. "Pre-existing disease not disclosed") + one line explaining what this category usually means + what documents help (from RULES.md).

### 4d. Similar past rulings
**Heading:** What happened in similar cases
3 cards. Each: Insurer · Year · Reason category · **Outcome** (Allowed / Partly allowed / Dismissed) · one-line summary · "View source".
If none: **No close past ruling found.** We'd rather show nothing than show something misleading.

### 4e. Your letters
**Heading:** Letters you can send today
Tabs: **To the insurer's grievance officer** · **Ombudsman complaint summary**
Buttons: Copy · Download (.docx or .pdf)

### 4f. Next steps (numbered)
1. Send the grievance letter (keep proof of sending).
2. Wait up to 30 days for a reply. TODO: confirm current period from official rules.
3. If rejected again or no reply, file with the Insurance Ombudsman online (link to official site).

### 4g. Bottom actions
Check another claim · Share this tool

Under them (small): This result lives only in this tab. We keep no copy: refresh or close the tab and it's gone.

---

## About / limits (modal)
- What ClaimNirnay does and doesn't do
- Data sources (Ombudsman awards dataset, Ombudsman Rules, IRDAI circulars)
- Known limits: the award dataset is partial and skewed toward some insurers and years; similar past cases are not predictions
- Privacy: everything runs in the browser; documents and answers are never uploaded, logged or saved; the page is locked so it can't send them anywhere; no account; closing or refreshing the tab erases the result
- Open source link

---

## Messages
- Couldn't read the letter: "We couldn't read everything from your letter. Please fill in what you can."
- Wrong file type: "Please upload a PDF, JPG or PNG file."
- Too big: "This file is larger than 15 MB. Try a smaller scan or a photo."
- Analysis failed: "Something went wrong while checking your claim. Please try again."
- Field errors: "Enter the amount in numbers, like 1,42,500." · "This date is in the future." · "This is before the rejection letter's date."
- Letters: "Copied to clipboard." · "Downloaded. Fill in the parts in [brackets] before sending."
