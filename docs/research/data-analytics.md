# Research — Data & analytics: Supabase + PostHog (ticket #18)

Data: 1 Jan 2027. Recomendações apenas; nenhuma decisão de produto tomada.
Contexto: multi-tenant (um operador = um site, domínio próprio), rotas
partilhadas/pickup points, reserva/alteração/cancelamento, pagamentos,
tracking/check-in do motorista, admin, despesas de combustível. Mercado BR.

## TL;DR / recomendação

1. **Supabase é a fonte de verdade transacional** (Postgres + RLS), projeto em
   **`sa-east-1` (São Paulo)** — região não muda depois sem migração. PostHog é
   analytics de comportamento, nunca fonte de verdade de reservas/dinheiro.
2. **RLS por membership, não só por claim:** utilizador pode pertencer a vários
   operadores (dono, manager, motorista) e viajante pode ser guest. Policies
   verificam `operator_members`; JWT claim de tenant sozinho parte com
   multi-operador e fica stale ao revogar acesso.
3. **PostHog com privacidade LGPD por defeito:** consentimento antes de
   analytics/replay não necessários, replay com masking total e desligado em
   checkout/gestão/tracking/admin, identify só com UUID (sem email/nome/CPF).
   PostHog Cloud só tem US/EU (sem BR) — transferência internacional a declarar.
4. Relatório diário = queries SQL/materialized views no Supabase (negócio) +
   PostHog HogQL/MCP **read-only** (comportamento), com definições de métricas
   versionadas. MCP com escrita só com aprovação humana.

## Supabase: schema multi-tenant (esboço)

Convenções: `operator_id` (= tenant) em toda a tabela de domínio, dinheiro em
centavos (`*_cents` + `currency`), timestamps `timestamptz` UTC com timezone do
operador para apresentação, soft-delete só onde fizer sentido, `created_at/
updated_at` + audit log por trigger nas tabelas sensíveis.

- **Tenancy/identidade:** `operators` (slug, nome, timezone, moeda, locale
  default), `operator_domains` (subdomínio/domínio próprio, estado de
  verificação, canonical), `operator_sites` (marca, textos, fotos, SEO),
  `profiles` (1:1 auth.users), `operator_members` (operator_id, user_id,
  role: owner/manager/driver, estado), `drivers` (perfil operacional).
- **Catálogo:** `routes` (origem/destino, slug SEO, duração, preço base,
  estado publicado), `pickup_points` (route_id, nome, geo, ordem, janela
  offset min), `departures`/horários (route_id, starts_at, veículo,
  capacidade), `vehicles`, `pricing_rules`/`cancellation_policies`.
