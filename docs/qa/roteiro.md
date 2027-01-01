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
