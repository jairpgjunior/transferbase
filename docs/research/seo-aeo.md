# Research — SEO/AEO para páginas dos operadores (ticket #13)

Data: 1 Jan 2027. Recomendações apenas; nenhuma decisão de produto tomada.
Objetivo (Jair): o viajante pesquisa no Google e a página final do operador
ranqueia nos primeiros resultados e vende. Primeiro mercado Brasil (pt-BR),
en secundário. Um operador = um site, domínio próprio na v1 (+ subdomínio
`*.transferbase`).

Skill local já instalada: `.agents/skills/seo-aeo-best-practices` (Sanity) —
metadata/OG, sitemap, robots, hreflang, JSON-LD, EEAT, CWV, AI-answer readiness.
Pontos dela incorporados abaixo; onde a orientação 2026 do Google a corrige
(llms.txt, FAQ schema), segue-se o Google.

## TL;DR / recomendação

1. **SEO é feature de dados, não de template:** cada página de rota só existe/
   indexa se tiver dados reais e únicos — preço, horários, pontos de pickup,
   duração, capacidade, política de cancelamento, fotos e avaliações. Páginas
   programáticas finas = risco de *scaled content/doorway abuse*.
2. **Um canonical por operador:** domínio próprio é o canonical; subdomínio
   redireciona (301) ou fica `noindex` até o domínio ligar. Nunca os dois
   indexáveis com o mesmo conteúdo (duplicação + equity dividido).
3. Infra multi-tenant host-aware desde o dia 1: `metadataBase`, canonical,
   hreflang, `sitemap.xml` e `robots.txt` gerados **por tenant/host**, nunca
   hardcoded para transferbase.com.
4. AEO = SEO bem feito + respostas diretas: sem llms.txt como alavanca (Google
   ignora), sem FAQ schema a prometer rich results. Ganha quem é indexado,
   rápido, específico e citável (preço/horário/política em texto visível).

## Arquitetura de páginas (programmatic route pages)
- Hierarquia navegável: `/` (operador) → `/rotas` → `/rotas/aeroporto-x-para-y`
  (+ inversa como página própria só se a rota inversa for vendida de facto).
  Intenção BR: "transfer aeroporto de Guarulhos para Campos do Jordão",
  "van compartilhada aeroporto…", preço no título/H1 quando estável.
- Página de rota = landing de compra: preço "a partir de R$…", próximos
  horários, pontos de pickup com janela (10–20 min), duração, bagagem,
  cancelamento, avaliações reais, FAQ visível, CTA de reserva. Conteúdo
  answer-first no topo (resumo citável em 2–3 frases).
- **Guardrails anti-spam:** só publicar rota com inventário real; combinações
  vazias/sem preço ⇒ `noindex` ou não gerar; nada de páginas por variação de
  keyword/cidade que funilam para a mesma reserva; texto gerado por IA só com
  factos da BD e revisão — Google penaliza páginas em escala sem valor novo,
  "no matter how it's created".
- Páginas de destino/cidade só com conteúdo próprio (guia, pontos, fotos),
  ligadas às rotas — não doorway.
- `noindex`: checkout, pagamento, gerir reserva, tracking, login, admin,
  motorista, resultados de pesquisa e URLs com parâmetros de data/passageiros
  (canonical para a rota limpa).

## Técnico Next.js multi-tenant
- Resolver tenant por Host (allowlist de domínios verificados; nunca confiar
  em Host arbitrário) no proxy/middleware; reescrever para `[tenant]` interno.
- `generateMetadata` por página: title/description únicos por rota+locale,
  canonical self-referencing no domínio do operador, OG/Twitter com imagem do
  destino, `metadataBase` = origem do tenant.
- **hreflang:** pt-BR default sem prefixo, en em `/en`, `x-default` → pt-BR;
  alternates recíprocos em todas as páginas e no sitemap
  (`alternates.languages`). Preço/moeda coerentes por locale (BRL no pt-BR).
- **Sitemap por tenant:** route handler host-aware (`/sitemap.xml` só com URLs
  desse domínio, `lastModified` real da BD, hreflang incluído); sharding só
  quando necessário (limite 50k URLs/50MB). `robots.txt` por tenant a apontar
  para o seu sitemap, bloquear admin/checkout/API; previews `*.vercel.app`
  sempre `noindex`/disallow.
- SSR/ISR para páginas públicas (HTML completo para crawler, sem depender de
  JS para preço/horários); cache por tenant+locale com invalidação ao editar
  rota/preço.
- Search Console: propriedade por domínio de operador (verificação assistida
  no onboarding) + propriedade agregada Transferbase para monitorização.
  Submeter sitemap no onboarding e ao ligar domínio próprio.

