# 02 — Book a transfer (traveller search)

Mobile 390×844, column flex, background `#F2F4F5`, ink `#17191F`, Figtree,
overflow hidden. Accent = operator brand colour (default `#0B6FC2`), on-accent
text by luminance rule (see README).

## Header image band (height 178px, relative, overflow hidden)
`[PLACEHOLDER — destination illustration/photo, full-bleed]` Original: flat SVG
Douro scene (sky `#2F86E0`→`#BFE2F7`, hills `#7FA79A`/`#4E7D3E`/`#35632F`,
terraces `#A8C96A`, river `#3F93B8`, white house, roof `#C4552D`) + picture slot.
- Operator chip, absolute top/left 16px: white pill radius 24px,
  padding 5px 16px 5px 5px, flex gap 8px centre. Avatar circle 34px accent bg,
  on-accent "V" weight 700; "Vagalume Transfers" 14px 700.
- **"My trip"** link → booking confirmed, absolute top/right 16px: white pill,
  height 44px, padding 0 16px, radius 22px, 14px 700.

## Sheet (margin-top -34px overlapping band, flex 1, bg `#F2F4F5`,
radius `28px 28px 0 0`, padding 18px 16px 0, column gap 12px)
- H1 margin 0 4px, 25px/1.15, weight 600, letter-spacing -0.02em:
  **"Book your transfer fast for your next escape"**

- From/To card: white, radius 22px, relative.
  - Label block padding 8px 64px 8px 16px: caption "From" 12px muted;
    select full width height 28px, border 0, transparent bg, 16px 700 ink.
    Options (value): `Porto Airport (OPO)` (opo), `Porto city centre` (porto),
    `Pinhão, Douro` (pinhao).
  - Hairline divider: margin 0 16px, height 1px, `#E1E5E9`.
  - Same label block: caption "To", same select/options.
  - Swap button: absolute right 12px, top 50% (vertically centred on divider),
    44×44px circle radius 22px, bg ink `#17191F`, white swap icon (SVG 24px),
    aria-label "Swap origin and destination".
  - Behaviour: default from=opo, to=pinhao. Choosing a value equal to the other
    side swaps them (never from==to). Swap button exchanges. Any change resets
    pickup point and time selection to first.

- Day row: label flex space-between centre, height 52px, white, radius 22px,
  padding 0 16px. Left "Day" 14px muted. Right: native date input, height 44px,
  border 0, transparent, 16px 700. Default date 2027-06-12.

- Pickup point: caption "Pickup point" 13px muted, margin 0 4px 6px.
  Row of 2 pill buttons flex 1 each, gap 8px, min-height 44px, padding 4px 10px,
  radius 22px, 13px 700, aria-pressed. Selected: bg ink, white text.
  Unselected: white bg, ink text. Options depend on From:
  opo → "Arrivals, door B", "Metro entrance";
  porto → "São Bento", "Campanhã";
  pinhao → "Railway station", "River pier".
  Selecting point index 1 shifts all pickup windows +10 minutes.

- Pickup times: caption "Pickup times" 13px muted margin 0 4px, column gap 6px.
  3 option buttons: height 52px, white, radius 26px, padding 0 18px,
  flex space-between centre, 16px, border 2px solid (accent if selected,
  white if not), aria-pressed. Left: window bold; right: "arrive ~HH:MM"
  13px muted. Window = start (+10min if 2nd pickup point) to start+15min.
  Schedules by From (start → arrive):
  opo: 08:30→11:00, 10:30→13:00, 14:00→16:30.
  porto: 09:00→11:00, 11:00→13:00, 14:30→16:30.
  pinhao: 09:30→12:00, 15:00→17:30, 18:00→20:30.
  Default selected: first point, first time.

- CTA **"Book this transfer"** → route screen: height 56px, pill radius 28px,
  accent bg, on-accent text, 17px 700, centred.
- Footer: "powered by **transferbase**" centred 11px muted, padding 8px 0 10px.
