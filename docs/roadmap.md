# Roadmap Transferbase. Dores, delight e validação

Documento vivo para conversas com clientes (operadores de transfers),
validação de hipóteses e priorização. Não é promessa de data: é a ordem que
faz sentido hoje, revista a cada conversa real.

Como ler:

- **Prioridade**: P0 bloqueia vender ou lançar. P1 core da v1. P2 depois.
- **Esforço / Impacto**: P (pequeno), M (médio), G (grande).
- **Estado**: `agora` em construção ou pronto para validar. `a seguir`
  próxima fatia depois das dependências. `depois` futuro, sem compromisso.
- **Validação**: pergunta para conversa, protótipo para mostrar, ou métrica
  para medir depois de lançar. Dor sem validação não vira feature.

Decisões já tomadas (Jair, 1 Jan 2027): capacidade por veículo, lista de
espera sim, preço fixo por rota como padrão (preço inteligente é opção
avançada futura), subscrição SaaS sem comissão sobre o Stripe do operador,
SEO da página do operador como capacidade core.

## Como usar numa conversa com um operador (30 minutos)

1. **Ouvir primeiro (15 min).** Perguntas da coluna de validação, sem mostrar
   telas. Anotar as palavras exatas do operador e quantas vezes a dor aparece
   por semana.
2. **Mostrar o delight ligado à dor (10 min).** Um protótipo ou a interface
   real, nunca a lista inteira. Perguntar: "isto resolvia? O que falta?"
3. **Fechar com compromisso pequeno (5 min).** Piloto com uma rota, lista de
   espera para testar, ou segunda conversa com o sócio. Sem compromisso, a
   dor é hipótese fraca.
4. **Registar.** Atualizar este documento e as issues: dor confirmada sobe de
   prioridade, dor negada desce ou sai.

Sinais de dor real: o operador já paga por uma solução improvisada (planilha,
WhatsApp, agência), perde vendas concretas, ou gasta horas por semana nisto.
Sinais fracos: "seria giro", sem exemplo recente, sem custo atual.

## Dores do operador

