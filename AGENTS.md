# Transferbase — instruções do projeto

- **Sessão persiste, sem login repetido (Jair, 1 Jan 2027).** `proxy.ts` combina next-intl com refresh de sessão Supabase (`@supabase/ssr` getUser + cookies persistentes maxAge 1 ano, path /, sameSite lax). Callback grava cookies de sessão. Teste crítico E2E sessão persiste reload/navegação.

## GOVERNANÇA. Decisões de arquitetura validadas com o Jair primeiro (1 Jan 2027)
- **Toda a decisão de arquitetura de alto nível é discutida e validada com o
  Jair no chat ANTES de implementar.** Inclui páginas novas, secções novas,
  tabelas, relações, campos e migrations.
- **Nada é aplicado diretamente ao Supabase sem validação dele.** Migration
  proposta vai no PR para revisão. Só aplicar depois do OK explícito.
- **Todo o PR com mudança de arquitetura contém diagramas visuais** como no
  template ADR (`docs/adr/template.md`): sequência, ER e navegação.
  **TODOS os diagramas mostram cores**: 🟩 verde novo, 🟧 laranja alterado,
  🟥 vermelho removido, existente em tom neutro. Vale para ER e sequência
  também, não só navegação. Em ER usar `classDef`/`class` por entidade. Os elementos em si têm a cor. Sem retângulos ou boxes de agrupamento. **Sequência continua diagrama de sequência.** Nunca substituir por flowchart. Como o Mermaid sequenceDiagram não colore participantes individualmente, gerar SVG de sequência verdadeiro em `docs/diagrams/` com caixas de participante, lifelines, barras de ativação e setas de mensagem coloridas pelo estado do participante (verde novo, laranja alterado, vermelho removido, neutro existente), pontas de seta na mesma cor, e embutir no PR.
- **Colunas de sequência são específicas, nunca vagas.** Cada participante é
  uma só tabela, um serviço ou API externa com endpoint específico, ou uma
  página ou componente da aplicação. Sempre com referência entre parênteses:
  nome do ficheiro, nome da tabela ou rota do endpoint externo. Exemplo:
  `Studio (app/[locale]/studio/page.tsx)`, `operators (tabela operators)`,
  `Supabase Auth (POST /auth/v1/otp)`. Proibido participante genérico tipo
  "operators e sites" ou "base de dados".
- **Checklist de diagramas. Verificar antes de publicar qualquer diagrama.**
  1. Decisão de arquitetura validada com o Jair antes de implementar ou aplicar
     ao Supabase. Diagramas vão no PR para essa validação.
  2. Todos os elementos têm a cor do estado. Verde novo. Laranja alterado.
     Vermelho removido. Neutro existente. Vale para caixas, entidades, nós,
     lifelines, barras de atividade, setas e pontas de seta.
  3. Sequência é diagrama de sequência verdadeiro. Nunca flowchart substituto.
     Sem retângulos ou boxes de agrupamento. Como o Mermaid sequenceDiagram
     não colore participantes individualmente, gerar SVG em `docs/diagrams/`
     com participantes e linhas de atividade coloridos.
  4. Participantes específicos, nunca vagos. Uma tabela, um serviço ou API
     externa com endpoint específico, ou uma página ou componente. Referência
     sempre entre parênteses. Ficheiro, tabela ou rota do endpoint.
  5. Diagrama grande ou com muitas colunas parte-se em Parte A e Parte B,
     por fluxo. Exemplo. Parte A login. Parte B guardar. Nunca espremer tudo
     num diagrama ilegível.
  6. Validar sintaxe e render antes de publicar. Mermaid sem chaves compostas
     tipo PK_FK. Imagem embutida por raw URL com commit SHA, nunca branch com
     barra. Confirmar HTTP 200 e Content-Type de imagem.
- **ADR só contém o que já está implementado.** Propostas vivem no PR e na
  conversa. Depois do merge e da implementação, registar no ADR.
- Secção nova da homepage é decisão de arquitetura. Apresentar como proposta
  no PR e esperar validação do Jair antes do merge.

## Stack decidida (1 Jan 2027)
- Next.js (App Router) + React + TypeScript
- shadcn/ui + Tailwind
- Supabase: Postgres, Auth, Storage, Realtime e Edge Functions quando fizer sentido
- PostHog: analytics de produto, feature flags e erros (via MCP para leitura/gestão)
- GitHub: código, branches, issues e PRs — usar `gh` CLI autenticado (autorizado por Jair 1 Jan 2027), sem cartões de aprovação; PR com todos os checks verdes, DEV pode fazer merge por conta própria (Jair, voz 2 Jan 2027). Revalidar checks, conflitos e comentários antes de cada merge. Conflito resolve-se na branch, retesta e só mergeia verde. Depois do merge, verificar produção e atualizar Project Roadmap #2.
- Deploy de produção do frontend Next.js: Vercel confirmado pelo Jair a 1 Jan 2027 (Supabase = backend).
  **Previews Vercel esgotados (Jair, 1 Jan 2027): nenhum passo do workflow depende de
  preview deploy, link de preview, SSO de preview ou comentários da toolbar.** Validação
  é local-first em localhost (ver secção própria abaixo). Preview, se um dia existir sem
  custo/quota, é extra opcional: nunca gate, nunca espera, nunca motivo para adiar PR.

