import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/auth/session";

/**
 * Auth callback. Exchanges the PKCE code for a session (cookies are set
 * by the server client) and redirects to the preserved destination.
 * Failures surface on the login page instead of silently landing on a
 * signed-out page (Jair, 1 Jan 2027: "nada funcionou").
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));
  const loginUrl = `${origin}/login?error=callback&next=${encodeURIComponent(next)}`;

  if (searchParams.get("error") || !code) {
    return NextResponse.redirect(loginUrl);
  }
  const supabase = await createClient();
  if (!supabase) return NextResponse.redirect(loginUrl);
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(loginUrl);
  return NextResponse.redirect(`${origin}${next}`);
}
