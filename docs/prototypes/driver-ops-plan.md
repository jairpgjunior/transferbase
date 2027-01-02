# Protótipo — Driver operations: check-in e navegação (#15)

> **Prep apenas (1 Jan 2027).** Sem build final, sem escolha de variante.
> Fontes: issue #15, backlog por feature (AGENTS.md/README), `AGENTS.md`,
> `DESIGN.md`, `docs/screens/` (03 rota/pickups, 04 ticket, 06 live tracking).
> Não existe board do motorista na exploração — esta spec nasce do pedido do
> Jair: vista do motorista com check-in de passageiros, links de navegação
> Google Maps/Waze para o pickup, e gestão de motoristas com despesas de
> combustível (submeter/pagar — decisão em #17).

## Pergunta que o protótipo responde

O motorista, no telemóvel e com uma mão, sabe **qual é o próximo pickup,
quem entra ali, como lá chegar (Maps/Waze num toque)** e faz check-in/
no-show em segundos — sem tocar no ecrã a conduzir?

## Spec da tela

### Layout (mobile-first, 390×844; fundo `#F2F4F5`, sheet branca radius 28px)

1. **Topo:** operador + motorista (avatar "R", "Rui · Carrinha branca ·
   AA-00-AA", como screen 06) + data de hoje + estado de sincronização
   (online/offline, alterações por enviar).
2. **Próxima partida/pickup (herói):** janela grande (ex.: **08:30–08:45**,
   nunca hora exata — janelas de 10–20 min são o "horário"), ponto de
   encontro ("Porto Airport — Arrivals, exit door B"), lugares
   confirmados/check-in feitos (ex.: 5/8), contagem para a janela.
3. **Navegação (2 botões pill ≥52px, lado a lado):** **Google Maps** e
   **Waze** para o pickup atual (e por paragem na lista). Links de
   directions sem API key: Maps
   `https://www.google.com/maps/dir/?api=1&destination=<lat,lng ou endereço codificado>&travelmode=driving`,
   Waze `https://waze.com/ul?ll=<lat,lng>&navigate=yes` (Waze precisa de
   coordenadas; sem coordenadas, fallback só Maps com endereço + aviso).
   Origem omitida = posição atual do telemóvel. Coordenadas vêm do pickup
   point (rotas/pickups, backlog 2) — mock no protótipo, marcadas como tal.
4. **Passageiros do pickup:** lista por paragem (timeline de screen 03:
   OPO → São Bento → Amarante → Pinhão), cada passageiro: nome, nº de
   lugares, reserva (ex.: VG-0000), estado (esperado / check-in / no-show),
   contacto (ligar/mensagem, se #14 decidir). Ações grandes:
   **Check-in** (primário accent) e **No-show** (secundário, com confirmação
   e **Desfazer** — no-show errado tem de ser reversível). Check-in com
   spring + success (`#E3F4EA`), regra de motion do DESIGN.md.
5. **Restantes partidas do dia:** cards compactos por janela/rota com
   ocupação e motorista; tocar expande passageiros daquela partida.
6. **Despesa de combustível (entrada, decisão #17):** botão/tab secundária
   "Despesa de combustível" → formulário curto: valor €, litros (opcional?),
   veículo, foto do recibo (placeholder/upload mock), nota opcional →
   submeter → estado **pendente → aprovada → paga** visível para o
   motorista, com total em dívida. Aprovar/pagar é lado admin (#16/#17);
   aqui o protótipo mostra só submeter + estados, sem pagamento real.
7. **Footer:** "powered by **transferbase**" (padrão das telas do viajante).

Segurança/UX: alvos ≥48px, ações principais alcançáveis com o polegar,
CTA sticky no fundo em mobile, nada exige leitura longa; ecrã utilizável
com brilho de rua (contraste ink/branco, accent escasso).

### Componentes — blocks prontos primeiro, sempre customizados

| Candidato | Uso | Link |
|---|---|---|
| `dashboard-01` (section cards + data table) | Só como referência de cards/listas; vista do motorista **não** é dashboard desktop — adaptar, não colar | https://ui.shadcn.com/blocks/dashboard#dashboard-01 |
| Blocks index | Padrões de lista/cards/sheet | https://ui.shadcn.com/blocks |
| Primitivos shadcn a adicionar: `card`, `badge`, `tabs`, `sheet`/`drawer`, `alert-dialog` (confirmar no-show), `skeleton`, `alert`, `avatar`, `separator`, `input`, `sonner` (feedback check-in/despesa) | Passageiros, estados, despesa, confirmações | via `npx shadcn@latest add <nome>` (registry `base-nova` em `components.json`; já existem `badge/button/card/field/input/label/separator`) |
| Padrões das screens 03/06 | Timeline de paragens, sheet sobre mapa placeholder `#E4ECEA`, cartão do motorista, janela ETA grande | `docs/screens/03-route-and-pickup-points.md`, `06-live-driver-tracking.md` |

Motion: `tb-rise` na entrada, check-in spring + success, ETA pulse ring
(`tb-eta-pulse`) só no próximo pickup, `tb-press` nos botões;
`prefers-reduced-motion` desliga tudo. i18n: copy em
`messages/pt-BR.json` (default) **e** `messages/en.json`.

### Dados necessários / mock do protótipo

Fixture única partilhada pelas 3 variantes, da exploração: Vagalume
Transfers, Rui, carrinha branca AA-00-AA, OPO → Pinhão €76, janelas
08:30–08:45 / 10:30–10:45 / 14:00–14:15, paragens e detalhes de screen 03
(Arrivals exit door B; São Bento main entrance; Amarante São Gonçalo
bridge; Pinhão railway station). Mínimo inventado e marcado mock: lista de
passageiros por paragem (nomes fictícios, lugares, VG-xxxx), capacidade 8,
coordenadas de cada pickup (para Maps/Waze), 1 despesa de combustível
pendente e 1 paga. Entidades reais a confirmar em #18: `driver` (login/
role), `departure`, `pickup_point` (+lat/lng), `booking/passenger`,
`check_in` (estado+hora+quem), `fuel_expense` (valor, recibo, estado).

### Estados

- **Loading:** skeleton do próximo pickup + lista de passageiros, sem
  layout shift; botões Maps/Waze só ativos com destino carregado.
- **Vazio:** sem partidas hoje → estado calmo ("Sem pickups hoje") + próxima
  partida conhecida, se existir; partida sem passageiros → "sem reservas
  nesta partida", sem lista vazia muda.
- **Erro/offline:** sem rede → banner offline, check-ins/no-shows ficam em
  fila local com estado "por enviar" e sincronizam ao voltar a rede
  (comportamento a validar no protótipo; decisão real depende de #15/#18);
  falha ao submeter despesa → dados/foto preservados, retry.
- **Conflitos:** check-in duplicado (admin + motorista), passageiro
  alterou/cancelou depois da lista carregar, no-show desfeito — estado
  final visível e auditável (quem/quando), nunca sobrescrever em silêncio.
- **Permissões:** sessão expirada → login; motorista só vê as suas
  partidas/passageiros (RLS #18); sem coordenadas do pickup → Waze
  desativado com explicação, Maps por endereço continua disponível.
- **Limites:** muitos passageiros → lista por paragem com scroll e
  contadores fixos; foto de recibo grande/formato inválido → erro claro.

### Mobile / desktop

Mobile é o produto (390×844, uma mão, rua). Desktop/tablet só precisa de
não partir: coluna centrada máx. ~480–640px ou lista+detalhe lado a lado
na variante B; sem funcionalidades exclusivas de desktop.

## 3 opções de protótipo (quando desbloqueado)

Mesma fixture e interações; variantes comparáveis no mesmo localhost
(ex.: `/prototype/driver?variant=a|b|c` + switcher removível), branch
`prototype/driver-ops`, link GitHub + screenshots desktop/mobile do localhost para o Jair escolher.
Só depois da escolha a vencedora vira final e o chrome do protótipo é
apagado na mesma fatia.

- **A — Próximo pickup (sheet tipo tracking):** mapa placeholder no topo,
  sheet com janela grande, Maps/Waze, passageiros do pickup com check-in.
  Mood: irmão direto da screen 06 do viajante. Risco: dia inteiro fica
  escondido atrás do "próximo".
- **B — Timeline da rota:** paragens verticais (screen 03) como estrutura,
  cada paragem expande passageiros + Maps/Waze dessa paragem; partidas do
  dia em tabs. Mood: visão completa do dia, calmo e organizado. Risco:
  mais toques até ao check-in do pickup atual.
- **C — Botões gigantes (glanceable/dark):** fundo ink, um passo de cada
  vez (ir para pickup → passageiros → check-in), tipografia enorme,
  despesa como tab secundária. Mood: instrumento de trabalho, legível ao
  sol, zero distração. Risco: dark fora do resto do produto; validar
  contraste e consistência de marca.

## Aceitação / QA / E2E / screenshots

- Protótipo: 3 variantes, mesma fixture, switcher, pt-BR + en, mobile
  primeiro; check-in/no-show/desfazer funcionam no mock; links Maps/Waze
  gerados com destino codificado correto (assert no `href`, sem abrir
  apps reais em teste); despesa submete para estado pendente (mock, zero
  chamadas Supabase/Stripe reais; rede mockada como em `e2e/smoke.spec.ts`).
- Antes de abrir PR/entregar ao Jair (AGENTS.md, gate local obrigatório, sem preview Vercel):
  `npm test`, `npm run test:e2e` (Playwright desktop+mobile),
  `npm run lint`, `npm run typecheck`, `npm run build` — tudo verde;
  E2E cobre: próximo pickup e janela, check-in→estado+contador,
  no-show→confirmar→desfazer, hrefs Maps/Waze (com e sem coordenadas),
  offline/fila (mock), estados vazio/erro, sem erros de consola,
  teclado/foco, alvos ≥48px.
- Relatório QA no PR com `docs/qa-report-template.md`: comandos/resultados
  exatos, features para o Jair testar, edge cases (vazio, limites, rede/
  offline, permissões/RLS, concorrência admin+motorista, mobile/a11y).
- Screenshots mobile+desktop de cada variante (A/B/C) + check-in feito +
  formulário de despesa + estado offline/vazio, em `docs/qa/<fatia>/`,
  embutidas no PR via raw GitHub URLs (padrão `e2e/screenshots.spec.ts`).

## Dependências / bloqueios

| Depende de | Porquê | Estado |
|---|---|---|
| Rotas/pickup points & capacidade (backlog 2) + booking (backlog 3) | Partidas, passageiros e coordenadas dos pickups não existem ainda | Por construir; protótipo usa fixture |
| #18 Data & analytics (modelo, RLS, roles) | Login do motorista, só vê as suas partidas, auditoria de check-in | Aberto (research) |
| #14 Pickup day & live tracking | GPS real vs janela estimada; contacto mensagem/chamada; o check-in alimenta o tracking do viajante | Aberto (grilling) |
| #17 Driver management & fuel expenses | Recibo obrigatório?, aprovar, pagar (Stripe/SEPA/manual), totais em dívida | Aberto (grilling); aqui só submeter+estados mock |
| #11 Payments — Stripe Connect | Só se pagar despesas/fornecedores passar por Stripe | Aberto (research) |
| #16 Admin dashboard | Admin vê check-ins/no-shows e aprova despesas | Aberto (prototype, plano irmão) |

## Perguntas abertas (máx. 3)

1. Login do motorista: conta própria (e-mail/Google como o operador),
   código/link por partida, ou sem login com link secreto?
2. Offline é obrigatório na v1 (check-in sem rede com fila de envio), ou
   basta online com retry?
3. Despesa de combustível: foto do recibo obrigatória? E pagar ao motorista
   é via Stripe, SEPA/transferência, ou só registar pagamento manual (#17)?
