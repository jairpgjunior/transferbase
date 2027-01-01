# Proposta booking variante A. Validação do Jair antes de implementar

Variante A escolhida pelo Jair, 1 Jan 2027. Busca segmentada.
De e para só pontos pré-configurados pelo operador. Sem endereço livre.
Exemplo Rio de Janeiro para Ilha Grande, van mais barco.

## Mapa. Mapbox vs Leaflet OSM vs MapLibre

| Opção | Token | Custo | Risco |
|---|---|---|---|
| Mapbox GL JS | Sim, conta e token público em env segura, nunca chat | 50.000 map loads mês grátis, depois $5 por 1.000 | Conta, billing, lock-in |
| Leaflet + tile.openstreetmap.org | Não | Grátis protótipo | Tiles OSM não são para produção pesada comercial, sem SLA, pode bloquear |
| MapLibre + OpenFreeMap | Não | Grátis, tiles vetoriais | Dependência serviço público, fallback necessário |

Recomendação. Protótipo com OpenStreetMap embed, sem token.
Produção MapLibre + OpenFreeMap por defeito, sem token nem custo por load.
Mapbox só se Jair quiser estilo próprio e fornecer token via Vercel env.
Pontos e rota são dados do operador, independentes do fornecedor do mapa.

## Arquitetura proposta. Nada aplicado ao Supabase

Páginas novas. Booking público na página da rota do operador.
Studio área de secções, imagens e FAQ editável.
Tabelas propostas. `route_points` pontos do operador com lat lng tipo pickup dropoff pier ordem janela.
`route_legs` trechos van barco com ponto origem destino duração incluído.
`bookings` reserva com departure passageiros bagagem total sinal estado.
`site_sections` secções visíveis ordem conteúdo FAQ imagens.
Campos em routes. Preço fixo, moeda, depósito percentual, bagagem incluída e extra, cancelamento.

## ER. Verde novo. Laranja alterado

```mermaid
erDiagram
    SITES ||--o{ ROUTES : "rotas"
    ROUTES ||--o{ ROUTE_POINTS : "pontos"
    ROUTES ||--o{ ROUTE_LEGS : "trechos"
    ROUTES ||--o{ DEPARTURES : "saídas"
    DEPARTURES ||--o{ BOOKINGS : "reservas"
    SITES ||--o{ SITE_SECTIONS : "secções"
    SITES {
        uuid id PK
        text slug
    }
    ROUTES {
        uuid id PK
        int deposit_percent "novo"
        int baggage_extra_cents "novo"
    }
    ROUTE_POINTS {
        uuid id PK
        uuid route_id FK
        text kind
        numeric lat
        numeric lng
        int sort_order
    }
    ROUTE_LEGS {
        uuid id PK
        uuid route_id FK
        text mode
        boolean included
    }
    DEPARTURES {
        uuid id PK
        uuid route_id FK
        timestamptz starts_at
        int capacity
    }
    BOOKINGS {
        uuid id PK
        uuid departure_id FK
        int passengers
        int total_cents
        text status
    }
    SITE_SECTIONS {
        uuid id PK
        uuid site_id FK
        text kind
        boolean visible
        int sort_order
    }
    class SITES,ROUTES,DEPARTURES changed
    class ROUTE_POINTS,ROUTE_LEGS,BOOKINGS,SITE_SECTIONS new
    classDef new fill:#C8E6C9,stroke:#2E7D32,color:#17191F
    classDef changed fill:#FFE0B2,stroke:#E65100,color:#17191F
```

## Navegação. Verde novo. Laranja alterado. Vermelho removido

```mermaid
flowchart LR
    Home["Homepage (app/[locale]/page.tsx)"]:::changed --> Site["Site operador (app/[locale]/s/[slug]/page.tsx)"]:::changed
    Site --> Route["Rota booking (app/[locale]/s/[slug]/routes/[route]/page.tsx)"]:::new
    Route --> Map["Mapa pontos (components/booking-prototype.tsx)"]:::new
    Route --> Checkout["Checkout. Em breve inativo"]:::new
    Studio["Studio (app/[locale]/studio/page.tsx)"]:::changed --> Sections["Secções imagens FAQ (components/site-sections.tsx)"]:::new
    OldB["Variante B cards"]:::removed
    OldC["Variante C passos"]:::removed
    classDef new fill:#C8E6C9,stroke:#2E7D32,color:#17191F
    classDef changed fill:#FFE0B2,stroke:#E65100,color:#17191F
    classDef removed fill:#F8D7DA,stroke:#B02A37,color:#17191F
```

## Sequência

Parte A busca e mapa. Parte B reserva e waitlist.
SVG gerados em `docs/diagrams/booking-a-sequence-a.svg` e `booking-a-sequence-b.svg`.
Participantes e linhas de atividade coloridos. Sem boxes de agrupamento.
