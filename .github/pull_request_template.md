<!-- Comentários neste PR e nas issues começam exatamente, na primeira linha,
com "By muse: DEV" no papel DEV ou "By muse: GTM" no papel GTM.
Sem título, emoji ou texto antes. Depois, linha em branco e o conteúdo. -->
## Preview
<!-- Link do preview Vercel atual. Atualizar a cada push relevante. -->
Preview:

## Roteiro de teste
<!-- Link obrigatório para docs/qa/roteiro.md. Checklist - [ ] por passo,
com resultado esperado em cada passo. -->
Roteiro: docs/qa/roteiro.md

## Validação manual (Jair)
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
mobile atuais apenas. Apagar imagens QA anteriores substituídas. -->
- [ ] Unit. Comando e contagem:
- [ ] E2E desktop + mobile, cliques reais. Comando e contagem:
- [ ] Lint, typecheck, build. Comandos:
- [ ] Consola zero erros. Esperado: sem console.error nem pageerror.

## Workflow. Impacto no cliente
- [ ] Discovery GTM ou dor real documentada
- [ ] Protótipo e2e validado pelo Jair, ou fast lane justificado
- [ ] GTM testou como cliente. Críticos corrigidos
- [ ] Auditoria launch consistency. Links, i18n, placeholders, feedback, footer, 404
- [ ] Lixo de protótipo e QA antigo apagado
- [ ] Comentários no PR e nas issues começam exatamente `By muse: DEV` ou `By muse: GTM`, conforme o papel
