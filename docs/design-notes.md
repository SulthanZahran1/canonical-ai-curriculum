# Design notes

Mode: **light slop / polish mode**. The curriculum structure, 20 lessons, five labs, and 14-slide deck stay intact. This pass aligns the site and deck to the shared `labs.zahranm.dev` visual system, removes remaining template tells, and adds the film surface.

## Unslop audit

Each sign found before the polish pass, paired with where it lived:

- Off-theme blue accent (`#1d4ed8`, `#1e40af`, `#eff6ff`, `#172554`, `#93c5fd`) instead of the shared `labs.zahranm.dev` magenta system (`#d6157f`): `site/site.css`, `site/assets/mark.svg`, `presentation/styles.css`.
- Mark bar inconsistency: fourth bar accented in blue while fifth bar was narrow and dark instead of five clean ascending bars with the last bar accented in magenta: `site/assets/mark.svg`, `presentation/styles.css` (`.brand-bars`).
- Generic system font stack (`-apple-system`, `Inter`) without loading the shared `Sora` and `JetBrains Mono` typefaces: `site/index.html`, `site/site.css`, `presentation/index.html`, `presentation/styles.css`.
- Uppercase tracked kickers and panel labels (`FREE PRIMARY-SOURCE LEARNING REPOSITORY`, `FOUR-LESSON SEQUENCES`, `THE PROBLEM`, `LAB 01 TRACE`, `TERMINAL`): `site/index.html`, `presentation/index.html`.
- Bold `700` display and card headings competing with size hierarchy instead of calmer `500` weight matching `labs.css`: `site/site.css`, `presentation/styles.css`.
- Negative letter spacing applied to small text (`14px` to `16px` `.brand`, `.step-card h3`, drawer `h3`): `site/site.css`, `presentation/styles.css`.
- Faux-italic `<em>` styling in `Sora` (which has no italic face loaded) on deck source citations: `presentation/index.html`.
- Body and description text dipping below `14px` (`.req-item span` and `.loop-node span` at `13.5px`): `site/site.css`, `presentation/styles.css`.
- Arbitrary off-grid spacing values (`62px`, `54px`, `42px`, `30px`, `22px`, `18px`, `14px`, `11px`, `10px`, `9px`, `6px`, `3px`) and mismatched `960px` / `1120px` container widths instead of the 4px scale and `1160px` max width: `site/site.css`, `presentation/styles.css`.
- Square or tight `4px` button/panel corners detached from the `labs.zahranm.dev` `14px` radius system and nested radius math: `site/site.css`, `presentation/styles.css`.
- Inline `style` overrides on drawer and overview headers instead of stylesheet rules: `presentation/index.html`.
- Plain text keyboard shortcut hints in the deck footer rather than quiet `<kbd>` keycaps: `presentation/index.html`, `presentation/styles.css`.
- Wordy hero lead repeating "free, primary-source" and listing all five pillars directly above the five-pillar section, and redundant copy in the "Twenty lessons" band without a clear visual next-step cue: `site/index.html`.
- Missing film surface on site hero, `#film` section, footer, deck cover, and `README.md`: `site/index.html`, `presentation/index.html`, `README.md`.

## Direction

- **Product:** A free, primary-source AI systems curriculum for working software engineers, with 20 lessons, five small Python labs, and a Socratic tutor.
- **Character:** Exact, calm, a little archival.
- **World:** A field guide and lab notebook: paper, ink, one annotation color.
- **Moments:** The five-pillar map, the 20-lesson index, the tutor loop.
- **Signature:** A magenta rule and numbered margin (`01` to `05`) that marks the next action.

## What changed in each pass

1. **Spacing:** Snapped margins, paddings, gaps, and bar heights to the 4px grid (`4, 8, 12, 16, 20, 24, 32, 48, 64`). Aligned container max width to `--max: 1160px` across site and deck, with balanced section rhythm and comfortable mobile stacking.
2. **Color:** Adopted the exact `labs.zahranm.dev` palette tokens (`--paper: #fcfcfb`, `--panel: #f4f4f5`, `--panel-2: #ececef`, `--ink: #09090b`, `--muted: #46464d`, `--line: #e4e4e7`, `--accent: #d6157f`, `--accent-soft: #fbe7f2`). Replaced every hard-coded blue in the site, SVG mark, and deck. On dark slides, introduced `--accent-dark: #f472b6` via a single `--accent-fg` role so small accent type, rules, and progress maintain over 6.8:1 contrast.
3. **Icons:** Updated `site/assets/mark.svg` and the deck `.brand-bars` mark to five ascending vertical bars in `#09090b` with the fifth bar accented in `#d6157f` (and `#f472b6` on dark slides). No emojis or decorative icons added.
4. **Copy:** Tightened the site hero lead to two short sentences keeping the primary-source claim and audience ("working software engineers"). Clarified the "Twenty lessons" band as the next step with one action. Converted all uppercase kickers and panel labels to sentence case while preserving technical acronyms and exact lab/lesson terminology. Added the verbatim film caption and `README.md` film section.
5. **Type:** Loaded Google Fonts `Sora` (400, 500, 600) and `JetBrains Mono` (400, 500, 600) with system fallbacks in both `site/index.html` and `presentation/index.html`. Lowered headings to weight `500` so hierarchy comes from size and contrast. Removed negative tracking on text `<= 16px`, neutralized faux-italics, enforced `tabular-nums` on figures, and kept all body copy at `>= 14px` on desktop and mobile.
6. **Layout:** Kept every section, order, 20-lesson link structure, and 14-slide count. Added the responsive 16:9 `#film` section between `#lessons` and `#how-it-works`, the `Watch the film` secondary action in the hero and deck cover, and `Film` in the site footer. Verified reading-order stacking at mobile widths (`<= 780px` and `<= 500px`).
7. **Details:** Applied the shared `--radius: 14px` to panels, the lesson next-step card, the video shell, and deck drawers, with nested `10px` button radii and `6px` control/code radii. Added the signature `3px` magenta left rule on the "Twenty lessons" next-step band and deck captions. Styled deck keyboard hints as subtle `<kbd>` keycaps. Moved inline header styles into `presentation/styles.css`.
8. **Visuals:** Kept the chrome quiet with zero gradients, glows, colored shadows, or decorative filler. Framed the upcoming film cleanly in a responsive 16:9 `.video-shell` with poster support and credit link.
9. **Motion:** Kept transitions restricted to `color`, `background-color`, `border-color`, and `width` (deck progress) with one calm ease-out curve (`cubic-bezier(0.22, 1, 0.36, 1)`) and respected `prefers-reduced-motion: reduce`.

---

Design audit: unslop by Damir Sokolovsky, CC BY 4.0.
