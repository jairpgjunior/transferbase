# Transferbase — setup (1 Jan 2027)

Estado: pasta local criada com AGENTS.md (fluxo + skills) e .env.example.
Falta: scaffold Next.js + shadcn, ligar Supabase e PostHog via MCP.

## O que o Jair precisa de fazer / fornecer (sem tokens no chat)
1. GitHub: ligar pelo link de connect (OAuth) e depois selecionar/criar o repo `transferbase`.
   Não é preciso nenhum token do GitHub.
2. Supabase: criar (ou indicar) o projeto e dizer o `project_ref` (está no URL do dashboard,
   não é segredo). O MCP oficial é https://mcp.supabase.com/mcp com OAuth no browser —
   sem personal access token para uso interativo. PAT só para CI/headless, via fluxo seguro.
3. PostHog: indicar região (EU/US) e projeto. O MCP oficial é https://mcp.posthog.com/mcp
   com OAuth; alternativa é personal API key com preset "MCP Server", via fluxo seguro.
4. Para a app (env vars, via Secure Vault / painel do deploy, nunca no chat):
   - NEXT_PUBLIC_SUPABASE_URL e publishable key (públicas por design, com RLS ligado)
   - SUPABASE_SECRET_KEY (só server-side)
   - NEXT_PUBLIC_POSTHOG_KEY (project key, pública por design)

## Deploy
Confirmado pelo Jair a 1 Jan 2027: Vercel para produção da app Next.js +
Supabase para DB/Auth/Storage/Edge Functions. Previews Vercel esgotados
(1 Jan 2027): validação de branches, protótipos e QA é local-first em
`http://localhost:3000` (dev server + Playwright + screenshots), GTM testa
como cliente no clone `~/workspace/transferbase-gtm/repo` em localhost, PR só
abre depois do gate local e CI verde é condição de pronto. Jair faz merge.
Ver `AGENTS.md`, secção Workflow local-first.
