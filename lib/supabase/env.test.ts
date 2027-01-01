import { describe, expect, it } from "vitest";
import { supabaseEnv } from "./env";

describe("supabaseEnv", () => {
  it("returns null when missing", () => {
    expect(supabaseEnv({})).toBeNull();
    expect(supabaseEnv({ NEXT_PUBLIC_SUPABASE_URL: "https://x.supabase.co" })).toBeNull();
  });
  it("accepts publishable key", () => {
    expect(
      supabaseEnv({
        NEXT_PUBLIC_SUPABASE_URL: "https://x.supabase.co",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_x",
      }),
    ).toEqual({ url: "https://x.supabase.co", key: "sb_publishable_x" });
  });
  it("falls back to anon key", () => {
    expect(
      supabaseEnv({
        NEXT_PUBLIC_SUPABASE_URL: "https://x.supabase.co",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon",
      })?.key,
    ).toBe("anon");
  });
});
