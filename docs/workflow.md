# Transferbase workflow. GTM first, prototype early

Jair, 1 Jan 2027. GTM owns backlog and priority by user impact. DEV works
the conveyor in GTM order. Error found in prototype costs less than error
found after implementation.

## Epics. Order by impact

- E1 [#62](https://github.com/jairpgjunior/transferbase/issues/62) Sell direct booking end to end.
- E2 [#63](https://github.com/jairpgjunior/transferbase/issues/63) Run pickup without repeated WhatsApp.
- E3 [#64](https://github.com/jairpgjunior/transferbase/issues/64) Be found on Google and convert.
- E4 [#65](https://github.com/jairpgjunior/transferbase/issues/65) Manage operation, drivers and money.
- E5 [#66](https://github.com/jairpgjunior/transferbase/issues/66) Launch reliable on every screen.
- Manual [#67](https://github.com/jairpgjunior/transferbase/issues/67) Only launched, tested features.
- Wayfinder [#7](https://github.com/jairpgjunior/transferbase/issues/7) Map, index only.

Features [#54](https://github.com/jairpgjunior/transferbase/issues/54)
[#55](https://github.com/jairpgjunior/transferbase/issues/55)
[#56](https://github.com/jairpgjunior/transferbase/issues/56)
[#57](https://github.com/jairpgjunior/transferbase/issues/57)
[#58](https://github.com/jairpgjunior/transferbase/issues/58)
[#59](https://github.com/jairpgjunior/transferbase/issues/59)
[#60](https://github.com/jairpgjunior/transferbase/issues/60)
[#61](https://github.com/jairpgjunior/transferbase/issues/61)
carry labels owner:gtm, impact, stage, flow:e2e. GTM sets order. DEV does
not reorder by technical convenience.

## Stages. Owner, input, output, done

| Stage | Owner | Input | Output | Done |
|---|---|---|---|---|
| 1 Backlog impact | GTM | Client evidence, audits, roadmap | Epic, feature, priority, impact label | Issue with Depends on, Blocked by, Blocks, relationships, colored labels |
| 2 Prototype e2e early | DEV | Feature issue, real example Rio Ilha Grande | 3 variants, bottom navigation, preview link | Full flow clickable. From, to, date, time, total, states. No placeholder, no dead link |
| 3 GTM client test prototype | GTM | Preview link | Client verdict, screenshots, severity | Critical fixed in prototype, not deferred to implementation |
| 4 Jair chooses | Jair | 3 variants, GTM verdict | Chosen variant | Choice recorded in issue and PR |
| 5 Architecture database design | DEV, Jair validates | Chosen variant | Diagrams colored, ER, sequence SVG, navigation, migration proposal | Jair OK before code or Supabase apply. Auth linked identity, never email only |
| 6 Implement | DEV | Approved architecture | Small vertical slice, TDD | Only chosen variant. Prototype trash deleted same slice |
| 7 QA launch audit | DEV, GTM | Preview | Checklist, E2E clicks, console zero, desktop mobile screenshots | Launch ready. Consistent copy, i18n, currency, feedback states, no broken link |
| 8 Merge production | Jair merge, DEV verify | Green CI, QA report | Production link verified | Real flow works production |
| 9 Manual | GTM, DEV | Launched tested feature only | Manual page pt en es | Screenshots desktop mobile, edge cases, last verified date, version |

Fast lane trivial reversible fix skips prototype and architecture. Never
skips QA, GTM client test when user visible, launch audit, or Jair merge.

## Prototype rules

- Always 3 variants. Navigation fixed at bottom of page.
- End to end first. One feature, whole user flow, real example data.
- Preconfigured operator points only where route points apply. Clicking
  address renders and highlights it on map. Clicking marker selects point.
- Every button gives feedback. Copy link shows copied. Loading per method.
- Validation blocks invalid action. Waitlist never charges today.
- URL encodes selection. Reload restores. Language switch preserves.
- No Em breve, placeholder, dev copy, template token, or 404 link in
  prototype shown to Jair or GTM.
- Delete rejected variants, switcher, prototype routes after final choice
  lands in production slice.

## Architecture and database design

- Layers orient and conceptual model before prototype when product shape
  is unclear.
- Database design gate before migration. Domain modeling, codebase
  design, grill with docs, Supabase Postgres best practices.
- User entity linked to auth.users. Email is snapshot only. Waitlist,
  booking, feedback belong to user_id so user sees own records. RLS own.
- Nothing applied to Supabase without Jair OK. Diagrams in PR colored
  green new, orange changed, red removed, neutral existing. Sequence
  true sequence SVG. Participants specific with reference in parentheses.
  Large diagram split Part A and Part B.
- ADR only implemented decisions.

## QA launch audit

- Double check inconsistencies always. Links, i18n, copy, domain .app,
  price currency, placeholders, inactive states, footer discreet links,
  metadata, 404 localized, auth, loading, session.
- Always launch ready. User arriving tomorrow gets consistent reliable
  product, even one small feature.
- Critical E2E real clicks desktop and mobile. Console zero. Integration
  and contract tests critical flows. Test script checklist with expected
  result. Screenshots current only, old QA images deleted.
- GTM tests as client every preview. DEV sends preview link to GTM chat.
- Seed is GTM task. DEV does not seed client draft. GTM creates test
  operator account, Studio draft, private token link.
- Specific always. What, where, value, next step. PR, issue, preview
  always clickable links.

## Manual rule. Issue 67

Manual contains only launched, tested, available features. Prototype,
draft, coming soon, placeholder stays out of public manual.

Each manual page. Audience operator traveller driver. Goal. Step by step.
Expected result. Common errors. Limits. Languages pt en es. Screenshots
desktop and mobile from launched feature. Edge cases tested. Links to
product and production. Last verified date. Version. GTM signs launch
ready checklist per feature before manual entry.

## Labels. GTM priority, order, status

GTM owns sequencing. Every open issue and PR carries exactly one label from
each group below, with distinct colors. Only exception: wayfinder map
[#7](https://github.com/jairpgjunior/transferbase/issues/7), index only.
`priority:P0|P1|P2` stays severity and impact. `priority:now|next|later`
is GTM sequence, so a P0 can be `next` when its order step comes later.

### Priority. When

| Label | Color | Meaning |
|---|---|---|
| `priority:now` | `#D73A4A` red | Active conveyor. DEV works this first |
| `priority:next` | `#F2994A` orange | Next wave, after now clears or unblocks |
| `priority:later` | `#F2C94C` yellow | After core. No DEV time yet |

### Order. Conveyor sequence

| Label | Color | Step |
|---|---|---|
| `order:01-base` | `#B60205` dark red | Base. Merge, launch, auth, reliability |
| `order:02-booking` | `#D73A4A` red | Booking end to end |
| `order:03-vender` | `#F2994A` orange | Vender. Operator site, SEO, draft |
| `order:04-pagar` | `#FBCA04` yellow | Pagar. Stripe, checkout, ticket |
| `order:05-operar` | `#0E8A16` green | Operar. Pickup, tracking, change, cancel |
| `order:06-gerir` | `#1D76DB` blue | Gerir. Admin, driver, money, feedback |

Within the same priority, lower order number goes first. GTM changes
priority and order. DEV never reorders by technical convenience.

### Status. Where it is now

| Label | Color | Meaning |
|---|---|---|
| `status:backlog` | `#BFDADC` pale blue | Prioritized by GTM, not started |
| `status:prototype` | `#E99695` pink | E2E prototype being built or awaiting choice |
| `status:ready-dev` | `#0E8A16` green | Chosen and architecture validated. Ready for DEV |
| `status:in-dev` | `#FBCA04` yellow | DEV implementing, or fixing failed test |
| `status:gtm-test` | `#0B6FC2` blue | QA or GTM client test on preview |
| `status:in-review` | `#5319E7` purple | PR open, awaiting Jair merge, or merged awaiting production verify |
| `status:blocked` | `#D73A4A` red | Blocked by decision or dependency. Also set `blocked_by` relationship |
| `status:launched` | `#006B75` teal | Merged, production verified, manual eligible. Then close issue |

### DEV updates status at every change

DEV owns status accuracy. Update the issue and its PR in the same moment
as the change, never in a later cleanup:

- Triaged by GTM: `status:backlog`, with priority and order set.
- Prototype starts: `status:prototype`. GTM tests it: `status:gtm-test`.
  Jair chooses and architecture is validated: `status:ready-dev`.
- DEV starts a branch: `status:in-dev`. PR opens: `status:in-review`.
  PR inherits priority, order and status from its linked issue.
- Test change: QA or GTM client test starts, `status:gtm-test`. Test
  fails, back to `status:in-dev`. Test passes and waits for Jair,
  `status:in-review`.
- Block change: decision or dependency blocks it, `status:blocked` plus
  GitHub `blocked_by` relationship and Blocked by section. Unblocked,
  move to the real next status the same day.
- Merge change: Jair merges, keep `status:in-review` until production is
  verified, then `status:launched`, close the issue, manual entry allowed.
- Reports link issue and PR and quote the current status label. A stale
  status label is a workflow bug, fix it before reporting.
