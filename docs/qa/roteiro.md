# Roteiro de teste QA — por fatia (obrigatório)
QA é a última camada antes do Jair: nada chega a ele sem este roteiro verde.

## Pré-condições
- Branch da fatia, build local; Supabase Auth mockado (nunca e-mail real/rate limit).
- Usuário de teste `qa+transferbase@example.com` (pode ser mantido; criação real
  só via Supabase Dashboard/Management API com secret key do painel — nunca no chat).
- Dados de teste criados na corrida são apagados no fim (cleanup hook).

## Passos (cliques reais, desktop + mobile)
1. Landing pt-BR: headline/logo/Entrar visíveis; clicar Entrar → /login.
2. Dropdown idiomas: pt → es → en por clique; lang, copy e sem overflow horizontal.
3. Login: e-mail válido → enviar link (mock 200) → estado "verifique seu e-mail".
4. Login Google: clique → URL authorize com provider=google + redirect callback.
5. Dashboard sem sessão → CTA → clique → /login. Com sessão mock → e-mail + user id.
6. Callback: sem code → /dashboard; `next` externo → bloqueado (sem open redirect).

## Edge cases
- Vazio (Enter sem e-mail), inválido, longo (300+ chars), espaços/maiúsculas.
- Rate limit 429 → mensagem clara; rede/Supabase indisponível; sessão expirada.
- Teclado (Enter submete, foco visível), mobile sem overflow.

## Veredito obrigatório
- Console/DevTools: zero console.error/pageerror (gate automático; allowlist só
  "Failed to load resource" dos mocks 401/429).
- Screenshot julgado visualmente (layout, copy traduzida, destaque só em passos
  críticos/falhas — seletivo por tempo/tokens).
- Relatório QA no PR com resultados exatos + screenshots (binário via git, raw por SHA).

## #22 Operator onboarding / brand setup (Studio, tela 07)
- Pré-condição: migration `20270101160000_operators_sites.sql` aplicada
  (operators, sites, RLS, bucket `operator-logos`). Usuário de teste
  `qa+transferbase@example.com` mantido; sessão real ou mock de contrato.
- E2E `e2e/brand-setup.spec.ts` (desktop + mobile, Supabase mockado):
  1. Sem sessão: `/studio` redireciona para `/login`.
  2. Dashboard logado: clique "Configurar minha marca" abre `/studio`;
     site existente carrega (empresa, slug + sufixo `.transferbase.com`,
     cor selecionada, logo pela URL pública) e a prévia do telemóvel
     mostra headline, rota e "powered by transferbase".
  3. Editar empresa/slug (slug sanitizado ao vivo: minúsculas, só
     `[a-z0-9-]`), escolher cor, enviar logo PNG válido: prévia atualiza
     na hora; Salvar sobe logo para `operator-logos/{uid}/logo.png`,
     faz upsert de operator + site (`on_conflict=operator_id`) e mostra
     "Salvo ✓"; qualquer edição volta a "Salvar site".
  4. Slug duplicado (409/23505): erro claro "já está em uso", sem marcar
     salvo. Slug reservado (`admin`) e curto (<3): erro antes de qualquer
     pedido. Logo não-imagem e logo >2 MB: erro claro, prévia intacta.
- QA manual com Supabase real (após migration): guardar com slug novo,
  recarregar e confirmar persistência + logo; tentar o mesmo slug com
  outra conta e confirmar o erro; confirmar que outra conta não lê o site
  (RLS) nem escreve no folder de logo alheio.
- Cleanup da corrida: apagar a linha de `sites` e o objeto
  `operator-logos/{uid}/logo.*` do usuário de teste, depois a linha de
  `operators`; o usuário `qa+transferbase@example.com` pode ficar.
  Nos E2E mockados nada real é criado, cleanup é no-op.
