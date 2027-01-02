# Transferbase

SaaS para operadores de transfers turísticos: site de reservas próprio com a
marca do operador (subdomínio + domínio próprio), pagamentos Stripe para a
conta do operador, rotas partilhadas com pontos de pickup e janelas de
10–20 min, reserva/alteração/cancelamento pelo viajante e tracking do
motorista ao vivo. SEO das páginas dos operadores é capacidade core.

Stack: Next.js (App Router) + React + TypeScript, shadcn/ui + Tailwind,
Supabase (Postgres/Auth/Storage), PostHog, deploy Vercel. i18n: pt-BR
(default), en (`/en`), es (`/es`).

## Começar

```bash
npm install
npm run dev        # http://localhost:3000
npm run test       # Vitest
npm run test:e2e   # Playwright desktop + mobile
npm run lint && npm run typecheck && npm run build
```

Env: ver `.env.example` (Supabase URL + publishable key; sem env a app não
crasha e o login avisa). Nunca commitar segredos.

## Workflow

- Backlog por feature no GitHub (não por tela); mapa wayfinder na issue #7.
  Features: onboarding/marca → site/domínio → rotas/pickups/capacidade →
  booking → pagamentos → gestão de reservas → SEO → tracking → motorista →
  admin → despesas de combustível → dados/analytics.
- Toda a issue declara Depends on / Blocked by / Blocks + labels de
  prioridade/tipo/estado (`ready`/`blocked`); só se trabalha a frontier.
- Intake de bugs/feedback: GitHub, feedback PostHog na plataforma e chat
  viram issue classificada (bug/chore/feature, prioridade, bloqueios).
  Bug reproduz-se primeiro (Playwright, mocks de rede).
- **Sem dependência de preview Vercel (previews esgotados, 1 Jan 2027).**
  Validação é local-first: unit/lint/typecheck/build verdes, dev server em
  `http://localhost:3000`, gate E2E Playwright desktop+mobile em localhost
  (build+start local) e screenshots desktop+mobile do dev server localhost. GTM testa como cliente no
  clone `~/workspace/transferbase-gtm/repo`, também em localhost.
- PR só abre depois desse gate local completo e do relatório QA pronto;
  depois de aberto, CI verde antes de declarar pronto. PR com todos os checks verdes, DEV pode fazer merge por conta própria (Jair, voz 2 Jan 2027). Revalidar checks, conflitos e comentários antes de cada merge. Conflito resolve-se na branch, retesta e só mergeia verde. Depois do merge, verificar produção e atualizar Project Roadmap #2.
- Decisões importantes/arriscadas: ADR visual em `docs/adr/`.
  Regras completas de trabalho em `AGENTS.md`; design em `DESIGN.md`.
- Dores, delight, validação com clientes e priorização: `docs/roadmap.md`.
- PR com todos os checks verdes, DEV pode fazer merge por conta própria (Jair, voz 2 Jan 2027). Revalidar checks, conflitos e comentários antes de cada merge. Conflito resolve-se na branch, retesta e só mergeia verde. Depois do merge, verificar produção e atualizar Project Roadmap #2.
