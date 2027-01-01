# Supabase — o que o Jair precisa configurar

## 1. Criar projeto
- supabase.com → New project: nome `transferbase`, região **South America (São Paulo)** (primeiro mercado: Brasil), password da DB forte (guardar no gestor de passwords, nunca no chat/repo).
- Dizer ao Muse só o `project_ref` (está no URL do dashboard, não é segredo).

## 2. Chaves para a app (Vercel env vars)
- Dashboard → Settings → API: `Project URL` e `publishable key` (ou anon key).
- Colocar na Vercel (Project → Settings → Environment Variables), Production + Preview:
  `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- `service_role`/secret key: nunca no frontend, nunca no chat; só servidor quando for preciso.

## 3. Auth — Email (OTP + senha)
- Authentication → Providers → Email: ativar. OTP por email funciona sem provider externo (limites do email built-in; produção: SMTP próprio depois).
- Templates de email: personalizar pt-BR depois (código OTP `{{ .Token }}`).

## 4. Auth — Google
- Google Cloud Console → criar projeto → OAuth consent screen (nome Transferbase, email de suporte, logo).
- Credentials → OAuth client ID (Web application):
  - Authorized redirect URI: `https://<project_ref>.supabase.co/auth/v1/callback`
- Supabase → Authentication → Providers → Google: ativar, colar Client ID + Client Secret (ficam só no Supabase).

## 5. Auth — Telefone/SMS (tem custo) — ADIADO (Jair, 1 Jan 2027)
Código pronto (OTP telefone no login); só ativar provider quando o Jair quiser.
- Supabase não envia SMS: ligar provider (Twilio/Twilio Verify, MessageBird, Vonage ou Textlocal).
- Criar conta no provider (ex.: Twilio), obter credenciais + número/messaging service.
- Supabase → Authentication → Providers → Phone: ativar, escolher provider, colar credenciais.
- Custo por SMS é do provider. Alternativa futura: WhatsApp OTP via hook.

## 6. URLs de redirect
- Supabase → Authentication → URL Configuration:
  - Site URL: domínio de produção (por agora https://transferbase-blue.vercel.app)
  - Redirect URLs: `http://localhost:3000/auth/callback`,
    `https://transferbase-blue.vercel.app/auth/callback`,
    previews Vercel `https://*-jair-juniors-projects.vercel.app/auth/callback` (wildcard só em preview).

## 7. Depois (Muse faz)
- Migrations/schema + RLS, roles, storage de fotos, PostHog.
