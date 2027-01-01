# Transferbase — screen specs (source of truth)

Extracted 1 Jan 2027 from Jair's exploration file `transferbase.html` (bundled export,
8 boards). Each board's template HTML (inline styles + component logic) was decoded
mechanically; copy, sizes, colours and behaviour below are transcribed from that
template, not redesigned. Implement feature by feature, in board order, exactly as
specified. Where Jair said illustrations become placeholders for now, the spec marks
`[PLACEHOLDER]` — keep the same box size/radius, grey placeholder, no invented art.
Destination photos come later from high-quality public image banks.

## Implementation order (= board order)

1. [01-operator-landing.md](01-operator-landing.md) — desktop 1280×1690
2. [02-book-a-transfer.md](02-book-a-transfer.md) — mobile 390×844
3. [03-route-and-pickup-points.md](03-route-and-pickup-points.md) — mobile 390×844
4. [04-booking-confirmed.md](04-booking-confirmed.md) — mobile 390×844
5. [05-change-booking.md](05-change-booking.md) — mobile 390×844
6. [06-live-driver-tracking.md](06-live-driver-tracking.md) — mobile 390×844
7. [07-brand-setup.md](07-brand-setup.md) — desktop 1280×960
8. [08-stripe-payments.md](08-stripe-payments.md) — desktop 1280×960

Flow links in the exploration: landing → Studio (brand setup) / Search (book);
book → Route → Ticket (booking confirmed) → Live / Change; brand ↔ payments tabs;
booking confirmed bottom nav: Home (Search) / My trip (Ticket, active) / Track (Live).

## Shared design tokens (all boards)

- Font: **Figtree** (Google Fonts, weights 400/500/600/700), fallback sans-serif.
  Headings weight 600, tight letter-spacing (-0.02em / -0.025em hero); UI text and
  buttons weight 700; body 400. Buttons/inputs inherit font; buttons cursor:pointer.
- Ink: `#17191F` (text, dark buttons, phone frames). Muted text: `#555C69`.
  Page background: `#F2F4F5`. Card background: `#FFFFFF`.
  Accent (default brand colour): `#0B6FC2`. Link hover: `#0B6FC2`, links no underline.
  Hairline/skeleton grey: `#E1E5E9`. Input border: `#8A919D`.
  Pale blue panel: `#E6EEF4`. Map background: `#E4ECEA`. Success panel: `#E3F4EA`.
- Brand colour options: Blue `#0B6FC2`, Teal `#0F766E`, Terracotta `#B4460F`,
  Violet `#6D3FC4`, plus custom colour picker. Text on accent is computed by
  luminance: `#17191F` if relative luminance > 0.18, else `#FFFFFF`.
- Radius language: pill buttons (radius = height/2: 56px→28, 52→26, 48→24, 44→22),
  cards 20–28px, big landing cards 36px, sheet top corners `28px 28px 0 0`,
  inputs 16px, avatars fully round.
- Shadows are rare: floating highlight cards on landing
  `0 18px 40px rgba(23,25,31,.18)`; live-tracking back button
  `0 4px 14px rgba(23,25,31,.15)`. Everything else flat on `#F2F4F5`.
- Primary CTA: height 56px, pill, accent background, white/on-accent text,
  17px weight 700, centred. Secondary: white pill 52px, ink text, weight 700
  (Stripe screen adds 2px ink border). Dark CTA: ink pill, white text.
- Footer on traveller screens: centred 11px muted `powered by` + bold
  `transferbase`, padding 8px 0 10px.
- Mobile boards are designed at exactly 390×844, column flex, overflow hidden,
  content padded 16–20px sides. Desktop boards: max-width 1120–1136px centred,
  side padding `clamp(20px,4–5vw,56–72px)`.
- Example operator everywhere: **Vagalume Transfers**, initial avatar "V",
  route Porto Airport (OPO) → Pinhão, Douro, price €76, driver Rui,
  white van plate AA-00-AA, booking VG-0000.
