import { describe, expect, it } from "vitest";
import { loginErrorKey } from "./errors";

describe("loginErrorKey", () => {
  it("maps rate limits by status, code and message", () => {
    expect(loginErrorKey({ status: 429 })).toBe("rateLimitError");
    expect(loginErrorKey({ code: "over_email_send_rate_limit" })).toBe(
      "rateLimitError",
    );
    expect(
      loginErrorKey({ message: "email rate limit exceeded" }),
    ).toBe("rateLimitError");
  });

  it("maps invalid email", () => {
    expect(loginErrorKey({ message: "Unable to validate email address" })).toBe(
      "invalidEmail",
    );
  });

  it("falls back to generic without leaking raw errors", () => {
    expect(loginErrorKey({ message: "secret internal detail" })).toBe(
      "sendError",
    );
    expect(loginErrorKey(null)).toBe("sendError");
  });
});