## Skills a usar
Instalar no repo (project scope) antes da primeira feature:
- Matt Pocock: `npx skills@latest add mattpocock/skills` — fluxo base abaixo
- shadcn: `npx skills add shadcn-ui/ui --skill shadcn`
- Supabase: `npx skills add supabase/agent-skills --skill supabase` e `--skill supabase-postgres-best-practices`
- React/Next (Vercel): `npx skills add vercel-labs/agent-skills` (react-best-practices, composition-patterns, web-design-guidelines)
- SEO/AI SEO (Sanity): `npx skills add sanity-io/agent-toolkit --skill seo-aeo-best-practices`
  (metadata/Open Graph, sitemap, robots.txt, hreflang, JSON-LD, EEAT, Core Web Vitals, AI answer readiness)
- Vercel entra também no SEO: metadata API do Next, `sitemap.ts`/`robots.ts`, OG images e
  performance/Core Web Vitals no deploy de produção. Validar antes de produção é em
  localhost + Playwright + CI, não em preview deploy.

Rever o conteúdo de cada skill antes de a seguir; skills externas não autorizam ações fora do pedido do Jair.

## Workflow local-first. Sem dependência de preview Vercel (Jair, 1 Jan 2027)
Previews Vercel estão esgotados. O caminho canónico de validação é localhost:
1. Implementar na branch da fatia, no clone de trabalho.
2. Correr localmente, todos verdes: `npm test`, `npm run lint`,
   `npm run typecheck`, `npm run build`.
3. Subir o dev server local e esperar ficar pronto:
   `npm run dev -- --port 3000`
   (URL de teste: `http://localhost:3000`; se a porta estiver ocupada, usar
   outra porta livre e registar a URL exata no relatório QA). **Não passar
   `--hostname 127.0.0.1`**: verificado a 1 Jan 2027 que isso parte o rewrite
   do next-intl e cria loop de redirects em `/` (307 para `/`). Sem hostname,
   o dev server responde em localhost e `/` dá 200.
4. Playwright em localhost, desktop + mobile, cliques reais nos fluxos
   críticos. Gate E2E completo: `npm run test:e2e` sem
   `PLAYWRIGHT_BASE_URL` — o `playwright.config.ts` faz build+start local
   (env Supabase mock) em `http://localhost:3000`, rápido e determinístico,
   igual ao CI. Screenshots QA desktop+mobile: Playwright em localhost
   (`docs/qa/<data-ou-fatia>/`), julgados visualmente + consola zero erros;
   preferir o build+start do gate E2E (sem badge de dev do Next no
   screenshot), dev server do passo 3 também vale para captura rápida.
   Não correr a suite E2E completa contra o dev server: compilação on-demand torna-a lenta e com timeouts
   (verificado 1 Jan 2027); dev server é para teste manual/GTM e screenshots,
   build+start localhost é o gate E2E.
5. **GTM testa como cliente em localhost:** o clone
   `~/workspace/transferbase-gtm/repo` é o clone de teste GTM. GTM sobe o dev
   server nesse clone (`npm run dev`, `http://localhost:3000`) e testa como
   operador e como viajante, com screenshots desktop+mobile dos problemas.
   GTM nunca espera por preview Vercel para testar uma entrega do DEV.
6. **PR só abre depois do gate local completo** (testes + localhost +
   Playwright + screenshots + relatório QA pronto). Nunca abrir PR a contar
   com preview para validar depois.
7. Depois de abrir, esperar o CI do GitHub (`.github/workflows/ci.yml`:
   lint/typecheck/unit/build + Playwright E2E) ficar verde antes de declarar
   pronto para merge. CI vermelho corrige-se na mesma branch. O PR traz
   comandos localhost, contagens exatas, screenshots e passos manuais.
8. **Merge autônomo com checks verdes.** PR com todos os checks verdes, DEV pode fazer merge por conta própria (Jair, voz 2 Jan 2027). Revalidar checks, conflitos e comentários antes de cada merge. Conflito resolve-se na branch, retesta e só mergeia verde. Depois do merge, verificar produção e atualizar Project Roadmap #2.
9. **Deletar branch depois do merge.** Sempre (regra Jair, 2 Jan 2027): usar `gh pr merge --delete-branch` ou deletar a branch remota e local logo após confirmar o merge. Nunca deletar branch de PR aberto ou protótipo ativo. Limpeza de branches antigas só com PR merged confirmado e branch ancestral de `main`.

## Wayfinder + fluxo básico (Matt Pocock) + etapa final de testes
- Esforço multi-sessão: usar `wayfinder` — mapa único no GitHub (label `wayfinder:map`) com
  Destination/Notes/Decisions so far/Not yet specified/Out of scope; tickets filhos são
  decisões (research/prototype/grilling/task), um de cada vez a partir da frontier.
