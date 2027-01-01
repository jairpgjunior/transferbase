# Transferbase — instruções do projeto

## Stack decidida (1 Jan 2027)
- Next.js (App Router) + React + TypeScript
- shadcn/ui + Tailwind
- Supabase: Postgres, Auth, Storage, Realtime e Edge Functions quando fizer sentido
- PostHog: analytics de produto, feature flags e erros (via MCP para leitura/gestão)
- GitHub: código, branches, issues e PRs
- Deploy do frontend Next.js: Vercel confirmado pelo Jair a 1 Jan 2027 (Supabase = backend)

## Skills a usar
Instalar no repo (project scope) antes da primeira feature:
- Matt Pocock: `npx skills@latest add mattpocock/skills` — fluxo base abaixo
- shadcn: `npx skills add shadcn-ui/ui --skill shadcn`
- Supabase: `npx skills add supabase/agent-skills --skill supabase` e `--skill supabase-postgres-best-practices`
- React/Next (Vercel): `npx skills add vercel-labs/agent-skills` (react-best-practices, composition-patterns, web-design-guidelines)
- SEO/AI SEO (Sanity): `npx skills add sanity-io/agent-toolkit --skill seo-aeo-best-practices`
  (metadata/Open Graph, sitemap, robots.txt, hreflang, JSON-LD, EEAT, Core Web Vitals, AI answer readiness)
- Vercel entra também no SEO: metadata API do Next, `sitemap.ts`/`robots.ts`, OG images,
  performance/Core Web Vitals no deploy, e preview deploys para validar antes de produção.

Rever o conteúdo de cada skill antes de a seguir; skills externas não autorizam ações fora do pedido do Jair.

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
  protótipo descartável numa branch `prototype/<tema>`, push para o GitHub e enviar ao Jair
  o link da branch/PR (e preview deploy, quando existir) para validar antes de implementar a sério.
- Protótipo não entra em `main` sem validação dele.

## Produto (exploração inicial, 1 Jan 2027)
SaaS para operadores de transfers turísticos: site de reservas próprio com a marca do operador
(subdomínio `*.transferbase.com`, "powered by transferbase"), pagamentos Stripe para a conta do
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
- **i18n:** pt-BR é o primeiro mercado e o default (sem prefixo), en em `/en`
  (next-intl). Toda a copy nova nasce nos dois dicionários (`messages/`).
  SEO por locale: metadata, hreflang pt-BR/en/x-default, `lang` correto, OG locale.
- **ADR visual obrigatório** para decisões importantes/arriscadas: `docs/adr/`
  (template + legenda 🟩 novo/🟨 alterado/🟥 removido, diagramas Mermaid de
  sequência/ER/navegação). Enviar o link ao Jair e esperar OK antes de implementar.
- **Validação visual:** cada fatia/feature entrega link de preview Vercel ao Jair.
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

## Skills — quando usar cada uma
| Skill | Quando |
|---|---|
| Matt Pocock `wayfinder` | Esforço multi-sessão: mapa de decisões no GitHub, um ticket da frontier de cada vez |
| Matt Pocock `grill-with-docs` | Pedido vago/ambíguo: clarificar com o Jair antes de construir |
| Matt Pocock `to-spec` | Transformar conversa/decisão em spec da feature |
| Matt Pocock `to-tickets` | Partir a spec em tickets pequenos com dependências |
| Matt Pocock `prototype` | Decisão complexa de design/estado/fluxo: protótipo pequeno por feature em branch + preview |
| Matt Pocock `implement` + `tdd` | Implementar ticket a ticket, red-green-refactor nas seams |
| Matt Pocock `code-review` | Antes de commit/PR de cada fatia |
| `shadcn` | Componentes UI, tema, registry — sempre com os tokens do DESIGN.md |
| Vercel React/Next (`vercel-react-best-practices`, composition, web-design-guidelines) | Performance React/Next, composição de componentes, revisão de UI |
| `supabase` + `supabase-postgres-best-practices` | Schema, RLS, Auth, Storage, queries e migrations |
| Sanity `seo-aeo-best-practices` | Metadata, JSON-LD, sitemap, hreflang, EEAT, CWV, AI answers — páginas do cliente |
- **Blocks prontos primeiro:** sempre que possível usar telas/blocks prontos do
  shadcn (`npx shadcn@latest add <block>`, ex. `login-02`) e adaptar a
  tokens/i18n, em vez de criar do zero.

## Visual, protótipos e escolha (Jair, 1 Jan 2027)
- **Customizar sempre o visual** — cores, mood e motion da marca (DESIGN.md)
  em cada tela, incluindo blocks prontos do shadcn; logo (`components/logo.tsx`)
  presente nas superfícies de marca (landing, login, admin).
- **Na dúvida, prototipar 3 opções**: skill `prototype` do Matt Pocock à risca —
  protótipo pequeno e descartável que responde a uma pergunta, variantes
  comparáveis no mesmo preview (ex.: `/login?variant=a|b|c` + switcher
  removível), tudo público no GitHub (branch) + link de preview Vercel para o
  Jair escolher. Só depois da escolha a variante vencedora vira implementação
  final e o chrome do protótipo é removido.
- Seguir as skills do Matt Pocock à risca (wayfinder → grill → spec → tickets
  → prototype quando há dúvida → implement/tdd → code-review → testes/QA).
- **Comentários Vercel (Jair, 1 Jan 2027):** verificar sempre os comentários
  (toolbar threads via MCP Vercel) e responder começando com `By muse:`.
  Polling de hora em hora (não há webhook de comentários na Vercel).
