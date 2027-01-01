/** Contract: shape dashboard consumes from Supabase session user. */
export type SessionUser = { id: string; email?: string; app_metadata?: { provider?: string }; created_at?: string };
export function isSessionUser(v: unknown): v is SessionUser {
  if (!v || typeof v !== "object") return false;
  const u = v as Record<string, unknown>;
  return typeof u.id === "string" && u.id.length > 0 &&
    (u.email === undefined || typeof u.email === "string") &&
    (u.created_at === undefined || typeof u.created_at === "string");
}
export function safeNext(next: string | null): string {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
}
