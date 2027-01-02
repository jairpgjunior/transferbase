import { describe, expect, it } from "vitest";
import { posthogConfig, sanitizeProperties } from "./analytics";

describe("posthogConfig", () => {
  it("disabled by default", () => {
    expect(posthogConfig({}).enabled).toBe(false);
  });
  it("enabled only with flag and key, EU host default", () => {
    const c = posthogConfig({
      NEXT_PUBLIC_POSTHOG_ENABLED: "true",
      NEXT_PUBLIC_POSTHOG_KEY: "phc_test",
    });
    expect(c.enabled).toBe(true);
    expect(c.host).toBe("https://eu.i.posthog.com");
  });
  it("flag without key stays disabled", () => {
    expect(posthogConfig({ NEXT_PUBLIC_POSTHOG_ENABLED: "true" }).enabled).toBe(false);
  });
  it("UA filter opt-out is off unless explicitly true (E2E only)", () => {
    expect(posthogConfig({}).optOutUserAgentFilter).toBe(false);
    expect(
      posthogConfig({ NEXT_PUBLIC_POSTHOG_OPT_OUT_UA_FILTER: "true" })
        .optOutUserAgentFilter,
    ).toBe(true);
  });
});

describe("sanitizeProperties", () => {
  it("strips PII keys", () => {
    expect(
      sanitizeProperties({ email: "a@b.c", route_slug: "rio-ilha", user_name: "x" }),
    ).toEqual({ route_slug: "rio-ilha" });
  });
});
