# 06 — Live driver tracking (pickup day)

Mobile 390×844, column flex, background `#F2F4F5`, ink `#17191F`, Figtree.
Accent default `#0B6FC2`.

## Map area (top, height 520px, full width, flex none)
`[PLACEHOLDER — live map]` bg `#E4ECEA`. Original SVG map (viewBox
`0 -90 380 440`): river `#A7D2E3`, route line with driver dot, stop labels
"OPO", "Porto", "Amarante", "Pinhão".
- Back link → booking confirmed, absolute top/left 20px: white circle 48×48px
  radius 24px, ink back arrow, shadow `0 4px 14px rgba(23,25,31,.15)`,
  aria-label "Back".

## Sheet (flex 1, white, radius `28px 28px 0 0`, padding 20px 20px 0,
column gap 12px, overlaps map bottom)
- Status block: caption "Your driver is on the way" 14px muted;
  H1 **"08:34–08:44"** 36px weight 700, margin 2px 0 0. (ETA window, not a countdown.)
- Driver card: bg `#F2F4F5`, radius 24px, padding 10px, flex gap 12px centre.
  Avatar circle 48px white bg, ink "R" weight 700. Name "Rui" weight 700;
  sub "White van · AA-00-AA" 13px muted.
- Meet line 14px: "Meet at " + bold "Arrivals, exit door B".
- Action grid 2 columns gap 10px, buttons height 52px radius 26px,
  16px weight 700, border 0:
  - **"Message"** — ink bg `#17191F`, white text.
  - **"Call Rui"** — accent bg, on-accent text.
  (No handlers in exploration — wire to tel:/message in implementation.)
- Footer: "powered by **transferbase**" centred 11px muted, padding 8px 0 10px.

Static screen (only accent prop); live position/ETA updates are implementation
behaviour beyond the exploration.
