# Roteiro de teste QA. Checklist obrigatório por fatia
QA é a última camada antes do Jair. Nada chega a ele sem este roteiro verde.
Formato obrigatório (Jair, 1 Jan 2027): checklist `- [ ]` por passo, com
resultado esperado em cada passo. Vale neste ficheiro e no comentário da PR.

## Pré-condições
- [ ] Branch da fatia com build local. Esperado: build sem erros.
- [ ] Dev server local no ar (`npm run dev -- --port 3000`). Esperado: `http://localhost:3000` responde; Screenshots Playwright correm contra esse dev server; gate E2E completo corre em localhost build+start (`npm run test:e2e`). Sem preview Vercel (previews esgotados, fora do workflow).
- [ ] Gate local completo antes de abrir PR. Esperado: unit/lint/typecheck/build + E2E localhost verdes; CI verde depois de abrir o PR.
- [ ] Supabase Auth mockado nos E2E. Esperado: nenhum e-mail real enviado.
- [ ] Usuário de teste `qa+transferbase@example.com` mantido. Esperado: nenhum dado real usado.
- [ ] Cleanup no fim da corrida. Esperado: dados de teste apagados, usuário pode ficar.

## Login e sessão (cliques reais, desktop + mobile)
- [ ] Abrir homepage e clicar Create your site. Esperado: vai para `/studio` e, sem sessão, para `/login?next=/studio`.
- [ ] Clicar Continuar com Google. Esperado: só o botão Google mostra loading. O botão Enviar link não mostra loading nem `aria-busy`.
- [ ] Voltar ao login, preencher e-mail válido e clicar Enviar link de acesso. Esperado: só o botão de e-mail mostra loading. O botão Google não mostra loading.
- [ ] Confirmar pedido magic link. Esperado: POST `/auth/v1/otp` com redirect para a origem atual `/auth/callback?next=/studio`, nunca produção a partir de localhost.
- [ ] Confirmar clique Google. Esperado: URL authorize com `provider=google` e `redirect_to` na origem atual com `next=/studio`.
- [ ] Abrir callback sem code ou com erro. Esperado: volta ao login com mensagem de erro visível e destino guardado. Sem loop silencioso.
- [ ] Abrir callback com `next` externo. Esperado: bloqueado, sem open redirect.
- [ ] Com sessão válida, recarregar e navegar home, dashboard e studio. Esperado: sessão persiste, sem novo login.
- [ ] E-mail vazio, inválido e longo. Esperado: erro claro, sem pedido ao Supabase.
- [ ] Rate limit 429 mockado. Esperado: mensagem clara, sem erro cru.

## Navegação e i18n
- [ ] Percorrer todos os links internos da homepage. Esperado: nenhum 404.
- [ ] Clicar destinos não prontos. Esperado: inativos com em breve, sem navegação.
- [ ] Trocar idioma pt-BR, en e es pelo dropdown. Esperado: copy traduzida, sem overflow mobile.
- [ ] Consola do browser durante todo o roteiro. Esperado: zero `console.error` e zero `pageerror`.

## Studio. Brand setup (#22)
- [ ] Sem sessão abrir `/studio`. Esperado: redirect login com destino Studio.
- [ ] Com sessão abrir Studio. Esperado: empresa, slug, cor e logo carregam. Prévia do telemóvel atualizada.
- [ ] Editar nome, slug e cor. Esperado: slug sanitizado ao vivo e prévia atualiza na hora.
- [ ] Enviar logo válido e guardar. Esperado: mostra Salvo e persiste após reload.
- [ ] Slug duplicado, reservado e curto. Esperado: erro claro, sem marcar salvo.
- [ ] Logo inválido ou maior que 2 MB. Esperado: erro claro, prévia intacta.
- [ ] Homepage secção features. Esperado: máximo 8 cards com mockup, waitlist incluída.

## Veredito
- [ ] Screenshots desktop e mobile julgados visualmente. Esperado: layout e copy corretos, destaque só em passos críticos.
- [ ] Imagens QA anteriores apagadas. Esperado: só screenshots atuais referenciados na PR.
- [ ] Relatório QA na PR. Esperado: comandos localhost e URL local testada, roteiro linkado, checklist manual, comandos e contagens exatas, screenshots atuais do localhost, CI verde. Sem link de preview Vercel.

## Site público, draft e rotas (#23 #24 #25)
- [ ] Homepage clicar visão do viajante. Esperado: abre `/s/vagalume` sem 404.
- [ ] Site público ver rota e preço fixo. Esperado: legs incluídos e pickup windows visíveis.
- [ ] Clicar Ver rota. Esperado: página SEO da rota abre com preço e pickups.
- [ ] Abrir draft sem token. Esperado: 404 sem vazar dados.
- [ ] Abrir draft com token secreto. Esperado: prévia privada com van e barco.
- [ ] Botão Reservar. Esperado: inativo em breve, sem 404.
- [ ] Studio criar rota, saída com capacidade e publicar. Esperado: salvo com RLS owner.

