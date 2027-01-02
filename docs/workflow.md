# Workflow Transferbase. Impacto no cliente primeiro

Aprovado pelo Jair, 1 Jan 2027. Nenhuma feature nova começa sem passar as etapas.

| Etapa | Owner | Input | Output | Done |
|---|---|---|---|---|
| 1 Discovery GTM | GTM | Mercado, sites parceiros, dores | Relatório, screenshots, draft spec | Dor e preço reais documentados |
| 2 Protótipo e2e | DEV | Exemplo real do mercado | Preview clicável fluxo completo, 3 variantes na dúvida | Jair valida variante |
| 3 Arquitetura | DEV + Jair | Protótipo validado | Diagramas coloridos sequência ER navegação Parte A/B | Jair aprova páginas tabelas campos migration |
| 4 Implementação TDD | DEV | Arquitetura aprovada | Código, testes críticos | Unit lint typecheck build verdes |
| 5 QA checklist | DEV | Preview | Roteiro checklist, cliques reais, consola, desktop mobile, screenshots atuais | CI verde, zero console errors |
| 6 Teste cliente GTM | GTM | Preview | Relatório visão cliente operador e viajante | Críticos corrigidos ou issue priorizada |
| 7 Auditoria launch | DEV | Produto inteiro | Consistência links i18n placeholders feedback footer 404 sitemap | Launch ready mesmo feature pequena |
| 8 Merge e produção | Jair + DEV | PR completa | Merge Jair, verificação produção | Produção 200, issue fechada, dependentes desbloqueados |
| 9 Limpeza | DEV | Escolha feita | Protótipo e QA antigos apagados | Sem lixo, só screenshots atuais |

Regras sempre. Sem placeholders de template visíveis. Sem links partidos. Inativo em breve claro. Feedback em toda ação. Copiar, guardar e loading por método. i18n pt-BR en es sem mistura. Seed é GTM. Nada Supabase sem OK do Jair. Backlog por impacto no cliente. P0 bloqueia vender ou reservar. Relationships blocked_by, labels coloridas. Issue em Stage Blocked no Project Roadmap #2 (https://github.com/users/jairpgjunior/projects/2) fica assigned a @jairpgjunior no mesmo passo (Jair, 2 Jan 2027).