| Dor | Hipótese | Como validar | Prioridade | Esforço | Impacto | Estado | Depende de |
|---|---|---|---|---|---|---|---|
| Reservas por WhatsApp e telefone, tudo manual | Um site de reservas próprio corta mensagens repetidas e erros de horário | Pergunta: "Quantas mensagens troca até fechar uma reserva? Mostre-me a última." Métrica: tempo até confirmar | P0 | G | G | a seguir | Site do operador, rotas, booking |
| Depende de agências e plataformas que cobram comissão | Canal direto com a marca dele e pagamento na conta dele aumenta a margem | Pergunta: "Que parte das vendas vem de terceiros? Quanto fica em comissões por mês?" | P0 | G | G | agora | Marca e site (#22), Stripe |
| Não aparece no Google quando o viajante procura a rota | Página otimizada por rota traz procura direta sem pagar anúncios | Pergunta: "Se pesquisar a sua rota no Google, quem aparece?" Métrica: impressões e cliques por página | P1 | M | G | a seguir | Site público do operador, SEO |
| Lugares vazios em saídas fracas e lotação noutras | Capacidade por veículo mais lista de espera recupera vendas perdidas e mostra onde pôr outro veículo | Pergunta: "Quantas vezes diz não por lotação? E quantos lugares vazios por semana?" | P1 | M | M | a seguir | Rotas, capacidade, booking |
| Preço igual para procura muito diferente | Preço fixo por rota basta para começar. Preço inteligente avançado só para quem já tem volume | Pergunta: "Muda preços por época ou dia? Como decide?" | P2 | G | M | depois | Booking com histórico, dados de procura |
| No-shows e cancelamentos em cima da hora | Pagamento antecipado e regras claras de cancelamento reduzem faltas | Pergunta: "Quantos no-shows no último mês? Quanto perdeu?" | P1 | M | M | a seguir | Pagamentos, gestão de reservas |
| Não sabe que rotas dão lucro | Painel com métricas por rota, ocupação e receita guia decisões | Pergunta: "Como sabe qual rota rende mais? Mostre-me os números." | P1 | M | M | depois | Booking, pagamentos, PostHog |
| Cobrar clientes fora do site é lento | Link de pagamento rápido fecha vendas por WhatsApp em minutos | Pergunta: "Como cobra uma reserva combinada por mensagem?" | P1 | P | M | depois | Stripe do operador, admin |
| Despesas de combustível em papel e reembolsos confusos | Submissão pelo motorista e pagamento pelo painel fecha o ciclo sem papel | Pergunta: "Como os motoristas apresentam combustível hoje? Quanto tempo demora a pagar?" | P2 | M | M | depois | Vista do motorista, admin |
| Medo de tecnologia e de ficar preso a uma plataforma | Onboarding guiado, marca própria e dinheiro na conta dele reduzem o medo | Protótipo: configurar marca e pagamentos em minutos. Pergunta: "O que o faria não avançar?" | P0 | M | G | agora | Onboarding (#22), Stripe guiado |

## Dores do viajante

| Dor | Hipótese | Como validar | Prioridade | Esforço | Impacto | Estado | Depende de |
|---|---|---|---|---|---|---|---|
| Não sabe onde esperar nem a que horas exatas | Ponto de pickup claro com janela de horário e mapa reduz ansiedade e chamadas | Protótipo da página da rota. Métrica: chamadas de "onde estão?" por reserva | P0 | M | G | a seguir | Rotas e pickups |
| Medo de pagar a um desconhecido | Marca do operador, pagamento seguro e confirmação imediata geram confiança | Pergunta em teste com viajantes: "Pagaria aqui? O que falta para confiar?" | P0 | M | G | a seguir | Site do operador, Stripe |
| Voo atrasa e não sabe se o transfer espera | Alterar a reserva sozinho e falar com o operador a partir da confirmação | Cenário no protótipo: mudar a hora em menos de um minuto | P1 | M | M | depois | Gestão de reservas |
| Veículo lotado e fica sem alternativa | Lista de espera com aviso quando abre vaga salva a venda e a viagem | Métrica: entradas na lista e conversão quando abre vaga | P1 | M | M | a seguir | Capacidade, booking, notificações |
| Não sabe se o motorista já vem | Tracking ao vivo com janela de chegada corta espera na rua e chamadas | Protótipo do tracking. Métrica: chamadas por pickup | P1 | G | G | depois | Vista do motorista, localização |
| Preço final pouco claro, com extras surpresa | Preço fixo por rota, total visível antes de pagar, sem surpresas | Teste de leitura da página: "Quanto paga no total?" | P1 | P | M | a seguir | Rotas, booking |

## Dores do motorista

| Dor | Hipótese | Como validar | Prioridade | Esforço | Impacto | Estado | Depende de |
|---|---|---|---|---|---|---|---|
| Lista de passageiros em papel ou mensagens soltas | Vista do dia com pickups ordenados e check-in por passageiro | Acompanhar um dia real ou simular com um motorista. Métrica: tempo por pickup | P1 | M | G | depois | Booking, vista do motorista |
| Não encontra o ponto de pickup | Link direto para Google Maps ou Waze em cada pickup | Pergunta: "Quantas vezes se perde ou atrasa por causa do local?" | P1 | P | M | depois | Rotas e pickups |
| Passageiro não aparece e não sabe quanto esperar | Regra de espera visível e contacto rápido com o passageiro | Pergunta: "O que faz hoje quando alguém não aparece?" | P2 | P | M | depois | Check-in, notificações |
| Reembolso de combustível demora e dá discussão | Foto do recibo na hora e estado do pagamento visível | Pergunta: "Quanto tempo até receber o combustível?" | P2 | M | M | depois | Despesas de combustível |

## Features de delight

O momento "uau" de cada área. Cada uma só entra quando a dor ligada está
validada ou quando é barata e reforça a venda.

| Delight | Hipótese | Como validar | Prioridade | Esforço | Impacto | Estado | Depende de |
|---|---|---|---|---|---|---|---|
| Site com a marca em minutos (logo, cores, endereço web) | Ver o próprio site pronto na primeira sessão cria compromisso | Protótipo real do Studio (#22). Métrica: tempo até guardar a marca | P0 | M | G | agora | Onboarding, storage de logos |
| Lista de espera inteligente | Avisar quem espera quando abre vaga transforma um não numa venda | Métrica: vagas recuperadas por mês e tempo até preencher | P1 | M | M | a seguir | Capacidade por veículo, booking, notificações |
| Tracking ao vivo do motorista | O viajante vê o motorista a chegar e deixa de ligar | Protótipo com mapa. Métrica: chamadas por pickup antes e depois | P1 | G | G | depois | Vista do motorista, localização em tempo real |
| Link de pagamento rápido | Gerar link e receber em minutos fecha vendas fora do site | Pergunta ao operador com o fluxo na mão. Métrica: links pagos sobre links criados | P1 | P | M | depois | Stripe, admin |
| SEO que ranqueia a rota | Aparecer nos primeiros resultados do Google traz procura sem comissão | Métrica: posição, impressões e reservas orgânicas por rota | P1 | M | G | a seguir | Site público, páginas por rota, SEO técnico |
| Inteligência no painel admin | Ocupação, receita por rota e alertas de lotação guiam a semana | Protótipo do painel com dados do próprio operador. Pergunta: "Que decisão tomava com isto?" | P1 | M | M | depois | Booking, pagamentos, PostHog |
| Despesas de combustível sem papel | Motorista fotografa, operador aprova e paga, tudo registado | Piloto com um motorista. Métrica: dias até reembolso | P2 | M | M | depois | Vista do motorista, admin |
| Insights de feedback e PostHog | Saber onde os viajantes desistem e o que pedem melhora a conversão | Métrica: funil de reserva e temas de feedback por mês | P1 | P | M | depois | PostHog, feedback na plataforma |
| Preço inteligente avançado | Sugerir preço por procura e ocupação aumenta receita sem trabalho manual | Só com histórico: comparar receita com e sem sugestão numa rota | P2 | G | M | depois | Booking com volume, dados de procura |
| Check-in do passageiro num toque | Confirmar embarque e abrir navegação sem sair da lista do dia | Teste com motorista em rota simulada. Métrica: segundos por check-in | P1 | P | M | depois | Vista do motorista |
| Alterar e cancelar sem ligar | O viajante resolve sozinho e o operador só vê o resultado | Métrica: alterações self-service sobre total de alterações | P1 | M | M | depois | Gestão de reservas, regras de cancelamento |
| Homepage que mostra a interface real | Mostrar o produto real, e não ilustrações, vende melhor e define expectativas | Métrica: conversão da homepage para criar site | P1 | P | M | agora | Cada feature construída substitui um placeholder |

## Ordem sugerida

1. **Agora**: onboarding e marca (#22), homepage com lista de features e
   interface real, validação com operadores usando este documento.
2. **A seguir**: site público do operador com domínio, rotas e pickups com
   capacidade por veículo, booking com preço fixo, lista de espera,
   pagamentos Stripe, SEO das páginas de rota.
3. **Depois**: gestão de reservas self-service, tracking ao vivo, vista e
   check-in do motorista, painel admin com inteligência e links de
   pagamento, despesas de combustível, insights PostHog e feedback.
4. **Mais tarde, só com volume**: preço inteligente avançado e automações
   sobre dados reais de procura.

## Regras de priorização

- Dor validada com custo atual ganha de delight giro.
- Dependência bloqueante ganha de tudo: sem site e booking, não há tracking
  nem inteligência para mostrar.
- Esforço pequeno com impacto médio entra como fatia fina, sem atrasar o P0.
- Cada feature nova entra na lista da homepage nos três idiomas e substitui
  o placeholder correspondente pela interface real.
- Depois de lançar, a métrica decide: sem uso ou sem efeito, simplifica ou
  remove.

## Blind spots das auditorias GTM Rio ⇄ Ilha Grande (1 Jan 2027)

Comparação do relatório gratuito GTM (Easy 16/100, Rupe 29, Paradise 58,
Top 68) com backlog e roadmap acima. Itens abaixo não estão explícitos nas
issues atuais ou estão escondidos dentro de features genéricas. Estado
`proposto` significa para o Jair analisar. Nada aqui é compromisso nem
decisão de arquitetura. Dificuldade: P pequeno, M médio, G grande.

| Item | Evidência na auditoria | Prioridade | Dificuldade | Impacto | Estado | Depende de |
|---|---|---|---|---|---|---|
| Secção FAQ por operador e por rota, editável, com schema SEO | Easy e Rupe mandam preço, horário, barco e cancelamento para WhatsApp. FAQ boa desvia conversa repetida e ranqueia perguntas reais | P0 | P | G | proposto | Site público #23, SEO #33 |
| Rota multi-trecho van mais barco como um produto | Barco incluído ou não é ambíguo na Easy. Cais, espera de conexão e destino na ilha mudam a compra | P0 | M | G | proposto | Rotas #24, departures #25 |
| Total completo antes de pagar. Taxa turística, depósito, resto, mala extra, criança, zona e aeroporto | Paradise exclui TurisAngra sem valor e mala extra custa R$100 no checkout e R$150 na FAQ. Top não mostra breakdown | P0 | M | G | proposto | Booking #26 #27, checkout #29 |
| Pix e métodos locais do Brasil além de cartão | Operadores cobram Pix, cartão, PayPal e Cielo. Roadmap só fala Stripe genérico | P0 | M | G | proposto | Stripe #28 #29, entidade BR |
| Zonas de pickup com cobertura, exclusões e pontos de encontro | Paradise vende Barra e Recreio e a FAQ contradiz. Top exige endereço exato antes do preço | P0 | M | G | proposto | Rotas #24 |
| Hora exata de pickup automática na véspera | Mercado confirma por WhatsApp até às 20h ou 22h. Sem isto o WhatsApp continua a ser o sistema | P1 | M | G | proposto | Booking, notificações, motorista #35 |
| Duração e chegada honestas, com buffer de conexão e guia de voo | Top anuncia 2h30 para até 4h05. Rupe anuncia 2h30 sem chegada. Viajante planeia mal | P1 | P | M | proposto | Rotas #24 |
| Confiança e legal gerados. CNPJ, Cadastur, termos, cancelamento, reviews | Rupe tem políticas vazias e CNPJ em formato CPF. Easy não mostra CNPJ nem termos | P1 | P | M | proposto | Site #23, cancelamento #32 |
| WhatsApp híbrido, não só substituição | Operador vive no WhatsApp. Contexto da reserva, templates da véspera e link de pagamento dentro da conversa | P1 | M | G | proposto | Payment links #30, notificações |
| Add-ons claros. Mala extra, cadeira de criança, prancha, bicicleta, acessibilidade, animal | Mala extra é disputa real. Criança no colo, assento e idade variam por operador | P1 | P | M | proposto | Booking #26, total completo |
| Compartilhado, privado e VIP sem misturar unidade | Rupe mistura por pessoa e por grupo. Top mistura card privado R$289 com linha R$220 | P1 | M | M | proposto | Rotas #24, capacidade #25 |
| Disponibilidade honesta. Lugares reais, cutoff mesmo dia, antecedência mínima | Top diz poucas vagas nas três saídas sem número. Paradise mostra vagas e isso vende | P1 | P | M | proposto | Departures #25, waitlist |
| Performance mobile com orçamento. Hero leve, CTA visível, alvos 44px, nada fixo sobre compra | Paradise hero em vídeo começa em branco. Popup, cookie e WhatsApp flutuante cobrem conteúdo | P1 | M | M | proposto | Site #23, QA #38 |
| Conteúdo traduzido por rota com URL própria e formatos locais | Inglês partido nos quatro. Data, moeda e FAQ ficam em português | P1 | M | M | proposto | i18n #42, SEO #33 |
| Disrupção por mar e tempo. Barco cancelado, remarcação, reembolso, aviso | Ilha depende de flexboat. Roadmap trata cancelamento do viajante, não do operador | P1 | M | M | proposto | Change #31, cancel #32, notificações |
| Importação do operador atual. Rotas, preços e FAQ a partir do site existente | Draft GTM manual não escala. Paytour e TourOn já têm dados presos | P1 | M | G | proposto | Draft GTM, onboarding #22 |
| Funil por rota e recuperação de checkout abandonado | PostHog genérico não diz onde a rota perde. Agregador fica com a venda | P1 | M | M | proposto | PostHog #21, booking |
| Sincronização com agregadores e canais | 12Go, GetYourGuide e Bookaway vendem o mesmo lugar. Sem sync há overbooking | P2 | G | M | proposto | Capacidade #25, booking |
| Reviews pós-viagem e prova social verificada | Reviews contraditórias ou escondidas tiram confiança no pré-pagamento | P2 | M | M | proposto | Booking, notificações |
| Rede multi-cidade e volta aberta | Rio, Paraty, Búzios, Arraial e Ilha ligam-se. Uma rota isolada vende menos que a rede | P2 | G | M | proposto | Rotas #24 |
| Tool interna GTM. Auditoria, screenshots desktop e mobile, relatório e draft por cliente | Relatório gratuito é a arma de venda. Não é feature do produto, é pipeline interno | P0 | M | G | proposto | Draft privado, script Playwright |

Leitura rápida para analisar depois:

1. P0 de produto que o backlog esconde: FAQ, multi-trecho, total completo,
   Pix, zonas de pickup.
2. P0 de GTM: tool interna de auditoria e draft. Sem ela cada relatório é
   trabalho manual.
3. P1 barato e visível: duração honesta, confiança legal, add-ons,
   disponibilidade honesta.
4. P2 só com volume: agregadores, reviews, rede multi-cidade.
