/**
 * Supabase public env.
 *
 * IMPORTANT: the default path must reference `process.env.NEXT_PUBLIC_*`
 * directly (statically). Next.js only inlines NEXT_PUBLIC_* variables into
 * the client bundle for direct member references — reading them through a
 * Record parameter / `process.env` object leaves them `undefined` in the
 * browser even when set in Vercel.
 *
 * The optional `env` parameter exists only so unit tests can inject values.
 */
export function supabaseEnv(env?: Record<string, string | undefined>) {
  const url = (
    env ? env.NEXT_PUBLIC_SUPABASE_URL : process.env.NEXT_PUBLIC_SUPABASE_URL
  )?.trim();
  const publishableKey = (
    env
      ? env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
      : process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  )?.trim();
  const anonKey = (
    env
      ? env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      : process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )?.trim();
  const key = publishableKey || anonKey;
  if (!url || !key) return null;
  return { url, key };
}
export const isSupabaseConfigured = () => supabaseEnv() !== null;
