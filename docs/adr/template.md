# ADR NNNN — Título da decisão

- **Estado:** Proposto | Aceite | Rejeitado | Substituído por NNNN
- **Data:** AAAA-MM-DD · **Risco:** Baixo | Médio | Alto · **Validar com Jair:** sim/não

## Contexto
Problema, forças em jogo, o que já existe.

## Decisão
O que decidimos, em frases curtas. Alternativas rejeitadas e porquê.

## Diagramas
Legenda obrigatória em TODOS os diagramas: 🟩 verde novo · 🟧 laranja
alterado · 🟥 vermelho removido · ⬜ existente neutro. ER e sequência
também levam cores. Participantes de sequência são específicos: uma tabela,
um serviço ou API externa com endpoint, ou uma página ou componente, sempre
com referência entre parênteses (ficheiro, tabela ou rota do endpoint).
Nunca participante vago tipo "operators e sites".

### Sequência (atores, módulos, tabelas, serviços externos)
Diagrama de sequência verdadeiro. Nunca flowchart como substituto. Sem boxes
de agrupamento. Os participantes em si têm a cor. Como o Mermaid
sequenceDiagram não colore participantes individualmente, gerar SVG em
`docs/diagrams/` com caixas de participante, lifelines, barras de ativação e setas de
mensagem coloridas pelo estado do participante (verde novo, laranja
alterado, vermelho removido, neutro existente), pontas de seta na mesma cor.
Embutir a imagem no PR ou ADR.

![Sequência](docs/diagrams/exemplo-sequencia.svg)

### Base de dados (ER)
```mermaid
erDiagram
  OPERATORS ||--o{ BOOKINGS : recebe
  OPERATORS {
    uuid id PK
  }
  BOOKINGS {
    uuid id PK
    uuid operator_id FK
  }
  classDef new fill:#C8E6C9,stroke:#2E7D32,color:#17191F
  classDef changed fill:#FFE0B2,stroke:#E65100,color:#17191F
  classDef removed fill:#F8D7DA,stroke:#B02A37,color:#17191F
  class BOOKINGS new
  class OPERATORS changed
```

### Fluxo de navegação (páginas → secções → componentes)
```mermaid
flowchart TD
  P[Página]:::new --> S[Secção]:::changed
  classDef new fill:#C8E6C9,stroke:#2E7D32,color:#17191F
  classDef changed fill:#FFE0B2,stroke:#E65100,color:#17191F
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
