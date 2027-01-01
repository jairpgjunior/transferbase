# 04 — Booking confirmed (ticket / My trip)

Mobile 390×844, column flex, background `#F2F4F5`, ink `#17191F`, Figtree.
Accent default `#0B6FC2`.

## Header (flex gap 12px, padding 16px 20px, align centre)
- Back link → route screen: white circle 48×48px radius 24px, ink back arrow,
  aria-label "Back".
- H1 **"You’re going!"** 22px weight 600 margin 0.

## Ticket card (margin 0 20px, white, radius 28px, padding 8px)
- `[PLACEHOLDER — destination illustration/photo]` height 170px, radius 22px,
  overflow hidden (same Douro SVG scene + picture slot in original).
- Body: column gap 14px, padding 14px 12px 10px.
  - Route title **"OPO → Pinhão"** 24px weight 600.
  - Detail grid: 2 columns `repeat(2,minmax(0,1fr))`, gap 12px.
    Each cell: caption 12px muted, value weight 700.
    - "Date" → "Sat, 12 Jun"
    - "Pickup window" → "08:30–08:45"
    - "Meet at" → "Arrivals, door B"
    - "Booking" → "VG-0000 · paid"

## Actions (column gap 10px, margin 16px 20px 0)
- **"Preview pickup day"** → live tracking: height 56px, pill radius 28px,
  accent bg, on-accent text, 17px 700, centred.
- **"Change booking"** → change booking: height 52px, pill radius 26px,
  white bg, ink text, weight 700, centred.

Spacer flex 1 pushes bottom nav down.

## Bottom nav (floating dark pill)
Margin 0 48px, height 64px, bg ink `#17191F`, radius 32px, padding 0 6px,
flex space-between centre. Three icon links 52×52px radius 26px, centred icon:
- Home → book a transfer, transparent bg, white icon, aria-label "Home".
- My trip → this screen, **active**: accent bg, on-accent icon, aria-label "My trip".
- Track driver → live tracking, transparent bg, white icon, aria-label "Track driver".
Icons are 24px line SVGs (home / ticket / location-pin style).

Footer: "powered by **transferbase**" centred 11px muted, padding 8px 0 10px.
Static screen (only accent prop).