## JSON-LD (schema.org)
- `@graph` por página, valores **iguais ao visível** (divergência = spammy
  structured data):
  - Home: `LocalBusiness` (ou subtipo mais específico aplicável) com `@id`,
    nome, endereço/área servida, telefone/WhatsApp, horários, logo, `sameAs`.
  - Rota: `TouristTrip` (provider → `@id` do operador, `tripOrigin`/itinerary
    com pickup points) + `Offer` (price, priceCurrency BRL, availability,
    validFrom/Through) + `BreadcrumbList`.
  - Avaliações só reais e visíveis (`AggregateRating` sem reviews inventadas).
- Expectativa honesta: Google não tem rich result dedicado para TouristTrip;
  o valor é desambiguação para Search/AI e consistência. LocalBusiness e
  breadcrumbs são os que têm features. Validar com Rich Results Test/validator.
- FAQ: manter perguntas/respostas visíveis (ajuda utilizador e citação), mas
  FAQ rich results foram retirados/restritos — não vender como ganho SERP.

## Core Web Vitals e performance
- Alvos p75 mobile: **LCP ≤2,5s, INP ≤200ms, CLS ≤0,1** (inalterados em 2026).
- Página de rota leve: hero image otimizada (`next/image`, dimensões fixas,
  prioridade só no LCP), fontes com `display=swap`/preload, JS mínimo fora do
  widget de reserva, sem banners que empurram layout (consentimento LGPD
  incluído — reservar espaço/overlay sem CLS).
- Medir campo real (CrUX/Search Console + RUM próprio via PostHog web vitals)
  por template e por tenant; orçamento de performance no CI (Lighthouse) para
  landing e rota.

## AEO / citações em LLM
- Google (2026): AI Overviews/AI Mode usam o ranking/qualidade normal; **sem**
  ficheiros/markup especiais — llms.txt é ignorado pelo Google Search, schema
  especial não é requisito. Otimizar para AI = otimizar para Search.
- O que ajuda a ser citado (Google + outros motores): página indexada e
  snippet-eligible, factos específicos e verificáveis em texto (preço,
  duração, pickup, cancelamento), autoria/EEAT do operador (quem é, anos,
  avaliações, fotos reais), frescura (preços/horários atualizados, data
  visível), estrutura clara com headings-pergunta e tabelas (horários/preços).
- Crawlers: decidir explicitamente no robots por tenant — permitir bots de
  *retrieval* (ex.: OAI-SearchBot, PerplexityBot, Claude-SearchBot) se
  queremos citações; bots de treino são decisão separada do operador.
  llms.txt opcional de baixo custo, sem expectativa de ranking.
- Medir: relatório de generative AI no Search Console (cliques/CTR), referrals
  de ChatGPT/Perplexity no PostHog, queries com impressões sem clique.
- Google Business Profile do operador com link para o seu site (não para
  marketplace) + reviews — sinal local forte para "transfer perto de mim".

## Riscos
- Duplicação subdomínio vs domínio próprio a dividir ranking do operador.
- Páginas programáticas finas ⇒ scaled content/doorway abuse, manual action
  pode afetar o domínio do operador (e a reputação da plataforma).
- Preço/horário desatualizado em página indexada/citada ⇒ reclamações e
  perda de confiança; precisa de invalidação de cache fiável.
- Operadores novos sem autoridade/reviews não ranqueiam só com técnica —
  prometer "primeiros resultados" sem conteúdo/links/reviews é risco comercial.
- Consentimento/analytics e widgets pesados a degradar CWV nas money pages.

## Perguntas abertas (máx. 3)
1. Domínio próprio é canonical desde o início (subdomínio só redirect/noindex),
   ou o subdomínio ranqueia primeiro e migra depois?
2. Quem produz o conteúdo único por rota/destino (operador no onboarding,
   Transferbase, ou IA assistida com revisão) e que mínimo exigimos para indexar?
3. Permitimos crawlers de AI retrieval/treino nas páginas dos operadores por
   defeito, ou é opt-in por operador?

## Fontes
- Skill local: `.agents/skills/seo-aeo-best-practices` (SKILL.md + references)
- Schema tour operator: https://novasapienlabs.com/insights/geo-for-adventure-tourism/booking-page-schema
- Programmatic SEO e políticas Google: https://rbnetwork.my/seo/programmatic-seo-spam-policy/
- AI Overviews, o que o Google diz: https://roughworks.ca/blog/google-ai-overviews-seo/
- AEO/llms.txt, posição Google: https://toolvance.tech/en/blog/google-ai-search-optimization-what-matters
- Core Web Vitals (Search Console): https://support.google.com/webmasters/answer/9205520
- Next.js multi-domain sitemap/robots: https://rentry.co/32917-engineering-host-aware-sitemaps-canonical-urls-and-multi-region-seo-in-next-js