- Backlog é por feature, não por tela. Telas da exploração são referência visual da feature.
1. `grill-with-docs` / `ask-matt` quando o pedido está vago — clarificar antes de construir.
2. `to-spec` — transformar a conversa numa spec.
3. `to-tickets` — partir a spec em tickets pequenos com dependências.
4. `implement` por ticket, com `tdd` (red-green-refactor) nas seams combinadas.
5. `code-review` antes de commit/PR.
6. **Etapa final obrigatória (pedido do Jair): testes + relatório QA**
   - Correr a suite completa: unit/integration (Vitest), E2E (Playwright), lint, typecheck e build.
   - Reportar ao Jair: relatório de testes (passou/falhou, cobertura relevante, comandos corridos)
     + lista das features principais para ele testar estilo QA, incluindo edge cases
     (vazio, limites, erros de rede/permissões, concorrência, mobile, acessibilidade).
     Usar `docs/qa-report-template.md`.
   - Nada é dado como pronto sem este relatório.

## Casos complexos: prototype
- Quando a decisão é de design/estado/fluxo e é complexa, usar a skill `prototype` do Matt Pocock:
  protótipo descartável numa branch `prototype/<tema>`, validado em localhost
  (dev server + Playwright + screenshots desktop/mobile) e enviado ao Jair com o
  link da branch/PR e os screenshots para validar antes de implementar a sério.
  Sem preview deploy: screenshots de localhost são a evidência visual.
- Protótipo não entra em `main` sem validação dele.

## Produto (exploração inicial, 1 Jan 2027)
SaaS para operadores de transfers turísticos: site de reservas próprio com a marca do operador
(subdomínio `*.transferbase.app`, "powered by transferbase"), pagamentos Stripe para a conta do
operador, rotas partilhadas com pontos de pickup e janelas de 10–20 min, reserva/alteração/
cancelamento pelo viajante, tracking do motorista ao vivo. Exemplo da exploração: Vagalume
Transfers, Porto Airport → Pinhão (Douro) €76, motorista Rui.
Áreas a acrescentar (Jair, 1 Jan 2027): admin dashboard (métricas, capacidade, inteligência
operacional, gerar link de pagamento rápido), vista do motorista com check-in de passageiros
e links de navegação Google Maps/Waze para o pickup, gestão de motoristas (submeter despesas
de combustível e pagá-las). Ilustrações = placeholders por agora; imagens de destinos de
bancos públicos de imagem em alta qualidade (produção: Unsplash/Pexels licenciadas).

## Core feature: SEO ranking (Jair, 1 Jan 2027)
SEO é para ranquear a página final dos clientes (operadores) para compra dos viajantes:
o viajante pesquisa no Google e a página do operador/transferbase aparece nos primeiros
resultados. É uma das capacidades core — não é (por agora) um monitor de posições.

## Regras de segurança
- Nunca pedir nem aceitar tokens/keys no chat. Segredos só via fluxo seguro (Secure Vault /
  connect links) ou variáveis de ambiente do provedor de deploy.
- `service_role`/secret key do Supabase nunca no frontend nem em `NEXT_PUBLIC_*`.
- MCP do Supabase: scoped a um projeto (`project_ref`), read-only por defeito;
  escrita/migrations só quando a tarefa pede.
- MCP do PostHog: OAuth quando possível; senão personal API key com preset "MCP Server".

## Design, i18n, ADR (1 Jan 2027)
- **DESIGN.md** (raiz) é a fonte de verdade de design: UX tipo Airbnb adaptada,
  identidade Transferbase (Figtree, ink #17191F, accent #0B6FC2, fundo #F2F4F5,
  pill buttons, radii grandes), motion system com `prefers-reduced-motion`.
- **i18n:** pt-BR é o primeiro mercado e o default (sem prefixo), en em `/en`, es em `/es` (dropdown com bandeiras SVG)
  (next-intl). Toda a copy nova nasce nos dois dicionários (`messages/`).
  SEO por locale: metadata, hreflang pt-BR/en/x-default, `lang` correto, OG locale.
- **ADR visual obrigatório** para decisões importantes/arriscadas: `docs/adr/`
  (template + legenda 🟩 novo/🟨 alterado/🟥 removido, diagramas Mermaid de
  sequência/ER/navegação). Enviar o link ao Jair e esperar OK antes de implementar.
- **Validação visual:** cada fatia/feature entrega screenshots desktop+mobile tirados
  em localhost no PR. Nenhuma entrega espera por preview Vercel.
