import createMiddleware from "next-intl/middleware";
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { supabaseEnv } from "./lib/supabase/env";

const intlMiddleware = createMiddleware(routing);

/**
 * Session must persist (Jair, 1 Jan 2027): refresh the Supabase session on
 * every request and write the refreshed cookies to the response, combined
 * with the next-intl locale middleware. Without this the access token
 * expires and the user is forced to sign in again.
 */
export default async function proxy(request: NextRequest) {
  const response = request.nextUrl.pathname.startsWith("/auth/")
    ? NextResponse.next({ request })
    : intlMiddleware(request);
  const env = supabaseEnv();
  if (!env) return response;

  const supabase = createServerClient(env.url, env.key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet) => {
        cookiesToSet.forEach(({ name, value, options }) => {
          request.cookies.set(name, value);
          response.cookies.set(name, value, {
            ...options,
            // Persistent cookies: survive browser restarts, no re-login.
            maxAge: options.maxAge ?? 60 * 60 * 24 * 365,
            path: "/",
            sameSite: "lax",
          });
        });
      },
    },
  });

  // Refreshes the session token and triggers setAll with new cookies.
  await supabase.auth.getUser();
  return response;
}

export const config = {
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
