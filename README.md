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
- Intake de bugs/feedback: comentários Vercel, feedback PostHog na
  plataforma e chat viram issue classificada (bug/chore/feature, prioridade,
  bloqueios). Bug reproduz-se primeiro (Playwright, mocks de rede).
- Antes de entregar preview: Playwright E2E + unit/lint/typecheck/build
  verdes e relatório QA no PR com screenshots desktop+mobile.
- Decisões importantes/arriscadas: ADR visual em `docs/adr/`.
  Regras completas de trabalho em `AGENTS.md`; design em `DESIGN.md`.
- Dores, delight, validação com clientes e priorização: `docs/roadmap.md`.
- Jair faz merge dos PRs.
