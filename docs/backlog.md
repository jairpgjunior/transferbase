# Transferbase — backlog por feature (brainstorm, 1 Jan 2027)

Método (Matt Pocock): `grill-with-docs` para clarificar → `to-spec` por feature →
`to-tickets` (tickets pequenos com dependências) → `implement` com `tdd` → `code-review`
→ testes finais + relatório QA. Casos complexos: `prototype` pequeno por feature, branch para validar.
As telas da exploração são a referência visual de cada feature (docs/screens/), não tickets.

## Features (ordem proposta)

0. **Foundation / setup** — Next.js + shadcn, design tokens das telas (Figtree, #17191F, #0B6FC2…),
   testes, CI, deploy Vercel. Sem isto nada anda.
1. **Operator onboarding & brand site** — criar site, subdomínio, marca/logo/cor, landing do operador.
   Telas: operator landing, brand setup. Pergunta grill: um operador = um site? domínio próprio depois?
2. **Routes, pickup points & capacity** — rotas partilhadas, pontos, janelas 10–20min, lugares por partida.
   Tela: route and pickup points. Grill: capacidade por veículo/partida? waitlist?
3. **Traveller booking** — pesquisar rota/data/pickup, reservar, confirmação.
   Telas: book a transfer, booking confirmed. Grill: guest checkout ou conta? dados do viajante?
4. **Payments (Stripe Connect + payment links)** — conta do operador, checkout, link de pagamento rápido.
   Tela: stripe payments. Grill: comissão transferbase? reembolsos quem executa?
5. **Booking management** — alterar/cancelar com políticas (grátis 24h, €5 2–24h, reembolso 48/24h).
   Tela: change booking.
6. **SEO/AEO ranking (core)** — página final do cliente ranquear no Google para o viajante comprar:
   páginas de rota indexáveis, metadata, JSON-LD, sitemap, hreflang, CWV, conteúdo answer-first.
   Depende de 1+2 (páginas reais). Grill: línguas? páginas por rota/destino?
7. **Pickup day & live tracking** — viajante segue motorista, janela ETA, contacto.
   Tela: live driver tracking. Grill: localização real (GPS motorista) ou janela estimada?
8. **Driver operations** — vista do motorista, check-in/no-show, navegação Maps/Waze.
   Grill: login do motorista? offline?
9. **Admin & operational intelligence** — métricas, capacidade, alertas operacionais.
   Depende de 2+3+8 (dados reais).
10. **Driver management & fuel expenses** — submeter despesa, aprovar, pagar, totais.
    Grill: pagamento via Stripe/SEPA/manual registado?
11. **Data & analytics** — Supabase (modelo, RLS, roles: operator/manager/driver/traveller),
    PostHog (funil reserva, SEO→compra). Atravessa todas; modelo inicial com a feature 1–3.

## Regras
- Uma feature de cada vez; entregar pouco a pouco com testes + QA report.
- Protótipo pequeno só da feature, quando complexo; branch + link para validar.
- Ilustrações = placeholders; destinos = imagens públicas alta qualidade (licenciadas em produção).
- Sem tokens em chat; OAuth/fluxo seguro.

## Wayfinder (Matt Pocock)
Usar `wayfinder` para o esforço multi-sessão: um mapa (issue `wayfinder:map`) com
Destination, Notes, Decisions so far, Not yet specified (fog) e Out of scope;
tickets filhos são decisões (research/prototype/grilling/task), não fatias de build.
Resolve-se um ticket da frontier (aberto, sem bloqueios) de cada vez; decisão fechada
entra no mapa numa linha com link. Features acima viram tickets de decisão primeiro
(grilling/research/prototype pequeno), depois to-spec/to-tickets/implement por feature.

## Padrão de dependências/bloqueios (1 Jan 2027)

Toda a issue (decisão wayfinder, task ou implementação) declara, no corpo ou num
comentário canónico ligado do corpo, três secções — nunca omitir, usar `—` se vazio:

```markdown
## Depends on
- #N — o que é preciso dessa issue/decisão (inclui fechadas e dependências externas)
## Blocked by
- #N — subconjunto ainda aberto que impede começar/fechar agora; `—` se nenhum
## Blocks
- #N — issues que só avançam depois desta; `—` se nenhuma
```

Regras:
- **Depends on** = todos os pré-requisitos (fechados, abertos e externos, ex. conta/DNS).
  **Blocked by** = só os abertos que bloqueiam agora. **Blocks** é o inverso, mantido
  nos dois lados: se A está em Blocked by de B, B está em Blocks de A.
- Sem ciclos: se duas features se referem mutuamente, o pré-requisito duro é só numa
  direção (a outra é nota/informação, não bloqueio).
- Labels obrigatórias (uma de cada grupo): `priority:P0|P1|P2`,
  `type:research|prototype|grilling|implementation|task`, e estado `ready` ou `blocked`.
  `blocked` ⇔ Blocked by não vazio; `ready` ⇔ Blocked by vazio (frontier do wayfinder).
  Ao fechar um bloqueador, rever as issues em Blocks: atualizar secções e trocar
  `blocked`→`ready` quando o último bloqueio cai.
- Prioridade: P0 = bloqueia login/lançamento ou pedido explícito do Jair; P1 = caminho
  core v1; P2 = v1 posterior/operacional. Prioridade não desbloqueia nada por si.
- Decisão fechada entra no mapa #7 (Decisions so far) e deixa de bloquear.

### Grafo atual (issues #7–#21, 1 Jan 2027)
```text
#8 operator (fechada) ─┬─> #9 routes ─┬─> #10 booking ─┬─> #15 driver ─┬─> #14 tracking
                       │              │                 │               └─> #17 fuel
                       │              ├─> #13 SEO        ├─> #14 tracking
                       │              └─> #16 admin      └─> #16 admin
                       ├─> #11 payments ─┬─> #12 policies ─> #10 booking
                       │                 ├─> #10, #16, #17
                       └─> #18 data ─────┴─> #16 admin, #17 fuel, #21 PostHog
#19 PR merge (Jair) ─────────────────────> #21 PostHog (identify no login)
#20 Resend SMTP (P0) ────────────────────> login por código OTP (inputs comentados; interim: magic link)
```
Frontier (ready): #9, #11, #18, #20. Blocked: #10, #12, #13, #14, #15, #16, #17, #21.
Detalhe por issue nos comentários de dependências de cada issue (#9–#18, #20, #21).
