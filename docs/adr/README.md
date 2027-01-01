# ADRs — Architecture Decision Records

Decisões importantes/arriscadas ganham um ADR **visual** aqui e o link é enviado
ao Jair para validar **antes** de implementar. Um ADR por decisão, numerado.

## Legenda de cores (todos os diagramas)
- 🟩 **Novo** — verde (`#C8E6C9` fill, `#2E7D32` stroke)
- 🟨 **Alterado** — âmbar (`#FFF3CD` fill, `#B58900` stroke)
- 🟥 **Removido** — vermelho (`#F8D7DA` fill, `#B02A37` stroke)
- ⬜ Existente/sem mudança — cinzento/branco

```mermaid
flowchart LR
  N[Novo]:::new --> C[Alterado]:::changed --> R[Removido]:::removed
  classDef new fill:#C8E6C9,stroke:#2E7D32,color:#17191F
  classDef changed fill:#FFF3CD,stroke:#B58900,color:#17191F
  classDef removed fill:#F8D7DA,stroke:#B02A37,color:#17191F
```

## Índice
| # | Decisão | Estado | Risco |
|---|---------|--------|-------|
| [0001](0001-architecture-foundations.md) | Fundações: Next+Vercel, Supabase, multi-tenancy/domínio próprio, Stripe Connect, i18n pt-BR, SEO | Proposto — validar | Alto |

## Como usar
1. Copiar `template.md` para `NNNN-titulo.md`.
2. Diagramas Mermaid obrigatórios: sequência (atores/módulos/tabelas/serviços
   externos como colunas), ER da base de dados, fluxo de navegação
   (páginas/secções/componentes), sempre com a legenda de cores.
3. Enviar o link ao Jair; só implementar decisões arriscadas depois do OK.
4. Ao fechar: estado `Aceite`/`Rejeitado`/`Substituído por NNNN` e linha no índice.
