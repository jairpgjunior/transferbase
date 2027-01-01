/**
 * PostHog instrumentation plan (issue #21). EU region.
 * Disabled unless NEXT_PUBLIC_POSTHOG_ENABLED=true and key present.
 * No PII in events. Identify by opaque user id + role only.
 */
export const ANALYTICS_EVENTS = [
  "pageview",
  "signup_started",
  "signup_completed",
  "site_created",
  "site_published",
  "route_created",
  "booking_started",
  "booking_completed",
  "payment_started",
  "payment_completed",
  "checkin_completed",
  "tracking_opened",
  "feedback_submitted",
  "client_error",
] as const;
export type AnalyticsEvent = (typeof ANALYTICS_EVENTS)[number];
export type AnalyticsRole = "operator" | "driver" | "traveller";

export function posthogConfig(env: Record<string, string | undefined> = process.env) {
  const key = env.NEXT_PUBLIC_POSTHOG_KEY;
  const enabled = env.NEXT_PUBLIC_POSTHOG_ENABLED === "true" && Boolean(key);
  return {
    enabled,
    key: key ?? "",
    host: env.NEXT_PUBLIC_POSTHOG_HOST || "https://eu.i.posthog.com",
  };
}

const PII_KEYS = ["email", "phone", "name", "password", "token", "document"];
export function sanitizeProperties(
  props: Record<string, unknown> = {},
): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(props).filter(
      ([k]) => !PII_KEYS.some((p) => k.toLowerCase().includes(p)),
    ),
  );
}
