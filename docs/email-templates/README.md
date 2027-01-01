# E-mail de login (OTP) — configuração no Supabase

Problema visto em 1 jan 2027: o e-mail chegou com **link para localhost** em vez de código.
Causa: template padrão do Supabase (Magic Link com `{{ .ConfirmationURL }}`) + Site URL
ainda em localhost. Correção em 3 passos, todos no dashboard do Supabase.

## 1. Template com código (sem link)

Supabase Dashboard → **Authentication → Email Templates → Magic Link**:

- **Subject:** `Seu código Transferbase: {{ .Token }}`
- **Body:** apagar o padrão e colar todo o HTML de
  [`magic-link-otp.html`](./magic-link-otp.html) (marca Transferbase, código grande
  `{{ .Token }}`, nenhum link de confirmação).
- Guardar. O mesmo vale para **Confirm signup** se um dia for usado: código, nunca link.

> Nota: alguns clientes de e-mail não renderizam SVG inline; o tile azul + wordmark
> continuam legíveis mesmo sem o volante. Produção: hospedar o logo como PNG e trocar.

## 2. URLs (corrige o redirect para localhost)

Authentication → **URL Configuration**:

- **Site URL:** `https://transferbase-blue.vercel.app` (produção; trocar pelo domínio
  final quando existir). Nunca deixar `http://localhost:3000` como Site URL.
- **Redirect URLs** (adicionar todas):
  - `https://transferbase-blue.vercel.app/auth/callback`
  - `https://*-jair-juniors-projects.vercel.app/auth/callback` (previews Vercel)
  - `http://localhost:3000/auth/callback` (só desenvolvimento)

## 3. Remetente "transferbase" (não Supabase) — exige SMTP próprio

O remetente embutido do Supabase **não pode ser renomeado**. Para sair como
`transferbase <no-reply@transferbase.com>` (ou domínio do Jair):

1. Criar conta num provider SMTP transacional — recomendado **Resend**
   (alternativas: Postmark, SES, SendGrid).
2. Verificar o domínio no provider: registos DNS **SPF + DKIM** (+ DMARC recomendado).
3. Supabase → Authentication → **SMTP Settings**: ativar custom SMTP com host/porta/
   utilizador/password do provider, **Sender name:** `transferbase`,
   **Sender email:** `no-reply@<domínio verificado>`.
4. Sem domínio próprio verificado, o e-mail continua a sair do remetente Supabase —
   o template acima já dá a marca no conteúdo, mas o "de" só muda com SMTP.

Bónus do SMTP próprio: remove os limites baixos de envio do e-mail embutido.

## 4. Código OTP — definições

Authentication → **Providers → Email**:

- **OTP length:** 6 dígitos (a UI espera 6).
- **OTP expiry:** 3600s por defeito; recomendado 600s (10 min) para login.
- Manter **Confirm email** conforme a política do produto; a app só oferece
  OTP por e-mail + Google (sem senha, sem telefone — Jair, 1 jan 2027).
