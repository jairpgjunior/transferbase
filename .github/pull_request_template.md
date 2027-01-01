## GTM workflow
- [ ] Epic/feature issue linked, GTM impact order
- [ ] Labels herdadas da issue: uma `priority:now|next|later`, uma `order:01-base|02-booking|03-vender|04-pagar|05-operar|06-gerir`, uma `status:*`
- [ ] DEV atualizou `status:*` da issue e do PR nesta mudança: PR aberto `status:in-review`, QA/teste GTM `status:gtm-test`, falhou `status:in-dev`, bloqueado `status:blocked`, merge + produção verificada `status:launched` e fechar issue
- [ ] Prototype e2e 3 variants bottom navigation, GTM client tested, Jair chose. Or fast lane reason:
- [ ] Manual. Launched tested only, screenshots desktop mobile edge cases. Or not launched, manual excluded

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