- **Reservas:** `bookings` (operator_id, departure_id, pickup_point_id,
  viajante contacto, lugares, estado: pending_payment/confirmed/changed/
  cancelled/no_show/completed, preço snapshot), `booking_events` (histórico),
  `payments` (provider, provider_ref, estado, application_fee_cents,
  refund refs — provider-agnóstico, ver #11), `payment_links`.
  Capacidade: reserva de lugares transacional (lock na departure ou constraint)
  para nunca vender além da capacidade; expiração de `pending_payment` liberta.
- **Operação:** `driver_assignments`, `checkins` (booking, estado, ts, geo
  opcional), `driver_locations` (série temporal curta, retenção/partição —
  não guardar histórico GPS infinito), `fuel_expenses` (driver, valor, foto
  recibo em Storage, estado aprovação/pagamento).
- **Plataforma:** `webhook_events` (idempotência por provider+event_id),
  `audit_log`, `consents` (LGPD: finalidade, versão, ts), `daily_metrics`
  (materialized/agregados por operador/dia).

### RLS e acesso
- RLS **ativado em todas** as tabelas; policy padrão: membro ativo do operador
  com role suficiente (`using` + `with check` com o mesmo predicado — só
  `using` deixa escrever para outro tenant). Helper `security definer`
  estável + índices em `operator_id` e FKs para performance das policies.
- Público (anon): `select` apenas de sites/rotas/pickup publicados do tenant
  resolvido pelo domínio. Nada de bookings/payments para anon.
- Viajante guest: sem acesso direto a tabelas; operações via server actions/
  RPC com token de reserva assinado e expiração (ver/alterar/cancelar a sua).
  Viajante com conta: policies por `auth.uid() = traveller_user_id`.
- Motorista: só departures atribuídas e check-ins dessas; sem preços/comissões.
- `service_role` só no servidor (webhooks, jobs), sempre com filtro
  `operator_id` explícito — bypassa RLS, é o maior risco de leak cross-tenant.
- Testes de RLS obrigatórios (tenant A não lê/escreve B; driver não vê
  financeiro; anon não vê reservas) na suite, ao nível da BD.
- Storage: buckets privados para recibos/documentos com policies por operador;
  fotos públicas de destino/operador em bucket público com paths por tenant.
- Auth hooks/claims podem acelerar (roles no JWT), mas membership na BD é a
  autoridade; revogação tem de ter efeito imediato nas policies.

## PostHog: eventos, identify, erros, replay

### Taxonomia (nomes estáveis, propriedades sem PII)
- Aquisição/SEO: `$pageview` (com `operator_id`, `route_slug`, locale,
  referrer/UTM), `route_viewed`, `search_performed` (origem/destino/data,
  `results_count` — pesquisas sem resultado são ouro), `departure_selected`.
- Funil reserva: `booking_started`, `pickup_selected`, `checkout_started`
  (método: pix/cartão/boleto), `payment_succeeded/failed` (server-side, sem
  dados de cartão), `booking_confirmed`, `booking_changed/cancelled`
  (antecedência, taxa aplicada).
- Operador/admin: `operator_onboarded`, `route_published`, `domain_connected`,
  `payment_link_created`, `dashboard_viewed`; motorista: `checkin_done`,
  `no_show_marked`, `fuel_expense_submitted/approved`.
- Grupos: `group('operator', operator_id)` para análise B2B por operador;
  identify apenas pós-login com UUID interno e propriedades não sensíveis
  (role, locale). Nunca email, nome, telefone, CPF/CNPJ, morada, geo precisa.
- Server-side events (pagamento, cancelamento, webhook) via posthog-node a
  partir do backend — funil não depende só do browser/adblock.

### Erros e replay com LGPD
- Error tracking ligado a replay, com scrubbing de URLs (tokens de reserva/
  tracking fora), sem bodies de pedidos com PII.
- Replay: `maskAllInputs` + mascarar texto (`maskTextSelector: '*'` ou
  seletivo), `ph-no-capture` em dados de viajante, **desligado** em checkout,
  pagamento, gerir reserva, tracking ao vivo e admin com PII; sampling baixo
  (ex.: sessões com erro/funil) em vez de gravar tudo.
- LGPD/ANPD: analytics/replay são cookies não necessários ⇒ consentimento é a
  base mais apropriada (banner com rejeitar no 1.º nível, categorias off por
  defeito, revogação fácil); antes do consentimento, no máximo medição
  agregada/cookieless sem perfil. Registar consentimento em `consents`.
- Residência: PostHog Cloud US (Virgínia) ou EU (Frankfurt), **sem região BR**
  — escolher EU por defeito, declarar transferência internacional na política
  de privacidade e DPA. Free tier generoso (1M eventos/mês, 5k replays web);
  identified events custam mais que anonymous — outro motivo para identify tardio.

## Relatório diário e métricas
- Pipeline: job diário (cron Vercel/Supabase) → agregados SQL em
  `daily_metrics` (reservas, GMV, take-rate, cancelamentos/no-show, ocupação
  por departure, rotas top, pesquisas sem resultado) + PostHog (funil
  SEO→reserva, conversão por rota/operador/locale, fontes/UTM, erros top).
  Relatório para Jair/operadores a partir de definições versionadas no repo
  (SQL/HogQL), não de cliques manuais no dashboard.
- **Trending:** rotas/destinos com crescimento de pesquisas e reservas (7d vs
  28d), pesquisas sem resultado (demanda não atendida = novas rotas).
- **Patterns:** antecedência de reserva, dia/hora de pico, pickup points com
  mais no-show/atraso, método de pagamento por ticket (Pix vs cartão),
  cancelamento por antecedência.
- **Power users:** operadores com mais reservas/rotas ativas e uso de admin;
  viajantes recorrentes (sem expor PII no relatório).
- **Pain points:** queda do funil por passo, rage/dead clicks, erros por
  página/tenant, tempo até primeira reserva do operador, onboarding parado
  (domínio/KYC por concluir).
- Alertas: erro novo em checkout, conversão a cair, webhook de pagamento a
  falhar, departure sobrelotada — antes do relatório diário, não só nele.

## MCP self-drive (Supabase + PostHog)
- PostHog MCP oficial: trends/funnels/retention/HogQL, insights/dashboards,
  error tracking, replay, flags — leitura e escrita. Supabase MCP scoped ao
  projeto, read-only por defeito (regra já no AGENTS.md).
- Guardrails: agentes leem e propõem; escrita (flags, dashboards, migrations,
  dados) só com aprovação; tratar conteúdo de eventos/replays como não
  confiável (prompt injection); nunca colar tokens em chat — OAuth/fluxo seguro.
- Uso diário: agente gera o relatório, tria erros novos, sugere experiências;
  decisões de produto continuam do Jair.

## Riscos
- Leak cross-tenant via `service_role` sem filtro ou policy só com `using`.
- GPS/tracking e replay são os dados mais sensíveis (LGPD): retenção curta,
  masking, consentimento e acesso por role, ou não recolher.
- PostHog fora do Brasil + identify com PII = exposição desnecessária.
- Métricas sem definição única (GMV bruto/líquido, conversão) geram relatórios
  que ninguém confia; versionar definições.
- Região Supabase errada no arranque = migração dolorosa depois.

## Perguntas abertas (máx. 3)
1. Confirmas Supabase em São Paulo (`sa-east-1`) e PostHog Cloud EU, mesmo sem
   residência BR no PostHog?
2. Viajante reserva como guest (token por email/WhatsApp) ou com conta
   obrigatória? Isto muda RLS, identify e funil.
3. Replay de sessões entra na v1 (com masking+consentimento) ou fica só
   analytics + error tracking até haver volume?

## Fontes
- Supabase regiões: https://supabase.com/docs/guides/platform/regions
- PostHog EU/residência/preços: https://posthog.com/blog/posthog-cloud-eu
- PostHog controlo de recolha/masking: https://posthog.com/docs/privacy/data-collection
- PostHog MCP: https://posthog.com/docs/model-context-protocol
- Cookies/LGPD (guia ANPD): https://www.concedo.com.br/guias/cookies-e-lgpd-guia-da-anpd
- RLS multi-tenant (padrões): https://bozapps.co.uk/insights/multi-tenant-supabase-uk-b2b-saas
