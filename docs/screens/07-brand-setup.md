# 07 — Brand setup (Studio)

Desktop 1280×960. Page bg `#F2F4F5`, ink `#17191F`, Figtree,
padding 28px `clamp(20px,4vw,56px)`, min-height 900px.
Inner column max-width 1120px centred, gap 28px.

## Top bar (flex space-between centre gap 12px)
- Logo: `transfer` + `base` accent, 22px weight 700.
- Tab pills right, flex gap 8px; each height 48px, padding 0 24px,
  radius 24px, weight 700, flex centre:
  - **"Brand"** → this screen, active: ink bg, white text.
  - **"Payments"** → Stripe payments: white bg, ink text.

## Main row (flex gap 28px, align flex-start)
### Form card (flex 1 1 480px, white, radius 28px, padding 28px, column gap 22px)
- Header: H1 **"Make it yours"** 32px weight 600 margin 0;
  sub "Changes show in the preview as you make them." muted, margin 6px 0 0.
- Field pattern: label column gap 8px, label text weight 700.
  Text inputs: height 52px, padding 0 16px, width 100%, 16px ink,
  border 1px solid `#8A919D`, radius 16px.
  - **"Company name"** — text input, default "Vagalume Transfers".
  - **"Web address"** — row flex gap 8px centre: text input flex 1
    (default "vagalume") + suffix text ".transferbase.com" muted weight 400.
    Slug is sanitised live: lowercase, strip everything except `[a-z0-9-]`.
  - **"Logo"** — file input accept `image/*`, min-height 44px, weight 400.
    Reads file as data URL for preview.
  - **"Brand colour"** — row flex gap 12px centre:
    4 swatch buttons 48×48px circles radius 24px, border 4px solid white,
    box-shadow ring `0 0 0 2px` (ink `#17191F` when selected, white otherwise),
    aria-pressed, aria-labels "Blue" `#0B6FC2`, "Teal" `#0F766E`,
    "Terracotta" `#B4460F`, "Violet" `#6D3FC4`. Default Blue.
    Then label "Custom" + native colour input 48×48px, no border/bg,
    value = current accent.
- Note 14px muted: "Every site carries a small “powered by transferbase” tag in the footer."
- Save button: height 56px, pill radius 28px, ink bg, white text, 17px 700,
  border 0. Label **"Save site"**, after save **"Saved ✓"**; any edit resets
  back to "Save site".

### Live phone preview (flex 0 1 340px, height 660px, margin 0 auto)
Phone frame: bg `#F2F4F5`, border 10px solid ink, radius 44px, overflow hidden,
column flex.
- Header row padding 18px 16px 12px, flex gap 10px centre:
  logo image 44×44px radius 22px if uploaded (alt "Your logo"), otherwise
  avatar circle 44px accent bg, on-accent initial letter (first letter of
  company name uppercased, "?" if empty) weight 700.
  Company name beside it, weight 700, live from input.
- Headline padding 0 16px: **"Discover your next escape"** 26px weight 600,
  line-height 1.15.
- `[PLACEHOLDER — destination illustration/photo]` margin 14px 16px, flex 1,
  radius 24px, overflow hidden, relative (Douro SVG scene in original).
  Floating white card absolute left/right/bottom 10px, radius 20px,
  padding 14px, column gap 10px:
  - "OPO → Pinhão" bold.
  - Button-look pill height 44px radius 22px accent bg, on-accent text,
    weight 700, centred: "Book this ride" (non-interactive in preview).
- Footer "powered by **transferbase**" centred 11px muted, padding 8px 0 10px.

All edits update preview immediately (name, initial/logo, accent colour +
on-accent contrast by luminance rule).
