import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseEnv } from "./env";

export async function createClient() {
  const env = supabaseEnv();
  if (!env) return null;
  const cookieStore = await cookies();
  return createServerClient(env.url, env.key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, {
              ...options,
              maxAge: options.maxAge ?? 60 * 60 * 24 * 365,
              path: "/",
              sameSite: "lax",
            }),
          );
        } catch {
          // Called from a Server Component; middleware/session refresh handles it.
        }
      },
    },
  });
}
