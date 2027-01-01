# Transferbase — implementation backlog tickets (índice)

Criados a 1 Jan 2027 a partir de `docs/backlog.md` (features 1–10), `docs/screens/`
e `AGENTS.md`. Wayfinder map: [#7](https://github.com/jairpgjunior/transferbase/issues/7).
Decisões (grilling/research/prototype) **não** são decididas aqui — cada ticket de
implementação fica bloqueado pelo ticket de decisão relevante.
Regras comuns em todos os tickets: telas exatas feature-by-feature, blocks shadcn
primeiro customizados (visual/motion DESIGN.md), prototype pequeno por feature
complexa / 3 opções na dúvida + apagar lixo de protótipo após escolha, i18n
pt-BR default + en, Playwright E2E desktop+mobile antes do preview, relatório QA
no PR com screenshots desktop+mobile, Jair faz merge. Login variante A (magic
link interim + Google); OTP por código bloqueado por #20 (Resend).

## Ordem de implementação

Labels em todos: `priority:P0|P1|P2`, `type:implementation`, `blocked`
(`ready` ⇔ Blocked by vazio, padrão em `docs/backlog.md`). Nenhum está `ready`
agora: #22 aguarda o merge do PR #19 pelo Jair e passa a frontier.

| # | Ticket | Prioridade | Depends on | Blocked by | Estado |
|---|---|---|---|---|---|
| 1 | [#22 [F1] Operator onboarding + brand setup (tela 07)](https://github.com/jairpgjunior/transferbase/issues/22) | P0 | PR #19; decisão #8 fechada | #19 merge pelo Jair (OTP código: #20, não bloqueia) | Blocked → **ready** após merge #19 |
| 2 | [#23 [F1] Site público por subdomínio + domínio próprio + textos/fotos](https://github.com/jairpgjunior/transferbase/issues/23) | P0 | #22; ADR 0001 | #22; ADR (só custom domain) | Blocked; subdomínio ready após #22 |
| 3 | [#24 [F2] Rotas + pickup points + janelas (tela 03)](https://github.com/jairpgjunior/transferbase/issues/24) | P0 | #22, #23 | #9 grilling routes/capacity | Blocked |
| 4 | [#25 [F2] Departures, capacidade e disponibilidade](https://github.com/jairpgjunior/transferbase/issues/25) | P0 | #24 | #9; modelo #18 | Blocked |
| 5 | [#26 [F3] Traveller booking — pesquisa/escolha (telas 02+03)](https://github.com/jairpgjunior/transferbase/issues/26) | P0 | #23, #24, #25 | #10 grilling booking | Blocked |
| 6 | [#27 [F3] Criar booking + confirmação/ticket (tela 04)](https://github.com/jairpgjunior/transferbase/issues/27) | P0 | #26, #25 | #10 (#20 só e-mail branded/OTP) | Blocked |
| 7 | [#28 [F4] Stripe Connect onboarding (tela 08)](https://github.com/jairpgjunior/transferbase/issues/28) | P0 | #22 | #11 research payments; ADR | Blocked |
| 8 | [#29 [F4] Checkout Stripe + webhooks](https://github.com/jairpgjunior/transferbase/issues/29) | P0 | #27, #28 | #11 | Blocked |
| 9 | [#30 [F4] Payment links rápidos](https://github.com/jairpgjunior/transferbase/issues/30) | P1 | #28, #29 | #11; colocação no admin #16 | Blocked |
| 10 | [#31 [F5] Change booking (tela 05) + taxa](https://github.com/jairpgjunior/transferbase/issues/31) | P1 | #27, #25, #29 | #12 grilling políticas | Blocked |
| 11 | [#32 [F5] Cancel booking + reembolsos](https://github.com/jairpgjunior/transferbase/issues/32) | P1 | #27, #29 | #12, #11 | Blocked |
| 12 | [#33 [F6] SEO/AEO core — páginas operador/rota](https://github.com/jairpgjunior/transferbase/issues/33) | P0 core | #23, #24 (fundação pode começar antes de #26) | #13 research SEO | Blocked |
| 13 | [#34 [F7] Pickup day + live tracking (tela 06)](https://github.com/jairpgjunior/transferbase/issues/34) | P1 | #27, #35 | #14 grilling tracking | Blocked |
| 14 | [#35 [F8] Driver operations — check-in/no-show, Maps/Waze](https://github.com/jairpgjunior/transferbase/issues/35) | P1 | #24, #27 | #15 prototype driver ops | Blocked |
| 15 | [#36 [F9] Admin dashboard — métricas/capacidade/alertas](https://github.com/jairpgjunior/transferbase/issues/36) | P1 | #25, #27, #29, #30, #35 | #16 prototype admin | Blocked |
| 16 | [#37 [F10] Driver management + fuel expenses](https://github.com/jairpgjunior/transferbase/issues/37) | P2 | #35, #36, #28 (se Stripe) | #17 grilling fuel | Blocked |

## Por feature

- **F1 Onboarding/brand site:** #22 → #23 (decisão #8 fechada: 1 operador = 1 site, domínio próprio v1, edita marca/textos/fotos)
- **F2 Routes/pickup/capacity:** #24 → #25 (bloqueado #9)
- **F3 Traveller booking:** #26 → #27 (bloqueado #10)
- **F4 Payments + links:** #28 → #29 → #30 (bloqueado #11; #30 também #16 p/ UI admin)
- **F5 Booking management:** #31, #32 (bloqueado #12; #32 também #11)
- **F6 SEO/AEO (core):** #33 (bloqueado #13; depende F1+F2, não espera F3–F5)
- **F7 Live tracking:** #34 (bloqueado #14)
- **F8 Driver ops:** #35 (bloqueado #15)
- **F9 Admin:** #36 (bloqueado #16)
- **F10 Fuel expenses:** #37 (bloqueado #17)

## Transversais (não duplicar)

- #18 [research] Data & analytics — modelo Supabase/RLS/roles; cada ticket aplica `operator_id` + RLS.
- #20 [P0] Resend SMTP — remetente transferbase + OTP 6 dígitos; até lá magic link interim.
- #21 PostHog — métricas/relatório diário; cada ticket só instrumenta os seus eventos sem PII.
- Feature 0 (foundation) e 11 (data/analytics) não viraram tickets novos: foundation está no PR #19, analytics em #18/#21.