- Supabase: clientes em `lib/supabase/` (browser/server), env
  `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
  (fallback anon key); sem env, a app não crasha e o login avisa.
- **Login facilitado (Jair, 1 Jan 2027):** interim = link no e-mail
  (`signInWithOtp` + `emailRedirectTo` callback→dashboard) e Google OAuth;
  código OTP de 6 dígitos comentado no código até Resend SMTP/template
  `{{ .Token }}` (issue #20 — free tier bloqueia editar template).
  Sem e-mail+senha, sem telefone na UI (SMS adiado; helper de identificador
  mantido para futuro). Keys do Supabase salvas na Vercel e Google adicionado
  pelo Jair; testar o fluxo.
- **Redirect pós-login fica na origem atual** (localhost ou produção): código usa
  `window.location.origin` em `emailRedirectTo`/`redirectTo`. Se cair sempre em
  produção, é a allow list do Supabase Auth. O glob casa a URL inteira e o
  callback leva query `?next=/studio`, por isso o padrão tem de terminar em
  `/**`. Padrão exato `/auth/callback` não casa com a query e cai no Site URL
  de produção (verificado nos docs Supabase, 1 Jan 2027). Allow list:
  `https://transferbase-blue.vercel.app/**`,
  `https://transferbase-*-jair-juniors-projects.vercel.app/**`,
  `https://transferbase-git-*-jair-juniors-projects.vercel.app/**`,
  `http://localhost:3000/**`. `*` casa um label do host, `**` casa path e query.
  E2E crítico afirma origem atual e nunca produção.

## Skills — quando usar cada uma
| Skill | Quando |
|---|---|
| Matt Pocock `wayfinder` | Esforço multi-sessão: mapa de decisões no GitHub, um ticket da frontier de cada vez |
| Matt Pocock `grill-with-docs` | Pedido vago/ambíguo: clarificar com o Jair antes de construir |
| Matt Pocock `to-spec` | Transformar conversa/decisão em spec da feature |
| Matt Pocock `to-tickets` | Partir a spec em tickets pequenos com dependências |
| Matt Pocock `prototype` | Decisão complexa de design/estado/fluxo: protótipo pequeno por feature em branch, validado em localhost com screenshots |
| Matt Pocock `implement` + `tdd` | Implementar ticket a ticket, red-green-refactor nas seams |
| Matt Pocock `code-review` | Antes de commit/PR de cada fatia |
| `shadcn` | Componentes UI, tema, registry — sempre com os tokens do DESIGN.md |
| Vercel React/Next (`vercel-react-best-practices`, composition, web-design-guidelines) | Performance React/Next, composição de componentes, revisão de UI |
| `supabase` + `supabase-postgres-best-practices` | Schema, RLS, Auth, Storage, queries e migrations |
| Sanity `seo-aeo-best-practices` | Metadata, JSON-LD, sitemap, hreflang, EEAT, CWV, AI answers — páginas do cliente |
- **Blocks prontos primeiro:** sempre que possível usar telas/blocks prontos do
  shadcn (`npx shadcn@latest add <block>`, ex. `login-02`) e adaptar a
  tokens/i18n, em vez de criar do zero.

## Decisões de negócio/infra (Jair, 1 Jan 2027)
- **Modelo: subscrição SaaS, sem comissão por transação Stripe.** Dinheiro das
  reservas direto para a conta Stripe do operador; ajudamos a gerir a conta
  (onboarding guiado, estado/KYC, payouts, payment links, webhooks).
- **Supabase fica na Europa (eu-west-1)** — não recriar em São Paulo.

- **Sem links ou botões partidos para 404** (Jair, 1 Jan 2027). Destino por construir fica inativo com estado em breve. Botão disabled, label ou tooltip, cursor não pointer. Nunca apontar para âncora ou página placeholder como se fosse real.
- **Cursor mãozinha sempre** em elementos clicáveis (button, link, role=button/menuitem, select, label, checkbox/radio); disabled = not-allowed. **Sem travessões (—) em texto visível ao usuário**: usar `. ` + maiúscula (ex. "Placeholder. Ilustração principal"); intervalos/dados (08:34–08:44, AA-00-AA) mantêm-se.

## Produto: capacidade, lista de espera, preço e homepage (Jair, 1 Jan 2027, #9)
- **Capacidade por veículo**: cada veículo tem lotação própria; a
  disponibilidade de uma rota/saída deriva dos lugares do veículo atribuído.
- **Lista de espera: sim.** Quando os lugares esgotam, o viajante pode entrar
  na lista de espera e é avisado se abrir vaga. A homepage menciona a lista
  de espera.
- **Preço fixo por rota é o default.** Preço variável/smart price é uma
  opção avançada futura; não complicar agora (sem motor de preços dinâmicos
  na v1).
- **Homepage: secção de features em cards com mockup, máximo 8** (Jair,
  1 Jan 2027). Mesmo padrão visual dos cards principais: título, copy e
  mockup de interface dentro do telemóvel. Nada de lista de checks longa.
  Ao entrar feature nova, trocar/agrupar para manter 8. Nos 3 idiomas,
  sem travessões. Lista de espera incluída.
- **Placeholders da homepage são substituídos pela interface real** à medida
  que cada feature é construída (ex.: card da marca mostra a interface real
  do Studio/brand setup em miniatura, #22), em vez de ilustrações genéricas.
- **Roadmap de dores/delight/validação em `docs/roadmap.md`** (ligado do
  README): hipóteses por operador/viajante/motorista, como validar em
  conversa com clientes (perguntas, protótipo, métrica),
  prioridade/esforço/impacto, estado agora/a seguir/depois e dependências.
  Atualizar a cada conversa real com cliente e a cada feature entregue.

## Visual, protótipos e escolha (Jair, 1 Jan 2027)
- **Customizar sempre o visual** — cores, mood e motion da marca (DESIGN.md)
  em cada tela, incluindo blocks prontos do shadcn; logo (`components/logo.tsx`)
  presente nas superfícies de marca (landing, login, admin).
- **Protótipo sempre 3 variantes (Jair, 1 Jan 2027)**: skill `prototype`
  do Matt Pocock à risca, protótipo pequeno por feature, variantes A B C
  comparáveis no mesmo localhost com navegação fixa no fundo da página
  (`?variant=a|b|c`), tudo público no GitHub (branch) + screenshots
  desktop/mobile de cada variante tirados do localhost para o Jair escolher.
  Direção escolhida não apaga as outras durante a comparação. Lixo de
  protótipo só é apagado depois da escolha final confirmada na fatia de
  produção, nunca durante a validação.
- Seguir as skills do Matt Pocock à risca (wayfinder → grill → spec → tickets
  → prototype quando há dúvida → implement/tdd → code-review → testes/QA).
- **Comentários Vercel:** com previews esgotados, comentários de toolbar de
  preview deixam de ser intake nem gate. Não fazer polling à espera de
  preview/comentários. Se um comentário Vercel de produção aparecer, responder
  começando com `By muse:` e transformar em issue se for trabalho rastreável.
  Intake canónico: GitHub, chat e feedback PostHog.
- **Vercel CLI** instalada em `~/workspace/tools/node_modules/.bin/vercel` — só
  para produção/diagnóstico quando pedido; nunca para gerar preview como gate.

## Testes E2E + QA no PR (Jair, 1 Jan 2027) — obrigatório
- **Antes de abrir PR ou entregar qualquer coisa ao Jair**, correr o gate
  local completo: unit/lint/typecheck/build verdes, dev server em
  `http://localhost:3000` para teste manual e screenshots Playwright
  desktop+mobile julgados visualmente, e gate E2E completo em localhost
  (`npm run test:e2e`, build+start local via `playwright.config.ts`).
  E2E em localhost é o gate. Não correr E2E contra preview Vercel nem esperar por
  preview/SSO: previews estão esgotados e fora do workflow.
- Mocks de rede nos E2E (ex.: Supabase Auth) — nunca enviar e-mails reais
  nem bater em rate limits em teste.
- **Relatório QA sempre no PR, com screenshots:** cada entrega atualiza o PR
  com comentário de QA (testes unit/E2E/lint/typecheck/build exatos,
  features para QA, edge cases) incluindo screenshots desktop+mobile das
  telas-chave, commitadas em `docs/qa/<data-ou-fatia>/` e embutidas no
  comentário via URLs raw do GitHub com SHA do commit (nunca nome de branch com `/`); screenshots são binários reais commitados via git/gh CLI — nunca via API contents com base64 em texto, que grava texto e não renderiza. Usar `docs/qa-report-template.md`.
- **Testar só o crítico (Jair, 1 Jan 2027):** não testar tudo — só fluxos críticos e o que impacta o usuário (login/criação de conta, booking/pagamento, erros de consola, contratos de integração). Sem E2E trivial (título/cursor isolados); asserts baratos dentro de teste crítico existente, ok.
- **QA = última camada antes do Jair (1 Jan 2027):** fluxos críticos (login,
  criação de conta, pagamento) testados por código E2E com **cliques reais**
  nos elementos + edge cases (vazio/inválido/longo/teclado/429/sem sessão) e
  testes de **integração/contrato** (shape dos pedidos/respostas Supabase,
  callback sem open redirect, sessão que o dashboard consome, paridade i18n).
  Produto não lança com login/conta partidos — se não está verde, não entrega.
- **Gate de consola/DevTools:** qualquer `console.error`/`pageerror` falha o
  E2E (fixture automática; allowlist só "Failed to load resource" dos mocks).
  Julgar sempre screenshot visualmente + consola antes de declarar correto.
- **Destaque em screenshot seletivo:** outline nos elementos só em passos
  críticos ou falhas — nem sempre (tempo/tokens).
- **CI gate (Jair, 1 Jan 2027):** `.github/workflows/ci.yml` corre lint/typecheck/unit/build + Playwright E2E em cada PR e push para main, sem secrets (env mock); relatório Playwright como artifact em falha. Branch protection a exigir estes checks pode precisar de ativação do Jair nas settings.
- **Roteiro é checklist (Jair, 1 Jan 2027):** `docs/qa/roteiro.md` e o
  comentário da PR usam `- [ ]` por passo, com resultado esperado em cada
  passo. PR inclui link do roteiro, comandos para subir o localhost,
  checklist manual, comandos e contagens exatas dos testes automatizados e
  só screenshots atuais tirados do localhost.
- **Roteiro + dados de teste:** seguir `docs/qa/roteiro.md` em cada fatia;
  usuário de teste `qa+transferbase@example.com` pode ser mantido, dados de
  teste apagados no fim da corrida; criação real do usuário só via Dashboard/
  Management API com secret key do painel, nunca chave no chat.
- **Apagar imagens QA anteriores (Jair, 1 Jan 2027):** em cada fatia apagar
  screenshots QA substituídas de `docs/qa/` para não poluir. Manter só o
  conjunto atual referenciado no PR. Atualizar links do PR antes de apagar.
- **PR só depois do gate local, sempre com localhost e passos manuais
  (Jair, 1 Jan 2027):** abrir PR apenas depois de testes locais, dev server
  localhost, Playwright e screenshots verdes/prontos. Todo o PR inclui os
  comandos exatos para subir o localhost, a URL local testada, screenshots
  desktop+mobile e passos numerados de validação manual para o Jair. Sem
  depender de preview Vercel. Depois de abrir, CI verde é condição para
  declarar pronto. Usar `.github/pull_request_template.md`.
- **Links de preview/teste sempre no início da PR (Jair, 2 Jan 2027):** o corpo
  de toda a PR começa com `By muse: DEV` ou `By muse: GTM` e, logo a seguir, a
  secção `## Links para testar`, antes de qualquer outro conteúdo. Nela vão o
  preview Vercel da branch (alias verificado, nunca de outra branch), a rota
  exata de teste clicável e, em protótipos, um link por variante A, B e C, mais
  o localhost como fallback com porta e rota exatas. Verificar cada link com
  resposta 200 antes de declarar pronto. Nunca deixar o Jair à procura do link
  em comentários ou no fim da descrição.
- **Preview certo quando existir, verificado por nós (Jair, 1 Jan 2027):**
  antes de enviar um preview, confirmar que o alias corresponde à branch da
  PR. Nunca enviar preview de outra branch. Testar network/consola por conta
  própria (Playwright/CDP) antes de pedir ao Jair para testar. Nota PostHog:
  browser headless parece bot e o PostHog descarta eventos antes do request
  `/e/` (config/flags disparam na mesma). Em E2E usar
  `NEXT_PUBLIC_POSTHOG_OPT_OUT_UA_FILTER=true` com key mock e network
  intercetada. Nunca essa flag em produção.
- **Remover lixo de protótipo só após escolha final em produção:**
  variantes rejeitadas, switcher de fundo, páginas `/prototype/*` e
  componentes de exploração são apagados na fatia em que a variante
  vencedora vira final confirmada, nunca durante a comparação A B C.

## Dependências/bloqueios nas issues (1 Jan 2027)
- Toda a issue declara `## Depends on` / `## Blocked by` / `## Blocks` (usar `—` se
  vazio) e label `type:*` only; Status Priority Order Stage in GitHub Project Roadmap #2 fields
  Bloqueios marcam-se com **relationships do GitHub** (issue dependencies
  `blocked_by` via API/UI) e Project Stage Blocked; labels simples
  `ready`/`blocked` continuam proibidas (apagadas 1 Jan 2027). Type labels colored: feature green, bug red, task blue, epic purple, research purple, grilling dark red, prototype pink.
  Depends on = todos os
  pré-requisitos; Blocked by = só os abertos que bloqueiam agora. P0 = bloqueia
  login/lançamento ou pedido explícito do Jair; P1 = core v1; P2 = posterior.
- Manter os dois lados do grafo (relationship blocked_by ⇄ secção Blocks),
  sem ciclos; ao fechar um bloqueador, atualizar as issues que ele bloqueava.
  Frontier = issues abertas sem blocked_by aberto. Só trabalhar a frontier,
  salvo pedido do Jair.
- **Issue Blocked fica assigned ao Jair (Jair, 2 Jan 2027).** Sempre que uma
  issue entrar em Stage `Blocked` no Project Roadmap #2
  (https://github.com/users/jairpgjunior/projects/2), fazer assign no GitHub
  para `@jairpgjunior` no mesmo passo, sem esperar pela triage seguinte.
  Vale para bloqueio novo e para issue já bloqueada encontrada sem assignee.
  Ao desbloquear, atualizar Stage e relationships. O assign só sai com
  decisão registada, nunca em silêncio.

## Triage de bugs/chores/features (1 Jan 2027)
- Sem docs de bug/triage separados (Jair): processo vive aqui; templates em
  `.github/ISSUE_TEMPLATE/` (bug/chore/feature). Skills Matt Pocock: `triage` +
  `diagnosing-bugs` instaladas (`.agents/skills/`); não há skill `qa` —
  QA = Playwright + `docs/qa-report-template.md`.
- **Intake:** GitHub, chat, feedback PostHog na plataforma (#43 sobre #21) e relatório
  diário PostHog (#21), GitHub. Trabalho rastreável vira issue ou agrupa-se
  a uma existente (sem duplicados).
- **Classificar antes de trabalhar:** classe bug/chore/feature, label
  `type:*` only, Project Roadmap #2 Status Priority Order Stage fields,
  relationships blocked_by, secções Depends on/Blocked by/Blocks nos dois
  lados do grafo. Issue em Stage `Blocked` no Project Roadmap #2 fica
  assigned a `@jairpgjunior` (2 Jan 2027). Decisões de produto são do Jair.
  Triage recomenda, não decide. Dúvida. Prototype 3 opções.
- **Bug:** reproduzir primeiro (loop vermelho, Playwright com mocks);
  sem repro, pedir info em vez de hipotetizar. Fix em branch pequena →
  E2E+QA com screenshots no PR (#38) → **merge DEV com todos os checks verdes**.
- **Fast lane:** trivial/reversível salta grill/spec/prototype/ADR;
  nunca salta repro não-trivial, gate E2E+QA, labels/dependências,
  apagar lixo de protótipo (#39) nem merge sem todos os checks verdes.

## Comentários GitHub. Identificação DEV ou GTM (Jair, 2 Jan 2027)
- Todo comentário do Muse numa issue ou PR do GitHub começa exatamente,
  na primeira linha, com `By muse: DEV` quando o papel é DEV, ou
  `By muse: GTM` quando o papel é GTM. Sem título, emoji ou texto antes.
- Vale para todos os comentários daqui em diante, incluindo QA, status,
  respostas de review e comentários de bloqueio ou desbloqueio.
- Depois da primeira linha, deixar uma linha em branco e escrever o
  conteúdo normalmente.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
- **Seed é tarefa do GTM (Jair, 1 Jan 2027).** DEV não faz seed de operadores, rotas nem drafts. Exemplo real Rio Ilha Grande vive só em fixtures de teste (`e2e/fixtures-data/`), gated por `E2E_FIXTURES=1`, nunca na base nem em produção. Ao terminar trabalho, enviar para o chat GTM testar com visão do cliente.
- **GTM screenshots (ferramenta interna, não feature do produto):** `node scripts/gtm-screenshots.mjs <client> <url>` gera PNG desktop + mobile 390x844 por cliente e reporta overflow e touch targets <44px. Achados GTM reforçam draft privado, van+barco, total completo, janela pickup visível e políticas antes do pagamento.
- **Locale determinístico (GTM, 1 Jan 2027):** `localeDetection: false`. Cookie nunca sobrescreve URL sem prefixo. Sem prefixo é sempre pt-BR, `/en` e `/es` explícitos. Link partilhado `/s/[slug]` abre pt-BR para todos.
- **Seed GTM:** GTM cria conta operador de teste com alias, cria draft no Studio (site, rotas, departures) ou importa JSON pela UI do Studio quando existir, partilha link draft privado com token. DEV não faz seed nem escreve direto no Supabase sem OK do Jair. Ao terminar trabalho, enviar ao GTM para retestar com visão do cliente.
- **Launch-ready sempre (Jair, 1 Jan 2027).** Double-check inconsistências em toda a fatia, mesmo uma feature pequena. Usuário amanhã encontra produto consistente e fiável. Checklist obrigatória antes de PR/preview: links crawl sem 404 e inativos em breve; i18n paridade pt-BR/en/es sem texto noutro idioma; copy domínio .app, moeda e exemplo do mercado atual; placeholders só onde feature não existe e interface real onde existe; footer termos privacidade contacto preço; metadata title description hreflang OG; 404 localizada com navegação; auth next locale sessão persistente; loading por método sem skeleton flash; consola zero erros desktop e mobile; diagramas, checklist QA, preview, imagens QA só atuais; enviar GTM testar visão cliente.
- **Consistência launch-ready (GTM retest, 1 Jan 2027).** Toda URL direta plausível resolve sem 404 nu: catch-all `[locale]/[...rest]` para 404 localizada com marca e volta à home do locale; `/pt` redireciona para `/` (pt-BR default sem prefixo); `/signup` em qualquer locale redireciona login com next studio; `/terms` `/privacy` `/contact` `/pricing` redirecionam para `/info/[page]` localizada em breve; atalho `/s/[slug]/[route]` redireciona rota canónica ou 404 localizada. Footer sempre marca, copyright e links info reais, nunca botões mortos. Copy pt-BR brasileira: contato, embarque, nunca contacto/pickup visível. Antes de preview, curl nas URLs diretas en/es/pt e crawl de links internos.

## Consistência launch-ready (Jair, 1 Jan 2027)
- **Sempre pronto para lançar.** Imaginar um usuário chegando amanhã. Mesmo uma
  feature pequena tem de ser consistente e confiável.
- Double check de inconsistências em toda a aplicação antes de entregar:
  copy i18n sem mistura, pontuação e setas de rota consistentes, formato de
  preço por locale, alt de imagem exato, títulos de documento específicos por
  página e locale, footer e links legais reais.
- Nada visível de placeholder ou Em breve onde o destino já funciona. Info
  pages têm conteúdo real mínimo localizado. Destino sem feature real ou é
  removido ou fica inativo claro, nunca link quebrado.
- Sitemap inclui páginas públicas e info em todos os locales. Robots bloqueia
  login, studio e dashboard em todos os locales.

## Workflow primeiro. Impacto no cliente (Jair, 1 Jan 2027)
1. **Protótipo end-to-end de uma feature primeiro.** Fluxo completo clicável com exemplo real do mercado atual, 3 variantes na dúvida, preview para Jair validar. Só depois implementar a sério. Apagar lixo do protótipo após escolha.
2. **Validação de arquitetura antes de código ou Supabase.** Páginas, secções, tabelas, campos, relações e migrations discutidos com Jair. Diagramas coloridos no PR, sequência verdadeira SVG Parte A/B, participantes específicos com referência.
3. **Impacto no cliente prioriza backlog.** P0 bloqueia cliente vender ou viajante reservar. P1 core. P2 depois. Issues com relationships blocked_by, labels coloridas, Depends/Blocked/Blocks.
4. **GTM testa como cliente** ao terminar cada trabalho. Seed é GTM. DEV usa fixtures de teste, nunca seed na base.
5. **Launch consistency sempre.** Sem links partidos, inativos em breve, i18n sem mistura, sem placeholders de template visíveis, feedback em toda ação (copiar, guardar, loading por método), footer e info reais, 404 localizada, sitemap robots, sessão persistente.
6. **QA checklist no PR.** Preview, roteiro checklist com resultado esperado, testes exatos, screenshots só atuais, consola zero erros desktop e mobile, cliques reais nos fluxos críticos.

## Workflow skills. Layers + database design (Jair, 1 Jan 2027)
- Antes de protótipo: Layers `layers-orient` + `layers-conceptual-model` (jamiemill/layers-skills). Objetos, relações e vocabulário validados antes de ecrãs.
- Antes de migration: database design gate com Matt Pocock `domain-modeling` + `codebase-design` + `grill-with-docs` e `supabase-postgres-best-practices`. Não há skill Matt chamada database design. Diagramas e validação do Jair antes de Supabase.
- Identidade nunca email-only. Entidades de utilizador têm `user_id` FK `auth.users`. Email é snapshot. Waitlist: utilizador autenticado vê as próprias waitlists via RLS.
- Detalhe em `docs/workflow.md` e proposta `docs/proposals/waitlist-auth-identity.md`.

## Security gate

- CI workflows declare least-privilege `permissions:` (default `contents: read`). CodeQL Analyze actions + javascript-typescript must pass; open code-scanning alerts block merge unless triaged with written reason.
- Use eresus-pr-security-review and eresus-codeql-heuristics skills for PR security review and CodeQL triage. Never suppress without reason in PR.

## Workflow GTM first, prototype early, manual launched only (Jair, 1 Jan 2027)
- Full workflow `docs/workflow.md`. GTM owns backlog, priority by user
  impact. DEV conveyor in GTM order. Epics #62 E1 sell booking, #63 E2
  pickup, #64 E3 Google convert, #65 E4 operation money, #66 E5 launch
  reliable. Features #54-#61 in Project Roadmap #2. Manual #67.
  Wayfinder #7 map index.
- Order mandatory. GTM backlog impact, prototype e2e early 3 variants
  bottom navigation, GTM client test prototype, Jair chooses,
  architecture database design validated, implement, QA launch audit,
  Jair merge, production verify, manual.
- Prototype before architecture implementation for new flow. Error in
  prototype costs less. Real example Rio Ilha Grande. Full clickable
  flow, feedback every button, validation blocks invalid, URL state,
  language preserves selection, map address click highlights marker.
- Database design gate. Auth linked user_id, email snapshot only.
  Waitlist booking feedback user sees own records, RLS own. Nothing
  Supabase without Jair OK.
- Manual only launched tested available features. Screenshots desktop
  mobile, edge cases, pt en es, last verified, version. Prototype draft
  coming soon placeholder out of public manual. GTM signs checklist.
- Specific always. What where value next step. PR issue preview links
  clickable always.

## GitHub Project Roadmap #2 (Jair, 1 Jan 2027)
- Project https://github.com/users/jairpgjunior/projects/2 is source of
  truth. Status Priority Order Stage only in Project fields. Never labels
  for status priority order stage owner impact. Labels type only.
- Fields Status Backlog Ready In progress In review Done. Priority
  P0 P1 P2. Order 01 Base 02 Booking 03 Vender 04 Pagar 05 Operar
  06 Gerir. Stage Backlog Prototype Ready DEV In DEV In review GTM test
  Blocked Launched.
- DEV updates Project item at every PR test merge block change same
  moment. GTM owns Priority Order. Blocked also blocked_by relationship.
- Full transitions docs/workflow.md.
