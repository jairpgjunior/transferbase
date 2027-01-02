# Protótipo — Admin dashboard & operational intelligence (#16)

> **Prep apenas (1 Jan 2027).** Sem build final, sem escolha de variante.
> Fontes: issue #16, backlog por feature (AGENTS.md/README), `AGENTS.md`, `DESIGN.md`,
> `docs/screens/` (01 landing, 03 rota/pickups, 07 brand, 08 Stripe).
> Não existe board de admin na exploração — esta spec nasce do pedido do Jair:
> métricas-chave, capacidade, inteligência operacional e gerar link de
> pagamento rápido. Backlog: depende de rotas/capacidade + reservas + driver ops.

## Pergunta que o protótipo responde

O operador, em <10s ao abrir, sabe: **quanto vendeu, que partidas estão
cheias/vazias hoje e amanhã, o que precisa de ação agora** — e gera um link
de pagamento em <30s sem sair do dashboard?

## Spec da tela

### Layout (desktop-first, 1280; máx. ~1120–1280px, fundo `#F2F4F5`)

1. **Topo:** `Logo` (`components/logo.tsx`, nunca wordmark solto) + operador
   (avatar "V" + "Vagalume Transfers") + seletor de período (Hoje / 7 dias /
   30 dias, pills) + ação primária pill accent **"Gerar link de pagamento"**.
2. **KPI row (4 cards brancos, radius 20–28px):** Receita (período, Δ vs
   anterior), Reservas, Ocupação média %, Ticket médio. Secundários em linha
   fina: cancelamentos/no-shows, pagamentos pendentes/falhados.
   Um só accent `#0B6FC2`, escasso; Δ positivo/negativo sem inventar cor de
   marca nova (success panel `#E3F4EA` da exploração; negativo = ink + ícone).
3. **Capacidade por partida (bloco principal):** tabela/lista por
   rota + janela (ex.: OPO → Pinhão 08:30–08:45): lugares vendidos/total,
   barra de progresso, lugares restantes, motorista/veículo, estado
   (aberta / quase cheia / cheia / partida). Filtro por dia e rota; ordena
   por hora. Cheia ≠ erro: badge neutro; quase vazia perto da hora = alerta.
