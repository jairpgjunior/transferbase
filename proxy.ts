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
 *
 * /auth/* is excluded from the matcher on purpose: running getUser() in
 * the proxy before the callback exchanges the PKCE code can clear the
 * code-verifier/session cookies and overwrite the callback response
 * cookies, which broke sign-in on previews (Jair, 1 Jan 2027). The
 * callback route handler sets the session cookies itself.
 */
export default async function proxy(request: NextRequest) {
  // Consistency redirects (GTM retest): /pt is pt-BR default, signup goes
  // to login, legal shortcuts go to localized coming-soon info pages.
  const { pathname } = request.nextUrl;
  const redirectTo = (path: string) => NextResponse.redirect(new URL(path, request.url));
  if (pathname === "/pt" || pathname.startsWith("/pt/")) return redirectTo(pathname.slice(3) || "/");
  const seg = pathname.split("/").filter(Boolean);
  const localePrefix = seg[0] === "en" || seg[0] === "es" ? `/${seg[0]}` : "";
  const rest = localePrefix ? seg.slice(1) : seg;
  if (rest.length === 1 && rest[0] === "signup") return redirectTo(`${localePrefix}/login?next=${encodeURIComponent(localePrefix + "/studio")}`);
  if (rest.length === 1 && ["terms", "privacy", "contact", "pricing"].includes(rest[0])) return redirectTo(`${localePrefix}/info/${rest[0]}`);
  const response = intlMiddleware(request);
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
  matcher: "/((?!api|auth|_next|_vercel|.*\\..*).*)",
};
