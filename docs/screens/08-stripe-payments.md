# 08 — Stripe payments

Desktop 1280×960. Page bg `#F2F4F5`, ink `#17191F`, Figtree,
padding 28px `clamp(20px,4vw,56px)`, min-height 900px.
Inner column max-width 1120px centred, gap 28px.

## Top bar (flex space-between centre gap 12px)
- Logo: `transfer` + `base` accent `#0B6FC2`, 22px weight 700.
- Tab pills right, flex gap 8px; height 48px, padding 0 24px, radius 24px, 700:
  - **"Brand"** → brand setup: white bg, ink text.
  - **"Payments"** → this screen, active: ink bg, white text.

## Card (width 100%, max-width 640px, margin 0 auto, white, radius 28px,
padding 28px, column gap 22px)
- Header: H1 **"Get paid with Stripe"** 32px weight 600 margin 0;
  sub margin 8px 0 0, muted, line-height 1.5:
  "Traveller payments go to your company’s own Stripe account."
- 3 steps, each flex gap 14px: number badge 32×32px circle radius 16px,
  bg `#F2F4F5`, weight 700, centred, flex none; then title bold, detail
  14px muted margin-top 2px:
  1. **"Create or connect your account"** — "You continue on Stripe’s secure pages."
  2. **"Verify your business"** — "Stripe asks for company and bank details.
     transferbase doesn’t collect them here."
  3. **"Start selling"** — "Your booking site can take payments once Stripe approves."

## States
- Not connected (default): column gap 10px, two full-width buttons:
  - **"Create Stripe account"** height 56px, pill radius 28px, accent
    `#0B6FC2` bg, white text, 17px 700, border 0.
  - **"I already have one"** height 52px, pill radius 26px, white bg,
    border 2px solid ink, ink text, 16px 700.
  In exploration both just flip to connected demo state; in implementation
  both start Stripe Connect onboarding (create vs existing account).
- Connected (demo): success panel role=status, bg `#E3F4EA`, radius 20px,
  padding 18px, column gap 6px:
  - **"Stripe connected (demo)"** bold.
  - "Your site is ready to take payments." 14px.
  - "Reset demo" text button: align flex-start, min-height 44px, no bg/border,
    underline, ink, weight 700 → back to not-connected state.
    (Demo-only affordance; real state comes from Stripe account status.)
