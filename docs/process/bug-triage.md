# Transferbase — processo de triage (bugs, chores, features)

Definido 1 Jan 2027 (pedido do Jair: triar tudo o que entra, saltar passos
quando possível). Skills Matt Pocock instaladas em `.agents/skills/`:
`triage` (máquina de estados de issues) e `diagnosing-bugs` (loop de
diagnóstico). Não há skill `qa` instalada — QA segue este processo +
`docs/qa-report-template.md` + Playwright.

## Intake — de onde entra trabalho

1. **Comentários Vercel** (toolbar threads nos previews): polling de hora em
   hora (não há webhook), respostas começam com `By muse:` — issue #40.
2. **Feedback na plataforma via PostHog** (surveys/widget, quando existir —
   #43, sobre a base #21): submissão ligada a utilizador/sessão/replay.
3. **Chat com o Jair** e **relatório diário PostHog** (#21: erros, trending,
   patterns, power users, pain points).
4. **GitHub** diretamente (templates em `.github/ISSUE_TEMPLATE/`).

Nada fica só no chat/thread: trabalho rastreável vira issue GitHub ou é
agrupado a uma existente (procurar duplicados antes de criar — título,
sinónimos e conceito de domínio, não só a frase do pedido).

## Triage — classificar antes de trabalhar

Cada item recebe, na issue:

- **Classe:** `bug` (está partido), `chore` (processo/infra/manutenção) ou
  `feature` (capacidade nova/melhoria). No grafo de labels isto mapeia para
  `type:task` (chore/bug de processo), `type:implementation` (feature/bug de
  código), ou `type:research|prototype|grilling` quando a decisão vem antes
  do código (wayfinder).
- **Prioridade:** `priority:P0` bloqueia login/lançamento ou pedido explícito
  do Jair; `P1` caminho core v1; `P2` v1 posterior/operacional.
- **Estado:** `ready` (frontier, pode começar) ou `blocked` (Blocked by não
  vazio). Só se trabalha a frontier, salvo pedido do Jair.
- **Dependências no corpo** (nunca omitir, `—` se vazio): `## Depends on`,
  `## Blocked by`, `## Blocks` — mantidos nos dois lados do grafo, sem
  ciclos (padrão completo em `docs/backlog.md`).
- **Decisões de produto são do Jair.** Triage classifica e recomenda; não
  decide âmbito, preço, política ou variante visual. Dúvida de
  design/estado/fluxo → `prototype` com 3 opções comparáveis + preview para
  ele escolher; após a escolha, apagar o lixo de protótipo na mesma fatia
  (#39).

## Reproduzir antes de corrigir (bugs)

- Skill `diagnosing-bugs`: primeiro um loop de feedback apertado que fica
  vermelho no bug exato — teste falhado na seam certa, de preferência
  Playwright E2E (desktop + mobile) com mocks de rede (nunca e-mails reais
  nem rate limits em teste).
- Sem repro: não hipotetizar. Pedir o que falta (passos, URL/preview,
  screenshot, conta/papel) e marcar a issue como à espera de info.
- Bug confirmado: minimizar o repro, corrigir na causa, o teste que estava
  vermelho fica como regressão.

## Fix → PR → merge

1. Branch pequena por issue/fatia (feature-by-feature, backlog por feature
   e não por tela; telas da exploração exatamente como `docs/screens/`).
2. Blocks prontos do shadcn primeiro, sempre customizados (tokens/mood/
   motion do `DESIGN.md`, logo nas superfícies de marca,
   `prefers-reduced-motion`). Copy nova em todos os dicionários i18n.
3. `implement` + `tdd` nas seams combinadas; `code-review` antes do PR.
4. **Gate obrigatório antes de entregar preview (#38):** Playwright E2E
   desktop+mobile + unit/lint/typecheck/build verdes. E2E local é o gate;
   contra o preview quando acessível (deployment protection/SSO — #41).
5. **Relatório QA no PR, com screenshots** desktop+mobile das telas-chave
   (`docs/qa/<data-ou-fatia>/`, URLs raw no comentário; template em
   `docs/qa-report-template.md`): comandos exatos, features para o Jair
   testar, edge cases.
6. **Jair faz merge dos PRs.** Muse nunca faz merge nem decide produto.
7. Ao fechar um bloqueador: atualizar `Blocked by`/`Blocks` das issues
   afetadas e trocar `blocked`→`ready` quando o último bloqueio cai.
   Responder no thread de origem (Vercel: `By muse:` + link da issue/PR).

## Fast lane — saltar passos quando possível

Trivial e reversível não precisa do ritual todo:

- **Saltar:** grilling/spec/tickets/prototype/ADR quando o pedido é claro,
  pequeno e sem decisão de produto; issue pode nascer já `ready` e curta.
  Correção de copy, label, doc ou config óbvia pode ir direto a branch+PR
  com a issue criada no mesmo movimento (ou só PR, se for resíduo de
  protótipo já decidido — #39).
- **Nunca saltar:** repro de bug não-trivial; E2E+QA com screenshots antes
  de preview (#38); labels de prioridade/tipo/estado e secções de
  dependência; apagar lixo de protótipo após escolha; OK do Jair em ADR
  arriscado e em decisões de produto; merge pelo Jair.
- **Escalar para o fluxo completo** (wayfinder → grill → spec → tickets →
  prototype 3 opções → implement/tdd → code-review → QA) quando há decisão
  de design/estado/fluxo, risco de dados/RLS/pagamentos/domínio, ou âmbito
  multi-sessão.

## Segurança

Sem tokens/keys no chat nem em issues/comentários; segredos só via fluxo
seguro ou env do provedor. `service_role` nunca no frontend. Feedback e
replay sem PII desnecessária (masking, consentimento LGPD/GDPR).
