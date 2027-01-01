import { describe, expect, it } from "vitest";
import {
  LOGO_MAX_BYTES,
  isDuplicateSlugError,
  isReservedSlug,
  logoExtension,
  sanitizeSlug,
  validateLogoFile,
  validateSlug,
} from "./site";

describe("sanitizeSlug", () => {
  it("lowercases and strips everything except [a-z0-9-]", () => {
    expect(sanitizeSlug("Vagalume Transfers!")).toBe("vagalumetransfers");
    expect(sanitizeSlug("Porto_Rides.2027")).toBe("portorides2027");
    expect(sanitizeSlug("vagalume-porto")).toBe("vagalume-porto");
    expect(sanitizeSlug("")).toBe("");
  });
});

describe("validateSlug", () => {
  it("accepts valid slugs at the length boundaries", () => {
    expect(validateSlug("abc")).toEqual({ ok: true });
    expect(validateSlug("a".repeat(40))).toEqual({ ok: true });
    expect(validateSlug("vagalume-porto-2")).toEqual({ ok: true });
  });
  it("rejects too short and too long", () => {
    expect(validateSlug("")).toEqual({ ok: false, reason: "tooShort" });
    expect(validateSlug("ab")).toEqual({ ok: false, reason: "tooShort" });
    expect(validateSlug("a".repeat(41))).toEqual({
      ok: false,
      reason: "tooLong",
    });
  });
  it("rejects leading/trailing hyphens and other characters", () => {
    expect(validateSlug("-vagalume")).toEqual({ ok: false, reason: "invalid" });
    expect(validateSlug("vagalume-")).toEqual({ ok: false, reason: "invalid" });
    expect(validateSlug("Vagalume")).toEqual({ ok: false, reason: "invalid" });
    expect(validateSlug("vagalume_porto")).toEqual({
      ok: false,
      reason: "invalid",
    });
  });
  it("rejects reserved slugs", () => {
    for (const slug of ["admin", "www", "api", "studio", "dashboard", "login"]) {
      expect(validateSlug(slug), slug).toEqual({
        ok: false,
        reason: "reserved",
      });
      expect(isReservedSlug(slug.toUpperCase())).toBe(true);
    }
    expect(isReservedSlug("vagalume")).toBe(false);
  });
});

describe("validateLogoFile", () => {
  it("accepts raster images up to 2 MB", () => {
    expect(validateLogoFile({ type: "image/png", size: LOGO_MAX_BYTES })).toEqual({
      ok: true,
    });
    expect(validateLogoFile({ type: "image/jpeg", size: 1024 })).toEqual({
      ok: true,
    });
  });
  it("rejects non-images, SVG and oversize files", () => {
    expect(validateLogoFile({ type: "text/plain", size: 10 })).toEqual({
      ok: false,
      reason: "invalidType",
    });
    expect(
      validateLogoFile({ type: "image/svg+xml", size: 10 }),
    ).toEqual({ ok: false, reason: "invalidType" });
    expect(
      validateLogoFile({ type: "image/png", size: LOGO_MAX_BYTES + 1 }),
    ).toEqual({ ok: false, reason: "tooLarge" });
  });
  it("maps mime types to storage extensions", () => {
    expect(logoExtension("image/png")).toBe("png");
    expect(logoExtension("image/jpeg")).toBe("jpg");
    expect(logoExtension("image/webp")).toBe("webp");
    expect(logoExtension("image/gif")).toBe("gif");
  });
});

describe("isDuplicateSlugError", () => {
  it("detects the slug unique violation", () => {
    expect(
      isDuplicateSlugError({
        code: "23505",
        message: 'duplicate key value violates unique constraint "sites_slug_key"',
        details: "Key (slug)=(vagalume) already exists.",
      }),
    ).toBe(true);
  });
  it("ignores other errors", () => {
    expect(isDuplicateSlugError(null)).toBe(false);
    expect(
      isDuplicateSlugError({ code: "23505", details: "Key (operator_id)=(x)" }),
    ).toBe(false);
    expect(isDuplicateSlugError({ code: "23514", message: "slug check" })).toBe(
      false,
    );
  });
});
