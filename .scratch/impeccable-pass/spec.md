# Impeccable pass on the Editorial × Spec revamp

Status: ready-for-agent
Branch: `try/editorial-spec` (worktree `/Users/onitsujj/Workspace/Personal/onitsujj-editorial`)
Source: 17 impeccable analysis reports (2026-12-01), grilled with Jose; every recommendation accepted ("yes to all").

## Must keep
- Facts only from PRODUCT.md "Evidence on Hand" + current copy. No invented claims.
- "AI Adoption Lead @ Mandrill Tech" stays in the cover, linked to https://www.mandrill.com.my/.
- 3D lanyard badge stays (static card on phones, reduced motion, no WebGL). Black strap.
- Follow on LinkedIn is the one primary action. One hue (vermilion). Motion budget: cover entrance + 2 pinned moments; every duration/ease from tokens.
- Do not touch `/Users/onitsujj/Workspace/Personal/onitsujj.github.io`. Do not push.

## Process
- Commit 0: baseline commit of the existing uncommitted revamp, as-is, before any change.
- Run `ui-pass` (big work, direction already picked: no direction pick). Project motion tokens win (`editorial.css :root`, `src/js/animations/motion-tokens.js`). Design-director `after` check per step, up to 2 rounds; before/after shots to `~/Downloads/onitsujj-design/impeccable-pass/`.
- Small atomic commits per group below. Record the picks in `design-notes.md` (one dated line).

## 1. Bugs (Q1)
1. Phone: GitHub/Email underline sits ~12px below text. Drop `padding-block: 12px` at `editorial.css` (max-width 520px block); hit area stays via `::before`.
2. Stance scrub ScrollTrigger is created in `document.fonts.ready` outside the `gsap.matchMedia` context (`main.js` ~176), so it survives a desktop→phone resize as a dead pin. Build it inside the context so revert removes it.
3. Cover entrance replays on every breakpoint crossing. Play once.
4. 3D badge chunk loads at page start (~26 ms) instead of after the cover entrance (`coverShown`, `main.js:19-23`). Find the real cause, fix the gate.
5. `__cancelRevealFallback()` runs before `ScrollSmoother.create` (`main.js:41-43`); if create throws the cover stays at opacity 0. Cancel only after setup succeeds (or guard).
6. Lightbox close focus ring 2.73:1. Scope an on-ink focus colour to `.lightbox` (≥3:1).
7. `.mast.is-dark .btn--ink` (editorial.css:134) blocks the hover; add an is-dark hover state.
8. At 2560px the strap runs behind the masthead "Talks" link; keep links legible (strap clear of links or masthead background behind them).
9. R1–R4: screen readers hear the struck vague text as content. Add visually-hidden "Was:" / "Now:" (new `.sr-only` utility).
10. Lightbox: show a message on image load failure; fade image in on load.

## 2. Clean-ups (Q2, Q3)
- `index.html:13` meta description and JSON-LD description (`:342`): "A decade" → "Ten years", in step with visible copy.
- `.btn--ink` 44px min-height on coarse pointers / phones.
- ≤360px: hide `.mast__follow-where` (button reads "Follow"; aria-label keeps full).
- Resize `src/assets/profile.jpg` (1500×2000) to ~750×1000; `public/assets/profile-portrait.jpg` to ~600×800 (WebP if the img tag is updated). Git keeps originals.
- Remove unused `@fontsource` deps: space-grotesk, space-mono, libre-franklin (verify unused first).
- `main.js` `power1.inOut` / `power2.inOut` → tokens from `motion-tokens.js`.
- Undocumented literals: `#fff` → `var(--paper)` or named token, `#2b2822` → named hover token, 14px → `var(--fs-small)`.
- DESIGN.md `ink-3` → `#5c574d`; fix the CSS contrast comment to measured values.
- Underline hover redraw ~785 ms → about `--dur-slow` total.
- `will-change` on the stance word only during the scrub.
- Mono labels: one size, **12px** (`--fs-label: 12px`), replacing 11/12/13px literals.

## 3. Copy (Q4, Q5)
- "Read the spec" → "Read about me"; nav "Approach" → "How I work"; "Invite me to run one" → "Invite me to speak"; principles title "…steer it, not fear it." → "…steer AI, not fear it."; "Read the recap" → "Read the LinkedIn recap".
- Keep P2 "We still use AI…" (live-page wording).

## 4. Layout and look (Q6–Q12)
- Close: remove the cover dek "Your experts, magnified." (`index.html:100`). Close title "magnified." grows to the stance word's size; bigger LinkedIn button; remove dead space (`.close__inner` min-height 100vh → content height).
- Cover: move the job-title byline directly under the h1, body size, ink-2; visible above the fold on phone. Mandrill link kept.
- "Drag the pass" hint appears when the cover entrance ends, not after the intro spin. Phones unchanged.
- About sheet: drop the 8px minor grid layer (keep 40px); strike bars to ink-3; zone letters and title block stay.
- About sheet 721–900px uses the phone (stacked) layout; 901–1080px uses 1fr/1fr.
- Stance: "AI doesn't replace your experts." to `--on-ink-2`. Hairline rule + more top space between stance and principles.
- Add a small revision triangle beside the Rev cell, filled at Rev C.

## 5. Leave as is (Q13)
Three LinkedIn buttons; webinar tile; Mandrill email; no phone nav under 640px; colophon.

## Proof
- `npx vite build` exits 0.
- Viewport shots per wheel step at 1440×900, 1024×768, 768×1024, 390×844, 320×568, 2560×1440; reduced-motion run.
