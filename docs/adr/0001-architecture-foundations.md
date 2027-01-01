# ADR 0001 — Fundações de arquitetura

- **Estado:** Proposto — **validar com o Jair** · **Data:** 2027-01-01 · **Risco:** Alto

## Contexto
SaaS para operadores de transfers: um operador = um site com a sua marca
(subdomínio + domínio próprio na v1, edita textos/fotos), reservas de rotas
partilhadas com janelas de pickup, Stripe para a conta do operador, página do
cliente a ranquear no Google para o viajante comprar. Primeiro mercado: Brasil
(pt-BR default). Features futuras: admin, motorista/check-in, despesas.

## Decisão
1. **Next.js (App Router) + shadcn/ui na Vercel** — SSR/SSG para SEO, preview por branch.
2. **Supabase** — Postgres + Auth + Storage (fotos) + RLS por operador. **Região: Europa eu-west-1 fica** (decisão Jair, 1 Jan 2027 — não recriar em São Paulo).
3. **Multi-tenancy**: `operator_id` em tudo; site resolvido por host
   (subdomínio ou domínio próprio verificado via DNS na Vercel).
4. **Modelo de negócio: subscrição SaaS, sem comissão por transação**
   (decisão Jair, 1 Jan 2027). Dinheiro das reservas vai direto para a conta
   Stripe do operador; a Transferbase ajuda a gerir essa conta (onboarding
   guiado, estado/KYC, payouts, payment links, webhooks) — sem application
   fee, o que resolve o bloqueio de comissão Stripe BR para entidade fora do
   Brasil. Receita = subscrição do operador à Transferbase.
5. **i18n pt-BR primeiro** (next-intl, default sem prefixo, `/en`), hreflang completo.
6. **SEO core**: páginas públicas do operador/rota indexáveis, JSON-LD, sitemap, CWV.
7. **Login facilitado** (Jair, 1 Jan 2027): SÓ código de validação OTP de 6
   dígitos por e-mail e Google OAuth — sem e-mail+senha, sem telefone na UI.
   Keys salvas na Vercel e Google adicionado pelo Jair (testar). SMS adiado
   (provider tem custo); helper de identificador mantido para futuro.

⚠️ **Decisões arriscadas a validar:** domínio próprio na v1 (DNS/SSL/suporte),
gestão da conta Stripe do operador (reembolsos, KYC), RLS como fronteira de tenant.

## Diagramas
Legenda: 🟩 novo · 🟨 alterado · 🟥 removido · ⬜ existente.

### Sequência — viajante reserva e paga
```mermaid
sequenceDiagram
  actor V as Viajante
  actor O as Operador
  participant G as Google
  participant Web as Next.js/Vercel (site do cliente)
  participant DB as Supabase (bookings)
  participant S as Stripe Connect
  participant PH as PostHog
  V->>G: pesquisa "transfer aeroporto douro"
  G-->>V: página do operador (SEO)
  V->>Web: escolhe rota/data/janela
  Web->>DB: verifica capacidade (departures)
  V->>Web: confirma reserva
  Web->>S: checkout (conta do operador)
  S-->>Web: pagamento confirmado (webhook)
  Web->>DB: booking = paid
  Web->>PH: evento booking_completed
  Web-->>O: nova reserva no admin
```

### Sequência — operador cria site com domínio próprio
```mermaid
sequenceDiagram
  actor O as Operador
  participant Web as Next.js/Vercel
  participant Auth as Supabase Auth
  participant DB as Supabase (operators/sites)
  participant DNS as DNS do operador
  O->>Web: login /login (OTP e-mail ou Google)
  Web->>Auth: signInWithOtp / signInWithOAuth(google)
  Auth-->>O: código de 6 dígitos (e-mail)
  O->>Web: código
  Web->>Auth: verifyOtp
  O->>Web: marca, textos, fotos, domínio
  Web->>DB: guarda site (operator_id)
  O->>DNS: registo CNAME/TXT de verificação
  Web-->>O: domínio ativo + SSL
```

### Base de dados (ER)
```mermaid
erDiagram
  OPERATORS ||--|| SITES : "tem um"
  OPERATORS ||--o{ ROUTES : opera
  OPERATORS ||--o{ DRIVERS : emprega
  ROUTES ||--o{ PICKUP_POINTS : tem
  ROUTES ||--o{ DEPARTURES : agenda
  DEPARTURES ||--o{ BOOKINGS : recebe
  BOOKINGS ||--o{ PASSENGERS : inclui
  DRIVERS ||--o{ FUEL_EXPENSES : submete
  OPERATORS ||--o{ PAYMENT_LINKS : gera
  OPERATORS {
    uuid id
    text name
    text stripe_account_id
  }
  SITES {
    uuid id
    uuid operator_id
    text subdomain
    text custom_domain
    jsonb brand
    jsonb content_i18n
  }
  ROUTES {
    uuid id
    uuid operator_id
    text origin
    text destination
    int price_cents
  }
  PICKUP_POINTS {
    uuid id
    uuid route_id
    text name
    int window_start_min
    int window_end_min
  }
  DEPARTURES {
    uuid id
    uuid route_id
    date day
    int capacity
    uuid driver_id
  }
  BOOKINGS {
    uuid id
    uuid departure_id
    text code
    text status
    int total_cents
  }
  PASSENGERS {
    uuid id
    uuid booking_id
    text name
    text checkin_status
  }
  DRIVERS {
    uuid id
    uuid operator_id
    text name
  }
  FUEL_EXPENSES {
    uuid id
    uuid driver_id
    int amount_cents
    text status
  }
  PAYMENT_LINKS {
    uuid id
    uuid operator_id
    text stripe_url
    int amount_cents
  }
```

### Fluxo de navegação (páginas → secções → componentes)
```mermaid
flowchart TD
  L["/ Landing do operador"]:::changed --> B["/book Reservar"]:::new
  L --> LG["/login Entrar"]:::new
  B --> R["/route Rota e pickups"]:::new
  R --> C["Confirmação"]:::new
  C --> T["Tracking ao vivo"]:::new
  LG --> A["Admin: métricas/capacidade"]:::new
  LG --> D["Motorista: check-in + Maps/Waze"]:::new
  A --> P["Gerar link de pagamento"]:::new
  D --> E["Despesas de combustível"]:::new
  L -.-> X["Protótipo monolítico"]:::removed
  classDef new fill:#C8E6C9,stroke:#2E7D32,color:#17191F
  classDef changed fill:#FFF3CD,stroke:#B58900,color:#17191F
  classDef removed fill:#F8D7DA,stroke:#B02A37,color:#17191F
```

## Consequências
- SEO e previews fortes; custo: complexidade multi-tenant desde o dia 1.
- RLS mal feita = fuga entre operadores: testes de isolamento obrigatórios.
- Domínio próprio implica suporte DNS; gestão Stripe implica KYC do operador.

## Riscos e mitigação
| Risco | Impacto | Mitigação |
|---|---|---|
| Fuga de dados entre operadores | Alto | RLS + testes por tenant |
| Domínio próprio bloqueia onboarding | Médio | Subdomínio funciona sem domínio |
| Páginas do cliente não ranqueiam | Alto | SEO/AEO desde a fundação, medir no PostHog |
| Reembolso Stripe mal definido | Médio | Políticas #12 antes de implementar; sem comissão (subscrição SaaS) |

## Validação
- [ ] Jair viu este ADR e aprovou as decisões arriscadas
- [ ] Preview Vercel da fatia validado
