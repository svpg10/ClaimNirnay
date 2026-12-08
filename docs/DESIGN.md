# ClaimNirnay: Design

## Design principles
1. **Field survey, not portal.** The look borrows from survey maps and gazettes: a centred masthead over a double rule, numbered sections, ruled lines, small-caps labels. That gives the calm authority of a public-service site **without** any emblem, tricolour or "official portal" styling.
2. **Nature, quietly.** Warm paper background with a faint grain, pine-teal ink, sage tints, and topographic contour lines as the one decorative motif. No leaves-and-flowers clip art.
3. **One showpiece, then get out of the way.** The landing hero is the only "portfolio" moment: big serif headline, slowly drifting contour lines, a floating preview of a real result. Every other screen (details, analysing, results, About) is mid-range: clean cards, clear hierarchy, no decoration that delays content.
4. **Honest by layout.** Verdict colours (green/amber/red/grey) appear only on verdicts and rule results. Disclaimers sit next to the thing they qualify, not buried.
5. **Mobile first.** Designed at 375px, then widened. Tap targets ≥ 48px.

## Colours (CSS variables in `src/app/globals.css`)
| Token | Hex | Use |
|---|---|---|
| `--paper` | `#F6F3EA` | page background (warm paper) |
| `--surface` | `#FFFDF8` | cards, inputs |
| `--ink` | `#1B2620` | main text (forest black) |
| `--muted` | `#56625A` | secondary text (5.6:1 on paper) |
| `--line` | `#E2DDCF` | borders, rules |
| `--accent` | `#2F5D62` | **primary**: buttons, links, focus (pine teal, 6.6:1 on paper) |
| `--accent-ink` | `#244A4E` | button hover |
| `--sage` | `#DCE8E2` | **secondary**: tints, chips, contour lines |
| `--forest` | `#1E3A34` | dark bands (closing CTA, footer) |
| `--good` | `#1F7A4D` | verdict/rule pass only |
| `--warn` | `#B7791F` | verdict mixed only |
| `--bad` | `#B42318` | verdict weak / rule fail only |
| `--unknown` | `#6B7280` | need info / rule unknown only |

## Typography
- Headings: **Fraunces** (serif, light legal feel), weights 400–600, one italic accent word allowed in the hero.
- Body/UI: **Inter**, 16–17px, line-height 1.6. Max text width ~640px (≈70 characters).
- Labels: Inter 12–13px, uppercase, letter-spacing 0.08em (the "survey label").
- Scale (px): 13 · 14 · 16 · 18 · 22 · 28 · 36 · 48 · hero `clamp(40px, 7vw, 76px)`.

## Spacing scale
4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 (px). Sections: 64 mobile / 96 desktop. Page gutter: 20 mobile / 32 desktop. Content max width 1120px; reading column 640px.

## Components
- **Button (primary):** `--accent` fill, `--surface` text, min-height 48px, radius 10px, 600 weight. Hover `--accent-ink`. Focus: 3px `--sage` ring + 1px accent outline.
- **Button (secondary/ghost):** transparent, 1px `--line` border, ink text.
- **Text link:** accent, underline offset 3px.
- **Input/select:** `--surface`, 1px `--line`, radius 10px, min-height 48px, label above (14px, 600). Optional fields say "(optional)".
- **Segmented choice** (Yes / No / Not sure): radio buttons styled as pills, keyboard-native.
- **Card:** `--surface`, 1px `--line`, radius 16px, shadow `0 1px 2px rgb(27 38 32 / .04), 0 8px 24px rgb(27 38 32 / .05)`.
- **Section label:** `01 — How it works` in survey-label style above a Fraunces heading.
- **Chip:** `--sage` background, ink text, radius 999px.
- **Check row:** status icon (pass/fail/unknown colour) · title · one-line message · "Rule: <name>" link.
- **Stepper:** 3 dots/labels (Upload · Confirm · Results) at the top of the flow screens.
- **Masthead:** three columns: "How it works" (small caps, left) · wordmark "Claim*Nirnay*" (Fraunces, italic accent on Nirnay, centred) · "About" (small caps, right). Not sticky, no blur, no logo icon. 3px double rule in `--ink` below.
- **Footer:** one quiet row above a 3px double rule: the disclaimer (14px, muted) and two text links (About & limits, Council for Insurance Ombudsmen). No logo repeat, no copyright line.
- **Icons:** one set only: `lucide-react`, stroke 1.75, 20px. Only where they help scanning.

## Motion (Framer Motion), meaningful only
| Moment | Animation |
|---|---|
| Hero contour lines | very slow drift (40 s loop), paused for reduced motion |
| Hero preview card | fades up on load (no looping float) |
| Landing sections | fade up once when scrolled into view (16px, 400 ms) |
| Landing → details | hero fades out; details card slides up (300–400 ms, ease-out) |
| Analysing | checklist lines appear one by one (~600 ms), spinner → tick |
| Verdict | card fades in + settles (scale 0.98 → 1) |
| Rule checks | rows tick in one by one (~150 ms stagger) |
| Past rulings | cards slide up with stagger |
| Reset | smooth scroll to top, results fade out |

Respect `prefers-reduced-motion`: no drift, float, stagger or typewriter.

## Voice of the copy
Plain, calm, second person, like a sensible friend who knows the rules. Short sentences. Say what happens ("Upload rejection letter", "Check my claim"). Never "you will win", never hype words (seamless, unleash, magic). Hedge honestly: "looks challengeable", "may be admissible", "similar past cases". All fixed UI text comes from `docs/FLOW_AND_COPY.md`.

## Avoid
Logo-icon + name + right-aligned nav headers, sticky blurred headers, "© year · tagline" footer lines, em dashes in labels, an icon on every card, looping float animations, particles, 3D, heavy gradients, gradient text, glassmorphism, confetti, emojis in body text, hover-scale on everything, fake logos/testimonials, government emblems or tricolour.
