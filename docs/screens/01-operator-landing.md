# 01 — Operator landing (transferbase landing)

Desktop board 1280×1690. Page: background `#F2F4F5`, ink `#17191F`, Figtree,
padding `0 clamp(20px,5vw,72px) 48px`, min-height 1060px. Inner column
max-width 1136px, centred, flex column, gap 40px.

## Nav (padding-top 24px, space-between, wrap, gap 12px)
- Logo left: `transfer` + `base` in accent `#0B6FC2`, 26px, weight 700.
- Right: dark pill link **"Create your site"** → brand setup. Height 48px,
  padding 0 24px, radius 24px, background `#17191F`, white, weight 700.

## Hero (flex wrap, gap 48px, align centre)
Left column flex 1 1 440px, column gap 24px:
- H1: **"Book 2x more trips with half the support and operation work"**
  `clamp(42px,5.6vw,68px)`, line-height 1.05, letter-spacing -0.025em, weight 600.
- Paragraph 20px/1.5, muted `#555C69`, max-width 480px:
  "Your own booking site for tourism transfers. Your brand, your Stripe account,
  ready for any phone."
- Button row (wrap, gap 12px), both height 56px, padding 0 28px, radius 28px, weight 700:
  - **"Create your site"** → brand setup; accent `#0B6FC2`, white text.
  - **"Try the traveller view"** → book a transfer; white background, ink text.

Right: `[PLACEHOLDER — hero illustration]` flex 1 1 360px, height 520px,
radius 36px, overflow hidden. Original was a flat SVG coast scene (sky gradient
`#2F86E0`→`#BFE2F7`, sea `#1E8FB5`, sand `#D9A566`/`#F0DCB0`, green `#5C8A45`)
with a picture slot over it — replace with placeholder/destination photo, same box.
- Floating white card over it: absolute left/right/bottom 20px, radius 24px,
  padding 18px 20px. Line 1: "Your driver is on the way" 13px muted.
  Line 2: **"08:34–08:44"** 28px weight 700.

## Feature cards grid
Grid `repeat(auto-fit,minmax(min(100%,460px),1fr))`, gap 24px → 2×2 on desktop.
Each card: white, radius 36px, overflow hidden, column. Header padding
32px 32px 24px: H2 32px/1.1 letter-spacing -0.02em weight 600; paragraph
17px/1.5 muted, margin-top 10px. Below, a 340px-tall visual panel
`[PLACEHOLDER — phone mock]` background `#E6EEF4`, padding 32px 40px 0,
containing a phone frame: max-width 340px, height 340px, background `#F2F4F5`,
border 8px solid `#17191F` (no bottom border), radius `40px 40px 0 0`,
padding 22px 18px, column gap 16px, skeleton bars `#E1E5E9`.
Inside each phone, one highlighted white card: border 3px solid accent,
radius 24px, shadow `0 18px 40px rgba(23,25,31,.18)`, padding 18px 20px,
margin 0 -20px (bleeds wider than phone content), z-index 1.

1. **"Your brand"** — "Your logo and colours, with a discreet “powered by transferbase”."
   Highlight card: avatar circle 48px accent bg, white "V" 20px 700, beside
   "Vagalume Transfers" 18px 700; below, 4 colour swatches 40px circles
   (`#0B6FC2` selected with ring `0 0 0 2px #17191F`, `#0F766E`, `#B4460F`,
   `#6D3FC4`; each 3px white border, ring `0 0 0 2px #fff`), gap 12px.
   Skeleton bars below: 70%×22px, 48%×22px, block 90px radius 20px.
2. **"Clear pickups"** — "Routes, meeting points and 10–20 minute time windows."
   Skeleton bar 45%×18px on top. Highlight card: **"08:30–08:45"** 32px 700;
   "Porto Airport" 17px 700 margin-top 6px; "Arrivals, exit door B" 14px muted.
   Below: 3 skeleton stop rows (dot 14px, two bars 55%/35%, time bar 64px).
3. **"Paid to you"** — "Create a Stripe account and receive payments from travellers."
   Skeleton block 64px radius 20px + bar 60%×18px. Highlight card:
   "Booking paid" 14px muted; **"€76"** 40px 700 line-height 1.2;
   "Goes to your Stripe account" 15px 700 accent. Two skeleton pill bars 44px.
4. **"Fewer calls"** — "Travellers change bookings and follow the driver live."
   `[PLACEHOLDER — mini map]` 96px tall, radius 20px, bg `#DFE8E6`, accent route
   line + dot. Highlight card: "Your driver is on the way" 14px muted;
   **"08:34–08:44"** 36px 700; "Rui · White van · AA-00-AA" 14px muted.
   Skeleton bar 55%×12px + pill bar 44px.

No other sections, no footer on this board. Static (no component state).
