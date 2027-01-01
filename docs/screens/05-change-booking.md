# 05 — Change booking

Mobile 390×844, column flex, background `#F2F4F5`, ink `#17191F`, Figtree.
Accent default `#0B6FC2`.

## Header (flex gap 12px, padding 16px 20px, align centre)
- Back link → booking confirmed: white circle 48×48px radius 24px, ink back
  arrow, aria-label "Back".
- H1 **"Change booking"** 22px weight 600 margin 0.

## Current booking summary (column gap 10px, padding 0 20px)
Info cards: white, radius 20px, padding 12px 16px; caption 12px muted,
value 16px weight 700.
- Full width: "Route" → "Porto Airport → Pinhão"
- Grid 2 columns gap 10px:
  - "Date" → "Sat, 12 Jun"
  - "Travellers" → "2 adults"
(These are display-only in the exploration, not editable inputs.)

## New pickup window
- H2 **"New pickup window"** 18px weight 600, margin 12px 0 2px.
- 3 option buttons: height 64px, white, radius 32px (pill), padding 0 20px,
  flex space-between centre, 17px, border 2px solid (accent if selected,
  white if not), aria-pressed. Left window bold, right note 14px muted:
  1. "08:30–08:45" — "Current"
  2. "10:30–10:45" — "Seats left"  ← default selected in exploration
  3. "14:00–14:15" — "Seats left"
  Tapping selects (single-select).

## Save (padding 0 20px)
- Note centred 14px muted: "No price difference"
- **"Save changes"** → booking confirmed: height 56px, pill radius 28px,
  accent bg, on-accent text, 17px 700, centred.

Footer: "powered by **transferbase**" centred 11px muted, padding 8px 0 10px.
No cancel-booking action on this screen in the exploration.
