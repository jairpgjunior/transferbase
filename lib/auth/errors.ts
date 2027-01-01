type AuthErrorLike = {
  message?: string;
  code?: string;
  status?: number;
};

/** Map a Supabase auth error to a login i18n key. Never surface raw errors. */
export function loginErrorKey(error: AuthErrorLike | null | undefined): string {
  if (!error) return "sendError";
  const message = (error.message ?? "").toLowerCase();
  const code = (error.code ?? "").toLowerCase();

  if (
    error.status === 429 ||
    code.includes("rate_limit") ||
    message.includes("rate limit") ||
    message.includes("too many requests") ||
    message.includes("over_email_send_rate_limit")
  ) {
    return "rateLimitError";
  }

  if (
    code.includes("validation") ||
    message.includes("invalid email") ||
    message.includes("unable to validate email") ||
    message.includes("email address is invalid")
  ) {
    return "invalidEmail";
  }

  return "sendError";
}
