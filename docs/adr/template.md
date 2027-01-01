# ADR NNNN — Título da decisão

- **Estado:** Proposto | Aceite | Rejeitado | Substituído por NNNN
- **Data:** AAAA-MM-DD · **Risco:** Baixo | Médio | Alto · **Validar com Jair:** sim/não

## Contexto
Problema, forças em jogo, o que já existe.

## Decisão
O que decidimos, em frases curtas. Alternativas rejeitadas e porquê.

## Diagramas
Legenda: 🟩 novo · 🟨 alterado · 🟥 removido · ⬜ existente.

### Sequência (atores, módulos, tabelas, serviços externos)
```mermaid
sequenceDiagram
  actor V as Viajante
  participant Web as Next.js (Vercel)
  participant DB as Supabase Postgres
  participant Ext as Serviço externo
  V->>Web: ação
  Web->>DB: query
  Web->>Ext: chamada
```

### Base de dados (ER)
```mermaid
erDiagram
  OPERATORS ||--o{ BOOKINGS : recebe
```

### Fluxo de navegação (páginas → secções → componentes)
```mermaid
flowchart TD
  P[Página]:::new --> S[Secção]:::changed
  classDef new fill:#C8E6C9,stroke:#2E7D32,color:#17191F
  classDef changed fill:#FFF3CD,stroke:#B58900,color:#17191F
  classDef removed fill:#F8D7DA,stroke:#B02A37,color:#17191F
```

## Consequências
Positivas, negativas, custos, o que fica mais difícil.

## Riscos e mitigação
| Risco | Impacto | Mitigação |
|---|---|---|

## Validação
- [ ] Jair viu o ADR e aprovou (link enviado a AAAA-MM-DD)
- [ ] Protótipo pequeno validado (se aplicável) — link da branch/preview
