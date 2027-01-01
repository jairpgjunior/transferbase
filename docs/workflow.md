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
| 9 Merge e produção | Jair + DEV | PR completa | Merge Jair, verificação produção | Produção 200, issue fechada, dependentes desbloqueados |
| 10 Limpeza | DEV | Escolha feita | Protótipo e QA antigos apagados | Sem lixo, só screenshots atuais |

Regras sempre. Sem placeholders de template visíveis. Sem links partidos. Inativo em breve claro. Feedback em toda ação. Copiar, guardar e loading por método. i18n pt-BR en es sem mistura. Seed é GTM. Nada Supabase sem OK do Jair. Backlog por impacto no cliente. P0 bloqueia vender ou reservar. Relationships blocked_by, labels coloridas.


## Skills de workflow

Layers (`jamiemill/layers-skills`, 9 skills `layers-*` instaladas). Antes de protótipo usar `layers-orient` para achar bottleneck e `layers-conceptual-model` para objetos, relações e vocabulário. Depois conforme bottleneck: domain, user needs, product strategy, interaction flow, surface, observed behaviour.

Database design. Não existe skill Matt Pocock chamada database design no catálogo instalado. Gate obrigatório é `domain-modeling` + `codebase-design` + `grill-with-docs` do Matt Pocock, mais `supabase-postgres-best-practices`. Antes de qualquer migration: modelo conceptual, entidades, relações, cardinalidade, ownership, RLS, índices, ciclo de vida, cenários edge. Diagramas coloridos e validação do Jair antes de aplicar Supabase.

## Identidade auth. Nunca email-only

Toda entidade de utilizador liga a `auth.users` por `user_id uuid references auth.users(id)`. Email é snapshot de contacto, nunca identidade nem chave única de pessoa. Guest pode começar sem conta só se houver caminho de claim ao criar conta e ligar registos pelo email verificado.

Waitlist proposto. `waitlist_entries.user_id` FK auth.users, `email_snapshot`, unique `(departure_id, user_id)`, RLS utilizador vê e cancela as próprias waitlists, operador vê waitlists das suas departures. Ver `docs/proposals/waitlist-auth-identity.md`. Nada aplicado sem validação do Jair.
