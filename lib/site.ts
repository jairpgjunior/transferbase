/**
 * Operator site slug + logo rules (issue #22, screen 07).
 * The same rules are enforced in the database by
 * supabase/migrations/20270101160000_operators_sites.sql: keep the
 * reserved list and limits in sync between the two.
 */

export const SLUG_MIN_LENGTH = 3;
export const SLUG_MAX_LENGTH = 40;
export const SLUG_PATTERN = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/;

/** Subdomains that can never be an operator site (routes, infra, brand). */
export const RESERVED_SLUGS = [
  "about",
  "account",
  "admin",
  "api",
  "app",
  "assets",
  "auth",
  "billing",
  "blog",
  "book",
  "booking",
  "cdn",
  "checkout",
  "dashboard",
  "dev",
  "en",
  "es",
  "ftp",
  "help",
  "internal",
  "login",
  "mail",
  "operator",
  "operators",
  "payments",
  "pricing",
  "pt",
  "settings",
  "signin",
  "signup",
  "site",
  "sites",
  "staging",
  "static",
  "studio",
  "support",
  "test",
  "transferbase",
  "www",
] as const;

const RESERVED = new Set<string>(RESERVED_SLUGS);

/** Live sanitising while typing (screen 07): lowercase, keep [a-z0-9-] only. */
export function sanitizeSlug(input: string): string {
  return input.toLowerCase().replace(/[^a-z0-9-]/g, "");
}

export function isReservedSlug(slug: string): boolean {
  return RESERVED.has(slug.toLowerCase());
}

export type SlugValidation =
  | { ok: true }
  | { ok: false; reason: "tooShort" | "tooLong" | "invalid" | "reserved" };

export function validateSlug(slug: string): SlugValidation {
  if (slug.length < SLUG_MIN_LENGTH) return { ok: false, reason: "tooShort" };
  if (slug.length > SLUG_MAX_LENGTH) return { ok: false, reason: "tooLong" };
  if (!SLUG_PATTERN.test(slug)) return { ok: false, reason: "invalid" };
  if (isReservedSlug(slug)) return { ok: false, reason: "reserved" };
  return { ok: true };
}

/** Logo upload rules: raster images only (no SVG), at most 2 MB. */
export const LOGO_MAX_BYTES = 2 * 1024 * 1024;
export const LOGO_ACCEPT = "image/png,image/jpeg,image/webp,image/gif";
export const LOGO_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
] as const;

export type LogoValidation =
  | { ok: true }
  | { ok: false; reason: "invalidType" | "tooLarge" };

export function validateLogoFile(file: {
  type: string;
  size: number;
}): LogoValidation {
  if (!(LOGO_MIME_TYPES as readonly string[]).includes(file.type)) {
    return { ok: false, reason: "invalidType" };
  }
  if (file.size > LOGO_MAX_BYTES) return { ok: false, reason: "tooLarge" };
  return { ok: true };
}

export function logoExtension(mimeType: string): string {
  switch (mimeType) {
    case "image/jpeg":
      return "jpg";
    case "image/webp":
      return "webp";
    case "image/gif":
      return "gif";
    default:
      return "png";
  }
}

/**
 * True when a Supabase/Postgres error is the sites.slug unique violation
 * (another operator already owns that web address), as opposed to the
 * operator_id conflict an upsert resolves itself.
 */
export function isDuplicateSlugError(error: {
  code?: string;
  message?: string;
  details?: string;
} | null): boolean {
  if (!error || error.code !== "23505") return false;
  const text = `${error.message ?? ""} ${error.details ?? ""}`;
  return /slug/i.test(text);
}
