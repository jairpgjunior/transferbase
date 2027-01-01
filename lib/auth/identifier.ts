export type Identifier =
  | { kind: "email"; value: string }
  | { kind: "phone"; value: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// E.164-ish: + followed by 8–15 digits, first digit non-zero.
const E164_RE = /^\+[1-9]\d{7,14}$/;

/**
 * Detect whether the login identifier is an email or a phone number and
 * normalise it for Supabase Auth OTP.
 * Phones without a country code get the default (+55 Brazil, first market).
 * Returns null when the input is neither a valid email nor phone.
 */
export function parseIdentifier(
  raw: string,
  defaultCountryCode = "+55",
): Identifier | null {
  const input = raw.trim();
  if (!input) return null;

  if (input.includes("@")) {
    const email = input.toLowerCase();
    return email.length <= 254 && EMAIL_RE.test(email) ? { kind: "email", value: email } : null; // RFC 5321 max
  }

  // Phone: strip formatting (spaces, dashes, parentheses, dots).
  const stripped = input.replace(/[\s().-]/g, "");
  if (!/^\+?\d+$/.test(stripped)) return null;

  const e164 = stripped.startsWith("+")
    ? stripped
    : `${defaultCountryCode}${stripped.replace(/^0+/, "")}`;
  return E164_RE.test(e164) ? { kind: "phone", value: e164 } : null;
}
