---
name: Jose Gayondato
description: A printed magazine profile whose About section is an engineering drawing sheet ("Editorial × Spec").
colors:
  paper: "#f1ede4"
  paper-2: "#e7e1d3"
  ink: "#15130f"
  ink-2: "#4a463e"
  ink-3: "#5c574d"
  rule: "rgba(21, 19, 15, 0.16)"
  rule-strong: "rgba(21, 19, 15, 0.42)"
  on-ink: "#efe9dc"
  on-ink-2: "#b4ad9f"
  rule-ink: "rgba(239, 233, 220, 0.16)"
  signal: "#c23b22"
  signal-press: "#a5311c"
  signal-on-ink: "#e8573b"
typography:
  display:
    fontFamily: "Instrument Serif, Iowan Old Style, Georgia, serif"
    fontSize: "clamp(52px, 8.4vw, 132px)"
    fontWeight: 400
    lineHeight: 0.9
    letterSpacing: "-0.022em"
  headline:
    fontFamily: "Instrument Serif, Georgia, serif"
    fontSize: "clamp(32px, 3.6vw, 56px)"
    fontWeight: 400
    lineHeight: 1.02
  body:
    fontFamily: "Inter Tight, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "12px"
    letterSpacing: "0.06em"
rounded:
  sm: "2px"
spacing:
  base: "4px"
  scale: "4 8 12 16 24 32 48 64 96 144"
motion:
  ease-out: "cubic-bezier(0.22, 1, 0.36, 1)"
  ease-in-out: "cubic-bezier(0.65, 0, 0.35, 1)"
  ease-signature: "cubic-bezier(0.16, 0.84, 0.3, 1.06)"
  dur-fast: "160ms"
  dur-base: "240ms"
  dur-slow: "420ms"
---

# Design: Editorial × Spec

Source of truth for values: `src/css/editorial.css` `:root` and `src/js/animations/motion-tokens.js`.

## World

A printed profile of a practitioner. Paper spreads (cover, talks) alternate with ink spreads
(stance, principles, close, colophon). The About section is a drawing sheet: grid paper, a sheet
frame with zone letters, a title block, dimension lines. The sheet language (R1–R4, P1–P4 refs,
title-block colophon) is the page's own vocabulary; keep it to measurement and references, never
as decoration.

## Rules

- **One colour.** Vermilion is the only hue: the primary action, dimensions, the italic accent word.
  On ink use `signal-on-ink`. No violet, no gradients, no glows.
- **Type.** Instrument Serif for display and headings (roman; italic for the accent word and
  principle names). Inter Tight for body and UI. JetBrains Mono only for sheet labels, refs and
  dimensions, and the phone section links in the masthead. No eyebrows above headings.
- **One main action.** Every filled button goes to LinkedIn (`btn--signal`, `btn--ink` in the
  masthead). Everything else is a text link with the drawn underline. One exception: the
  lightbox Close takes an ink fill, because it sits on a photo and must read on any image; it
  is a dialog control, not an action.
- **The press pass.** The live 3D lanyard badge (ink card, vermilion strap) is the cover's only
  image on desktop; phones, reduced motion and no-WebGL get the static card.
- **Motion.** One cover entrance (headline lines rise from a mask), then two authored moments,
  each pinned in its own section: the spec sheet resolving, and "magnifies" growing on one
  baseline. No fade-in on scroll elsewhere, no parallax, no tilt. Reduced motion and phones get
  the final states as stills. Every duration and ease comes from the tokens.
- **Edges.** All content sits on `.wrap` (max 1328px, edge clamp(20px, 4vw, 56px)); rules and
  borders sit inside it.