## Site público e rota SEO localizada (fixture Ilha Grande, sem seed)
- [ ] Abrir `/en/s/easy-transfer/routes/rio-ilha-grande` em E2E. Esperado: tudo em inglês, Boat, FAQ em inglês, zero strings em português.
- [ ] Abrir rota pt-BR e es. Esperado: copy completa no idioma, sem mistura.
- [ ] Ver title, canonical, hreflang pt-BR en es x-default e JSON-LD Trip mais FAQPage. Esperado: presentes e localizados.
- [ ] Confirmar base sem operadores seed. Esperado: só sites reais do Jair, seed é do GTM.

## GTM retest consistência (1 Jan 2027)
- [ ] /en/xyz mostra Page not found com volta /en. Esperado 404 localizado.
- [ ] /es/xyz mostra Página no encontrada. Esperado 404 localizado.
- [ ] /pt redireciona /. Esperado home pt-BR.
- [ ] /en/signup redireciona /en/login next studio. Esperado sem 404.
- [ ] /terms e /en/privacy abrem info localizada com conteúdo real. Esperado sem 404.
- [ ] Footer marca, copyright, Contato. Esperado links info reais.
- [ ] /s/easy-transfer/rio-ilha-grande atalho rota canónica. Esperado rota Ilha Grande.

## Consistência launch-ready
- [ ] Info pricing, terms, privacy e contact nos 3 locales. Esperado conteúdo real, sem Em breve, título específico.
- [ ] Login clicar Termos e Privacidade. Esperado páginas info reais.
- [ ] Home sem botão viajante em breve e sem placeholder visível. Esperado só CTAs que funcionam.
- [ ] Sitemap contém info todos locales. Esperado robots bloqueia login e studio todos locales.
- [ ] Hero rota com seta, embarque e recogida traduzidos, preço ES 240 R$. Esperado consistente.

## GTM launch medium/low
- [ ] Robots bloqueia studio e login pt/en/es. Esperado Disallow localizado.
- [ ] Studio sem sessão em /es/studio. Esperado login es com next /es/studio, sem flash skeleton.
- [ ] Tab Pagos. Esperado Pagos · Muy pronto, consistente nos 3 locales.
- [ ] Mock hero CTA Reservar/Book e EN R$ 240 com espaço. Esperado consistente.
- [ ] Login logo sobre foto. Esperado contraste legível.
- [ ] Info pages switcher e footer links discretos. Esperado troca idioma e navega sem 404.
- [ ] 404 title específico localizado. Esperado Page not found/Página no encontrada transferbase.
- [ ] Pricing sem preço inventado, legal draft entidade/data pendentes, contato mailto real. Esperado honesto.

## Booking protótipo A B C (Jair, 1 Jan 2027)
- [ ] Abrir `/prototype/booking`. Esperado variantes A B C com navegação fixa no fundo, sem placeholders nem copy dev.
- [ ] De onde e para onde. Esperado só pontos pré-configurados, truncados com title, sem endereço livre.
- [ ] Mapa. Esperado rota enquadrada, marcadores, popup endereço completo, zoom mais menos e ver rota inteira, tiles com fallback.
- [ ] Clicar ponto na lista. Esperado mapa centra, zoom, pin destacado e popup com endereço.
- [ ] Clicar marcador no mapa. Esperado ponto selecionado e popup.
- [ ] Passageiros acima da capacidade e data passada. Esperado erro claro, Reservar e total desativados.
- [ ] Alterar seleção, horário ou bagagem extra. Esperado resumo e total ao vivo, sem estado stale de Buscar, URL atualizada.
- [ ] Horário 14:00 waitlist. Esperado nada a pagar hoje, sem sinal, total estimado.
- [ ] Copiar link e recarregar. Esperado Link copiado, clipboard com seleção, reload preserva.
- [ ] Galeão. Esperado campo voo e nota acréscimo R$ 40 por pessoa.
- [ ] Timeline. Esperado espera no píer, duração, atraso trânsito e mar.
- [ ] Trocar idioma. Esperado seleção preservada na URL, moeda e data traduzidas pt en es.
- [ ] Cancelamento. Esperado tiers 48h total, 24h 50%, menos 24h sem reembolso.
- [ ] Mobile. Esperado CTA sticky com total, navegação variantes acima sem tapar.
- [ ] Variante B. Esperado cards de horário sem dropdown duplicado. Variante C. Esperado passos funcionais continuar voltar.
- [ ] Janela de embarque. Esperado explicação van vários pontos, pronto no início, horário exato WhatsApp véspera.
- [ ] Endereços completos nos pontos e popup. Esperado rua, bairro e cidade sem truncar.
- [ ] Navegação variantes fundo. Esperado acima do CTA mobile, sem sobrepor conteúdo final.
