import { describe, expect, it } from "vitest";
import { isSessionUser, safeNext } from "./session";
describe("session contract", () => {
  it("accepts Supabase user shape, rejects junk", () => {
    expect(isSessionUser({ id: "u1", email: "qa+transferbase@example.com", app_metadata: { provider: "google" }, created_at: "2027-01-01T00:00:00Z" })).toBe(true);
    expect(isSessionUser(null)).toBe(false);
    expect(isSessionUser({ email: "a@b.c" })).toBe(false);
    expect(isSessionUser({ id: 42 })).toBe(false);
  });
  it("safeNext blocks open redirects", () => {
    expect(safeNext("/dashboard")).toBe("/dashboard");
    expect(safeNext("https://evil.example.com")).toBe("/dashboard");
    expect(safeNext("//evil.example.com")).toBe("/dashboard");
    expect(safeNext(null)).toBe("/dashboard");
    expect(safeNext("/studio")).toBe("/studio");
    expect(safeNext("/studio", "en")).toBe("/en/studio");
    expect(safeNext("/en/studio", "en")).toBe("/en/studio");
    expect(safeNext("/login?next=/studio")).toBe("/dashboard");
    expect(safeNext("/\\evil.example.com")).toBe("/dashboard");
  });
});
