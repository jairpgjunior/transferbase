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
