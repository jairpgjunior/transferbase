"use client";

/**
 * PostHog provider (issue #21). No-op unless enabled by env flag + key.
 * Pageviews manual, replay masked, autocapture off until consent flow.
 */
import { Suspense, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import posthog from "posthog-js";
import {
  posthogConfig,
  sanitizeProperties,
  type AnalyticsEvent,
  type AnalyticsRole,
} from "@/lib/analytics";

let initialized = false;

export function capture(event: AnalyticsEvent, props?: Record<string, unknown>) {
  if (!initialized) return;
  posthog.capture(event === "pageview" ? "$pageview" : event, sanitizeProperties(props));
}

export function identify(userId: string, role: AnalyticsRole) {
  if (!initialized) return;
  posthog.identify(userId, { role });
}

function PageviewTracker() {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);
  useEffect(() => {
    if (pathname && pathname !== lastPath.current) {
      lastPath.current = pathname;
      capture("pageview", { path: pathname });
    }
  }, [pathname]);
  return null;
}

export function PostHogProvider({ children }: { children: React.ReactNode }) {

  useEffect(() => {
    const config = posthogConfig();
    if (!config.enabled || initialized) return;
    posthog.init(config.key, {
      api_host: config.host,
      capture_pageview: false,
      autocapture: false,
      disable_session_recording: false,
      session_recording: { maskAllInputs: true, maskTextSelector: "[data-ph-mask]" },
      persistence: "localStorage+cookie",
      opt_out_useragent_filter: config.optOutUserAgentFilter,
    });
    initialized = true;
    const onError = (e: ErrorEvent) =>
      capture("client_error", { message: e.message?.slice(0, 200), path: location.pathname });
    window.addEventListener("error", onError);
    return () => window.removeEventListener("error", onError);
  }, []);

  return <><Suspense fallback={null}><PageviewTracker /></Suspense>{children}</>;
}
