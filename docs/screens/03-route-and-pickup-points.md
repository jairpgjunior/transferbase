# 03 — Route and pickup points

Mobile 390×844, column flex, background `#F2F4F5`, ink `#17191F`, Figtree.
Accent default `#0B6FC2`.

## Header image band (height 168px, relative, overflow hidden)
`[PLACEHOLDER — destination illustration/photo, full-bleed]` (same Douro SVG
scene as screen 02, picture slot over it).
- Back link → book a transfer, absolute top/left 20px: white circle 48×48px
  radius 24px, ink back-arrow icon (SVG 24px), aria-label "Back".

## Sheet (flex 1, white bg, radius `28px 28px 0 0`, padding 16px 20px 0,
column gap 12px; overlaps band bottom edge as in template)
- Title block: H1 **"Pinhão, Douro"** 26px weight 600 margin 0;
  subtitle "Shared transfer from Porto Airport" 13px muted.
- `[PLACEHOLDER — route map]` radius 20px overflow hidden, height 100px,
  bg `#E4ECEA`. Original SVG map: river `#A7D2E3`, route line, 4 stop dots
  labelled "OPO", "Porto", "Amarante", "Pinhão" (11px ink).

## Stop timeline (4 rows)
Row: flex gap 12px, height 44px (last 38px). Left rail column centre:
dot 14×14px radius 7px, border 3px solid accent; first dot filled accent,
others white fill; below dot a 2px vertical line `#E1E5E9` flex 1 (not on last).
Right content flex 1: line 1 flex space-between gap 8px, 15px — stop name bold,
window weight 600; line 2 detail 12px muted.
1. **Porto Airport** — 08:30–08:45 — "Arrivals, exit door B"
2. **São Bento** — 09:00–09:15 — "Main entrance"
3. **Amarante** — 09:55–10:10 — "São Gonçalo bridge"
4. **Pinhão** — 11:00–11:20 — "Railway station drop-off"

## Changes & cancellation card
Bg `#F2F4F5`, radius 20px, padding 12px 16px 8px, 13px, line-height 1.35.
H2 "Changes & cancellation" 15px 700 margin 0 0 6px.
Definition rows: flex space-between gap 12px, padding 6px 0; term muted,
value weight 700 right-aligned:
- "Change time or date" → "Free until 24 h before"
- "Change 2–24 h before" → "€5 fee"
- "Under 2 h before" → "No changes"
- "Cancel" → "Full refund until 48 h;" / "50% until 24 h; then none" (2 lines)
- "On the day" → "Be there 5 min early;" / "driver waits 10 min" (2 lines)

## CTA + footer
- **"Book this ride · €76"** → booking confirmed: height 56px, pill radius 28px,
  accent bg, on-accent text, 17px 700, centred.
- Footer "powered by **transferbase**" centred 11px muted, padding 8px 0 10px.

Static screen (only accent prop). No price breakdown, no passenger selector here.
