<!-- Comentários neste PR e nas issues começam exatamente, na primeira linha,
com "By muse: DEV" no papel DEV ou "By muse: GTM" no papel GTM.
Sem título, emoji ou texto antes. Depois, linha em branco e o conteúdo. -->
By muse: DEV

## Links para testar
<!-- SEMPRE no início da PR, antes de qualquer outro conteúdo (Jair, 2 Jan 2027).
Preview Vercel da branch com alias verificado, rota exata de teste clicável,
um link por variante A, B e C em protótipos, localhost fallback com porta e
rota exatas. Verificar cada link com resposta 200 antes de declarar pronto. -->
Preview Vercel desta branch:
- [ ] A:
- [ ] B:
- [ ] C:
Localhost (fallback):

## GTM workflow
- [ ] Epic/feature issue linked, GTM impact order
- [ ] Label type:* only. Project Roadmap #2 Status Priority Order Stage atualizados
- [ ] DEV atualizou Project Roadmap #2 nesta mudança: PR aberto In review, GTM test, falhou In DEV, bloqueado Blocked, merge + produção Launched Done
- [ ] Prototype e2e 3 variants bottom navigation, GTM client tested, Jair chose. Or fast lane reason:
- [ ] Manual. Launched tested only, screenshots desktop mobile edge cases. Or not launched, manual excluded

## Localhost (sem preview Vercel)
<!-- Previews Vercel esgotados: nenhum gate depende de preview deploy/link/SSO.
PR só abre depois do gate local completo. Registar comandos e URL exatos. -->
- [ ] Dev server local: `npm run dev -- --port 3000`
- [ ] URL local testada: http://localhost:3000
- [ ] Gate E2E em localhost: `npm run test:e2e` (build+start local, desktop+mobile)
- [ ] Screenshots desktop + mobile tirados do localhost, julgados visualmente

## Roteiro de teste
<!-- Link obrigatório para docs/qa/roteiro.md. Checklist - [ ] por passo,
com resultado esperado em cada passo. -->
Roteiro: docs/qa/roteiro.md

## Validação manual (Jair)
<!-- Passos numerados a partir do localhost acima. Sem link de preview. -->
- [ ] Passo 1. Esperado:
- [ ] Passo 2. Esperado:
- [ ] Passo 3. Esperado:

## Arquitetura. Validação do Jair
<!-- Decisões high level discutidas e validadas com o Jair antes de implementar.
Nada aplicado diretamente ao Supabase sem OK. ADR só com o já implementado. -->
- [ ] Decisões validadas com o Jair
- [ ] Migration proposta no PR, não aplicada sem OK

## Diagramas
<!-- Todos os elementos coloridos. Verde novo. Laranja alterado. Vermelho
removido. Neutro existente. Lifelines, barras de atividade e setas também.
Sequência verdadeira em SVG quando o Mermaid não colore participantes.
Sem boxes de agrupamento. Sem flowchart substituto. Participantes
específicos com referência entre parênteses. Diagrama grande em Parte A/B.
Sintaxe e render validados antes de publicar. -->
### Sequência
### ER
### Navegação

## QA
<!-- Testes exatos, features para QA, edge cases. Screenshots desktop e
mobile atuais apenas, tirados do localhost. Apagar imagens QA anteriores
substituídas. Gate local verde ANTES de abrir o PR; CI verde depois de
abrir, antes de declarar pronto. PR com todos os checks verdes, DEV pode fazer merge por conta própria (Jair, voz 2 Jan 2027). Revalidar checks, conflitos e comentários antes de cada merge. Conflito resolve-se na branch, retesta e só mergeia verde. Depois do merge, verificar produção e atualizar Project Roadmap #2. -->
- [ ] Unit. Comando e contagem:
- [ ] E2E desktop + mobile em localhost (build+start), cliques reais. Comando e contagem:
- [ ] Lint, typecheck, build. Comandos:
- [ ] Consola zero erros. Esperado: sem console.error nem pageerror.
- [ ] CI do GitHub verde (lint/typecheck/unit/build + Playwright E2E).
- [ ] Todos os checks verdes, sem conflito e comentários revalidados. DEV pode mergear por conta própria (Jair, 2 Jan 2027).

## Workflow. Impacto no cliente
- [ ] Discovery GTM ou dor real documentada
- [ ] Protótipo e2e validado pelo Jair, ou fast lane justificado
- [ ] GTM testou como cliente. Críticos corrigidos
- [ ] Auditoria launch consistency. Links, i18n, placeholders, feedback, footer, 404
- [ ] Lixo de protótipo e QA antigo apagado
- [ ] Branch deletada depois do merge (remota e local). Nunca deletar branch de PR aberto ou protótipo ativo
- [ ] Comentários no PR e nas issues começam exatamente `By muse: DEV` ou `By muse: GTM`, conforme o papel
- [ ] Links de preview/teste no início da PR, secção `## Links para testar` com rota exata por variante e localhost fallback, todos verificados 200
- [ ] Issue que ficar Blocked no Project Roadmap #2 assigned a @jairpgjunior
