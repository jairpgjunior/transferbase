# Relatório de testes + QA — <feature> (<data>)

## Resumo
- Branch/PR: <link>
- Resultado: <passou / falhou — o que falta>

## Testes corridos
| Suite | Comando | Resultado |
|---|---|---|
| Unit/integration (Vitest) | `pnpm test` | |
| E2E (Playwright) | `pnpm test:e2e` | |
| Lint | `pnpm lint` | |
| Typecheck | `pnpm typecheck` | |
| Build | `pnpm build` | |

Cobertura relevante: <seams cobertas; o que ficou de fora e porquê>

## Features para o Jair testar (QA)
1. <feature principal — caminho feliz, passo a passo curto>
2. <...>

## Edge cases a testar
- Vazio / primeiro uso:
- Limites (máx. caracteres, ficheiros grandes, paginação):
- Erros de rede / Supabase indisponível:
- Permissões / RLS (utilizador sem acesso, sessão expirada):
- Concorrência (dois utilizadores/abas ao mesmo tempo):
- Mobile e acessibilidade (teclado, foco, contraste):

## Veredito consola + visual
- Console/DevTools: <zero erros / erros encontrados>
- Screenshot julgado: <layout/copy/overflow OK ou problema>
- Roteiro: `docs/qa/roteiro.md` seguido; dados de teste apagados: <sim>

## Screenshots (obrigatório — desktop + mobile, destaque só crítico/falha)
Commitar em `docs/qa/<data-ou-fatia>/` e embutir aqui via raw GitHub URL:
![landing desktop](https://raw.githubusercontent.com/jairpgjunior/transferbase/<sha-do-commit>/docs/qa/<fatia>/landing-pt-BR-desktop.png)
![landing mobile](https://raw.githubusercontent.com/jairpgjunior/transferbase/<sha-do-commit>/docs/qa/<fatia>/landing-pt-BR-mobile.png)
<!-- repetir para login/dashboard/telas-chave da fatia -->

## Protótipo (só casos complexos)
- Branch `prototype/<tema>`: <link> — validar antes da implementação a sério.
