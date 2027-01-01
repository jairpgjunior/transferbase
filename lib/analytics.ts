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

export function posthogConfig(env?: Record<string, string | undefined>) {
  // Direct process.env.NEXT_PUBLIC_* references are required so Next inlines
  // them into the client bundle. Dynamic access via a default process.env
  // parameter is not replaced at build time and stays undefined in browser.
  const key = env ? env.NEXT_PUBLIC_POSTHOG_KEY : process.env.NEXT_PUBLIC_POSTHOG_KEY;
  const flag = env
    ? env.NEXT_PUBLIC_POSTHOG_ENABLED
    : process.env.NEXT_PUBLIC_POSTHOG_ENABLED;
  const host = env ? env.NEXT_PUBLIC_POSTHOG_HOST : process.env.NEXT_PUBLIC_POSTHOG_HOST;
  const optOutUa = env
    ? env.NEXT_PUBLIC_POSTHOG_OPT_OUT_UA_FILTER
    : process.env.NEXT_PUBLIC_POSTHOG_OPT_OUT_UA_FILTER;
  const enabled = flag === "true" && Boolean(key);
  return {
    enabled,
    key: key ?? "",
    host: host || "https://eu.i.posthog.com",
    // E2E only. Headless browsers look like bots to PostHog and events are
    // dropped before any /e/ request. Never set this in production.
    optOutUserAgentFilter: optOutUa === "true",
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
