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