4. **Inteligência operacional / exceções (coluna ou faixa):** fila ordenada
   por severidade, cada item com ação: pickup em risco/atraso, motorista sem
   check-in a X min da janela, partida quase vazia, pagamento falhado/
   pendente, reserva alterada/cancelada hoje, despesa de combustível por
   aprovar (vem de #17 — só leitura/contagem aqui). Sem alertas = estado
   calmo explícito, não espaço vazio.
5. **Gráfico simples:** receita ou reservas por dia (período), 1 série,
   accent; sem dashboard de vaidade. Opcional no protótipo se atrasar A/B/C.
6. **Link de pagamento rápido (dialog/sheet):** valor (€, pré-preenchido
   €76 no mock), descrição/rota+data opcional, validade opcional →
   **Gerar** → link mock + **Copiar** (feedback "Copiado ✓", spring
   micro-recompensa) + partilhar (WhatsApp/e-mail só como botões mock).
   Estados: a gerar (disabled+texto), gerado, copiado, expirado, pago.
   **Protótipo nunca cria link Stripe real** (depende de #11).

### Componentes — blocks prontos primeiro (AGENTS.md), sempre customizados

| Candidato | Uso | Link |
|---|---|---|
| `dashboard-01` (sidebar + section cards + chart + data table) | Base da variante A; **não** usar cru: tokens Figtree/ink/accent, radii pill, copy pt-BR/en | https://ui.shadcn.com/blocks/dashboard#dashboard-01 |
| `sidebar-01` / `sidebar-07` (agrupada / colapsa a ícones) | Nav admin se A vencer; comparar com top-nav pills de 07/08 | https://ui.shadcn.com/blocks/sidebar |
| Blocks index (charts/tables) | Chart de receita, padrões de tabela | https://ui.shadcn.com/blocks |
| Primitivos shadcn a adicionar: `card`, `table`, `badge`, `tabs`, `dialog`/`sheet`, `skeleton`, `alert`, `progress`, `avatar`, `separator`, `input`, `select`, `sonner` | KPIs, capacidade, exceções, link de pagamento, estados | via `npx shadcn@latest add <nome>` (registry do projeto: `components.json`, style `base-nova`; já existem `badge/button/card/field/input/label/separator`) |

Motion: `tb-rise` stagger 60–120ms nos cards, hover lift −4px só em cards
clicáveis, `tb-press` no CTA, skeleton `tb-skeleton`; `prefers-reduced-motion`
desliga tudo. Alvos ≥48px. i18n: toda a copy nasce em `messages/pt-BR.json`
(default) **e** `messages/en.json`; números/moeda por locale (€76).

### Dados necessários / mock do protótipo

Fixture única partilhada pelas 3 variantes (mesmos números, só muda layout/
mood), a partir da exploração: Vagalume Transfers; OPO → Pinhão €76;
motorista Rui, carrinha branca AA-00-AA; janelas 08:30–08:45 / 10:30–10:45 /
14:00–14:15; paragens OPO → São Bento → Amarante → Pinhão (screen 03).
Acrescentar só o mínimo inventado e marcado como mock: capacidade por
partida (ex.: 8 lugares), vendidos/restantes, receita/reservas do período,
2–3 exceções (pagamento pendente, partida quase vazia, check-in em falta),
1 despesa de combustível pendente (#17). Entidades reais a confirmar em
#18: `operator`, `route`, `departure` (rota+data+janela+capacidade),
`booking`, `payment/payment_link`, `driver`, `vehicle`, `alert/event`.

### Estados

- **Loading:** skeleton de KPI row + linhas de capacidade (shimmer), sem
  layout shift; CTA de link desativado até dados mínimos.
- **Vazio (operador novo/sem reservas):** KPIs a zero com explicação curta +
  próximo passo (criar rota / partilhar site / gerar link), capacidade
  "sem partidas neste dia" com CTA; nunca gráfico vazio sem texto.
- **Erro:** falha de rede/Supabase → `alert` com retry, dados anteriores
  marcados como desatualizados (hora da última atualização visível);
  gerar link falha → erro no dialog, valor/descrição preservados, retry.
- **Permissões:** sessão expirada → login; role sem acesso admin (driver/
  traveller, #18) → mensagem clara, sem vazar dados de outro operador (RLS).
- **Limites:** muitas partidas → paginação/scroll com filtro; valor de link
  inválido (0/negativo/texto) → validação inline, nada é gerado.

### Mobile (390×844)

Admin é desktop-first, mas tem de funcionar no telemóvel do operador:
KPI row vira grelha 2×2, capacidade vira cards empilhados (sem tabela com
scroll horizontal), exceções antes do gráfico, CTA "Gerar link" sticky no
fundo (regra DESIGN.md), dialog vira sheet de ecrã quase inteiro.

## 3 opções de protótipo (quando desbloqueado)

Mesma fixture e interações; variantes comparáveis no mesmo localhost
(ex.: `/prototype/admin?variant=a|b|c` + switcher removível), branch
`prototype/admin-dashboard`, link GitHub + screenshots desktop/mobile do localhost para o Jair
escolher. Só depois da escolha a vencedora vira final e o chrome do
protótipo (variantes rejeitadas, switcher) é apagado na mesma fatia.

- **A — Ops control (denso, claro):** `dashboard-01` adaptado: sidebar,
  KPI row, tabela de capacidade, exceções à direita. Mood: ferramenta de
  trabalho calma, máxima informação por ecrã. Risco: parecer SaaS genérico
  se a customização de marca falhar.
- **B — Hoje primeiro (Airbnb calmo):** top-nav em pills como brand/
  payments (07/08), timeline das partidas de hoje em cards grandes com
  barras de capacidade, KPIs compactos no topo, card sticky de link de
  pagamento. Mood: whitespace generoso, foto de destino (placeholder/
  banco público) como faixa. Risco: métricas históricas ficam secundárias.
- **C — Exceções primeiro (dark command):** fundo ink `#17191F`, fila de
  exceções como herói, KPIs e capacidade compactos, mapa placeholder
  `#E4ECEA` com partidas. Mood: centro de operações noturno, "o que arde
  agora". Risco: contraste/dark fora do resto do produto; validar legibilidade.

## Aceitação / QA / E2E / screenshots

- Protótipo: 3 variantes com a mesma fixture, switcher, pt-BR + en,
  desktop + mobile, estados loading/vazio/erro demonstráveis (toggle mock
  ou query param removível), link de pagamento 100% mock (zero chamadas
  Stripe/Supabase reais em teste; rede mockada como em `e2e/smoke.spec.ts`).
- Antes de abrir PR/entregar ao Jair (AGENTS.md, gate local obrigatório, sem preview Vercel):
  `npm test` (Vitest), `npm run test:e2e` (Playwright desktop+mobile),
  `npm run lint`, `npm run typecheck`, `npm run build` — tudo verde;
  E2E cobre: KPIs/capacidade renderizam da fixture, filtro de período/dia,
  gerar→copiar link (mock), estados vazio/erro, sem erros de consola,
  teclado/foco no dialog, alvos ≥48px.
- Relatório QA no PR com `docs/qa-report-template.md`: comandos e
  resultados exatos, features para o Jair testar, edge cases (vazio,
  limites, rede, permissões/RLS, concorrência de 2 abas, mobile/a11y).
- Screenshots desktop+mobile de cada variante (A/B/C) + dialog de link +
  estado vazio, commitadas em `docs/qa/<fatia>/` e embutidas no comentário
  do PR via raw GitHub URLs (padrão de `e2e/screenshots.spec.ts`).

## Dependências / bloqueios

| Depende de | Porquê | Estado |
|---|---|---|
| Rotas, pickup points & capacidade (backlog 2) + booking (backlog 3) | Capacidade por partida e métricas não existem sem partidas/reservas reais | Por construir; protótipo usa fixture |
| #18 Data & analytics (modelo, RLS, roles operator/manager/driver/traveller, PostHog) | Quem vê o quê; definições de métricas; isolamento entre operadores | Aberto (research) |
| #11 Payments — Stripe Connect + payment links | Link rápido real: conta do operador, comissão, reembolsos, limites/validade do link | Aberto (research); protótipo mock |
| #14 Pickup day & live tracking | Alertas de atraso/ETA e check-in em falta dependem de GPS real vs janela estimada | Aberto (grilling) |
| #15 Driver operations | Check-ins/no-shows alimentam exceções e ocupação real | Aberto (prototype, plano irmão) |
| #17 Driver management & fuel expenses | Contagem/aprovação de despesas no dashboard | Aberto (grilling); aqui só leitura |

## Perguntas abertas (máx. 3)

1. Métricas: receita/reservas/ocupação/ticket chegam para v1, ou queres já
   conversão do site (SEO→reserva, PostHog #18) no dashboard?
2. Link de pagamento rápido: é para uma reserva/rota concreta ou valor
   livre com descrição — e precisa de validade/expiração?
3. Alertas operacionais: só dentro do dashboard, ou também push/e-mail/
   WhatsApp quando há exceção (atraso, pagamento falhado)?
