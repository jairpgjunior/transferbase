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
carry Project Roadmap #2 fields. GTM sets Priority Order. DEV does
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
| 8 Merge production | DEV merge green, DEV verify | Green CI, QA report | Production link verified | Real flow works production |
| 9 Manual | GTM, DEV | Launched tested feature only | Manual page pt en es | Screenshots desktop mobile, edge cases, last verified date, version |

Fast lane trivial reversible fix skips prototype and architecture. Never
skips QA, GTM client test when user visible, launch audit, or green-check merge rule.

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
- Preview/test links always at the top of the PR (Jair, 2 Jan 2027). PR body
  starts with the By muse role line, then `## Links para testar` before any
  other content: verified Vercel branch preview, exact clickable test route,
  one link per prototype variant A, B and C, and localhost fallback with exact
  port and route. Verify every link returns 200 before declaring ready.

## Manual rule. Issue 67

Manual contains only launched, tested, available features. Prototype,
draft, coming soon, placeholder stays out of public manual.

Each manual page. Audience operator traveller driver. Goal. Step by step.
Expected result. Common errors. Limits. Languages pt en es. Screenshots
desktop and mobile from launched feature. Edge cases tested. Links to
product and production. Last verified date. Version. GTM signs launch
ready checklist per feature before manual entry.

## GitHub Project Roadmap #2. Status, Priority, Order, Stage

Project: https://github.com/users/jairpgjunior/projects/2
Status, Priority, Order and Stage live only in Project fields. Never use
labels for status, priority, order, stage, owner or impact. Labels are
type only: `type:feature|bug|task|epic|research|grilling|prototype`,
colored. Blocked uses GitHub `blocked_by` relationship plus Project
Stage Blocked.

Fields:
- Status: Backlog, Ready, In progress, In review, Done
- Priority: P0, P1, P2. GTM sequencing by user impact.
- Order: 01 Base, 02 Booking, 03 Vender, 04 Pagar, 05 Operar, 06 Gerir
- Stage: Backlog, Prototype, Ready DEV, In DEV, In review, GTM test,
  Blocked, Launched

DEV updates Project item at every change, same moment: prototype starts
Stage Prototype Status In progress; GTM test Stage GTM test; Jair chooses
and architecture validated Stage Ready DEV Status Ready; DEV branch Stage
In DEV Status In progress; PR open Stage In review Status In review;
test fails Stage In DEV; blocked Stage Blocked plus blocked_by; Jair merge
and production verified Stage Launched Status Done, close issue.
GTM owns Priority and Order. DEV never reorders by technical convenience.
Reports link Project, issue and PR and quote current Project fields.
# Workflow Transferbase. Impacto no cliente primeiro

Aprovado pelo Jair, 1 Jan 2027. Nenhuma feature nova começa sem passar as etapas.

| Etapa | Owner | Input | Output | Done |
|---|---|---|---|---|
| 1 Discovery GTM | GTM | Mercado, sites parceiros, dores | Relatório, screenshots, draft spec | Dor e preço reais documentados |
| 2 Layers orient + conceptual model | DEV + GTM | Discovery, dores, objetos do domínio | Bottleneck layer, modelo conceptual objetos relações vocabulário | Conceitos validados antes do protótipo |
| 3 Protótipo e2e | DEV | Exemplo real do mercado | Preview clicável fluxo completo, 3 variantes na dúvida | Jair valida variante |
| 4 Arquitetura + database design | DEV + Jair | Protótipo validado | Diagramas coloridos sequência ER navegação Parte A/B | Jair aprova páginas tabelas campos migration |
| 5 Implementação TDD | DEV | Arquitetura aprovada | Código, testes críticos | Unit lint typecheck build verdes |
| 6 QA checklist | DEV | Preview | Roteiro checklist, cliques reais, consola, desktop mobile, screenshots atuais | CI verde, zero console errors |
| 7 Teste cliente GTM | GTM | Preview | Relatório visão cliente operador e viajante | Críticos corrigidos ou issue priorizada |
| 8 Auditoria launch | DEV | Produto inteiro | Consistência links i18n placeholders feedback footer 404 sitemap | Launch ready mesmo feature pequena |
| 9 Merge e produção | DEV | PR completa, todos os checks verdes | Merge DEV, verificação produção | Produção 200, issue fechada, dependentes desbloqueados |
| 10 Limpeza | DEV | Escolha feita | Protótipo e QA antigos apagados | Sem lixo, só screenshots atuais |

Regras sempre. Sem placeholders de template visíveis. Sem links partidos. Inativo em breve claro. Feedback em toda ação. Copiar, guardar e loading por método. i18n pt-BR en es sem mistura. Seed é GTM. Nada Supabase sem OK do Jair. Backlog por impacto no cliente. P0 bloqueia vender ou reservar. Relationships blocked_by, labels coloridas. Issue em Stage Blocked no Project Roadmap #2 (https://github.com/users/jairpgjunior/projects/2) fica assigned a @jairpgjunior no mesmo passo (Jair, 2 Jan 2027).

## Merge autônomo com checks verdes (Jair, voz 2 Jan 2027)

PR com todos os checks verdes, DEV pode fazer merge por conta própria (Jair, voz 2 Jan 2027). Revalidar checks, conflitos e comentários antes de cada merge. Conflito resolve-se na branch, retesta e só mergeia verde. Depois do merge, verificar produção e atualizar Project Roadmap #2.

## Comentários GitHub. DEV ou GTM (Jair, 2 Jan 2027)

Todo comentário do Muse numa issue ou PR do GitHub começa exatamente, na
primeira linha, com `By muse: DEV` no papel DEV ou `By muse: GTM` no papel
GTM. Sem título, emoji ou texto antes. Depois, linha em branco e o conteúdo.
Vale para QA, status, respostas de review e bloqueio ou desbloqueio.


## Skills de workflow

Layers (`jamiemill/layers-skills`, 9 skills `layers-*` instaladas). Antes de protótipo usar `layers-orient` para achar bottleneck e `layers-conceptual-model` para objetos, relações e vocabulário. Depois conforme bottleneck: domain, user needs, product strategy, interaction flow, surface, observed behaviour.

Database design. Não existe skill Matt Pocock chamada database design no catálogo instalado. Gate obrigatório é `domain-modeling` + `codebase-design` + `grill-with-docs` do Matt Pocock, mais `supabase-postgres-best-practices`. Antes de qualquer migration: modelo conceptual, entidades, relações, cardinalidade, ownership, RLS, índices, ciclo de vida, cenários edge. Diagramas coloridos e validação do Jair antes de aplicar Supabase.

## Identidade auth. Nunca email-only

Toda entidade de utilizador liga a `auth.users` por `user_id uuid references auth.users(id)`. Email é snapshot de contacto, nunca identidade nem chave única de pessoa. Guest pode começar sem conta só se houver caminho de claim ao criar conta e ligar registos pelo email verificado.

Waitlist proposto. `waitlist_entries.user_id` FK auth.users, `email_snapshot`, unique `(departure_id, user_id)`, RLS utilizador vê e cancela as próprias waitlists, operador vê waitlists das suas departures. Ver `docs/proposals/waitlist-auth-identity.md`. Nada aplicado sem validação do Jair.

## Branch depois do merge

Sempre deletar a branch depois do merge (regra Jair, 2 Jan 2027). Usar `gh pr merge --delete-branch` ou deletar remota e local logo após confirmar o merge. Nunca deletar branch de PR aberto ou protótipo ativo. Branches antigas só são limpas com PR merged confirmado e ancestral de `main`.
