# Transferbase — Design System

Fonte de verdade de design. Referência de UX: Airbnb (booking), **adaptada** — a
identidade é sempre a da Transferbase, vinda das telas da exploração (`docs/screens/`).

## Identidade (não negociável)
- Fonte **Figtree** 400/500/600/700. Headings 600, tracking apertado; UI/botões 700.
- Ink `#17191F`, muted `#555C69`, fundo `#F2F4F5`, cards brancos, accent único
  `#0B6FC2`, hairline `#E1E5E9`, input `#8A919D`, painel pálido `#E6EEF4`, mapa `#E4ECEA`.
- Botões pill (radius = altura/2; primário 56px), cards 20–36px, inputs 16px.
- Ilustrações = placeholders identificados por agora; destinos = fotografia real
  de alta qualidade (bancos públicos licenciados em produção).

## Do Airbnb: manter/adaptar
- **Fotografia lidera**: cards de destino/rota com foto grande, texto mínimo por baixo.
- **Search pill segmentada**: `De onde | Para onde | Quando | Passageiros`, com
  orbe circular de busca em accent. Expande ao focar (motion abaixo).
- Formas suaves, **um só accent usado com escassez** (CTA, links, estados ativos).
- Pesos de display modestos (600, nunca 800+), **um só nível de sombra**
  (`0 18px 40px rgba(23,25,31,.14)` em hover/destaque), grelha de espaçamento 8px.
- **Sticky booking card** na página da rota; picker de data + janela horária
  (janelas de 10–20min são o nosso "horário", não horas exatas).
- Skeleton/loading em listas e cards; **CTA sticky no fundo em mobile**;
  whitespace generoso + grelhas de cards densas; alvos de toque **≥48px**.

## Do Airbnb: excluir (não faz sentido aqui)
- Rausch `#ff385c` e qualquer rosa/vermelho de marca; fontes Cereal/Circular.
- Sub-marcas Luxe/Plus; tabs Homes/Experiences/Services.
- Corações de wishlist, "guest favourite", louros de rating.
- Preço por noite — o nosso preço é **por lugar/rota** (ex.: €76), sempre total claro.

## Motion ("motion bem foda", com gosto)
Tokens em `app/globals.css`: `--motion-fast 150ms`, `--motion-base 260ms`,
`--motion-slow 480ms`; `--ease-out cubic-bezier(.22,1,.36,1)`,
`--ease-spring cubic-bezier(.34,1.56,.64,1)` (só micro-recompensas).
- Entrada de página/secções: `tb-rise` (fade + 18px), stagger de 60–120ms.
- Cards: hover lift −4px + sombra única; foto zoom 1.05 (`tb-photo-zoom`).
- CTA: press scale .97 (`tb-press`); loading com texto + estado disabled.
- Search pill: segmentos expandem com `--motion-base`; orbe pulsa ao submeter.
- Skeleton: shimmer (`tb-skeleton`). Check-in sucesso: spring scale + cor success.
- ETA do motorista: pulse ring accent (`tb-eta-pulse`).
- Troca de locale: transição suave de rota (sem flash de layout).
- **`prefers-reduced-motion` sempre respeitado**: sem animações nem transforms.

## i18n e SEO de design
- pt-BR é o primeiro mercado (default, sem prefixo); en em `/en`.
- Copy curta, orientada à compra; páginas do cliente otimizadas para Google
  (metadata, hreflang pt-BR/en/x-default, JSON-LD, CWV) — ver ADR 0001.

## Blocks prontos
Usar blocks do shadcn sempre que possível (ex.: login = `login-02` split-screen)
e adaptar a tokens/i18n/motion daqui, em vez de desenhar do zero.
Login facilitado (Jair, 1 Jan 2027): interim link no e-mail ("clique no
link para entrar") e botão Google — sem senha, sem telefone na UI; código
OTP comentado até Resend (issue #20); reenviar com
cooldown, trocar e-mail, estados loading/erro/sucesso com motion.

## Logo
- Wordmark: "transfer" ink / "base" accent (sobre foto/dark: "transfer"
  branco / "base" `#7FC1EE`), via `Logo` em `components/logo.tsx`. Nunca
  recriar o wordmark em texto solto.
- **Ícone/mark escolhido (Jair, 1 Jan 2027): volante opção 6 "Tile"** —
  volante branco sobre tile azul accent de cantos arredondados, aro grosso,
  3 raios (esquerda/direita/baixo), **cantos arredondados** em todas as
  junções e **sem círculo central** — cubo sólido, nunca parecer uma
  pokebola. O tile mantém-se em todos os fundos (claro/dark/foto).
  **Padding do tile:** volante a ~64% do tile (scale 0.64, centrado) —
  respiro generoso entre símbolo e quadrado azul (Jair, 1 Jan 2027:
  espaçamento inicial era pouco); aplicar igual em logo e favicon.
  Rejeitados: rota com pontos pequenos, variante 6 "Base" e o primeiro
  volante solto ("ficou feio"). Explorações ficam em `/prototype/logo`.
- **Regra de legibilidade:** o mark tem de ler-se a **16px** (favicon/aba do
  browser) e em thumbnail — traço mínimo 6/48 (≈2px a 16px), pontos com
  raio ≥5/48, sem tracejados nem detalhe fino. Testar sempre 96/48/32/16px
  e fundos claro/escuro/accent antes de aprovar.
- **Consistência:** a opção vencedora é aplicada ao mesmo tempo em login,
  landing, thumbnails e favicon (`app/icon.svg` + `app/apple-icon.png`,
  substituindo o `favicon.ico`) — nunca ícones diferentes por superfície.

## Login: moods em protótipo (escolher 1)
Protótipo visual (skill `prototype`): mesmo formulário funcional
(OTP por e-mail + Google, sem senha), 3 moods em
`/login?variant=a|b|c` (default `a`), switcher flutuante removível
"Protótipo — escolhe o visual":
- **A · Foto destino**: split `login-02`, foto Douro/Pinhão com Ken Burns
  lento + overlay gradiente, logo branco + headline, stagger de entrada.
- **B · Card mood**: gradiente suave accent + pattern de pontos, route dots
  flutuantes, logo acima do card, entrada spring + hover lift, CTA pill.
- **C · Dark ink**: fundo ink, glow orb accent, linha de rota tracejada
  animada, card branco, slots OTP com pop ao focar.
Foto de destino em protótipo vem de banco público; produção usa fonte
licenciada (Unsplash/Pexels) — registar crédito/licença ao trocar.

## Motion: regras de delight
- Customizar sempre o visual: cores, mood e motion da marca em cada tela,
  mesmo partindo de blocks prontos — block cru nunca vai para validação.
- Delight com gosto: 1 momento "uau" por tela (foto viva, rota animada,
  spring de entrada), micro-recompensas nos pontos de ação (OTP, check-in,
  CTA), nunca animar tudo ao mesmo tempo.
- Tokens: fast 150 / base 260 / slow 480ms, ease-out padrão, spring só em
  micro-recompensas; loops ambientes lentos (Ken Burns 24s, glow 7s).
- `prefers-reduced-motion` desliga tudo, sempre. Motion nunca bloqueia
  leitura, foco ou toque (alvos ≥48px intactos).

- Logo v2 (1 Jan 2027): primeiro volante rejeitado ("ficou feio"); das 6
  variações refinadas em `/prototype/logo` o Jair escolheu a **opção 6
  Tile**, aplicada em logo + favicon (`app/icon.svg`).
