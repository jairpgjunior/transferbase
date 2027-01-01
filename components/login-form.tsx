"use client";

// Based on shadcn block login-02, adapted to Transferbase tokens/i18n/Supabase.
// Facilitated login: email or phone + 6-digit validation code (OTP),
// Google OAuth, password as secondary option.
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Separator } from "@/components/ui/separator";
import { createClient } from "@/lib/supabase/client";
import { parseIdentifier, type Identifier } from "@/lib/auth/identifier";
import { Link, useRouter } from "@/i18n/navigation";

type Mode = "code" | "password";
type Step = "identifier" | "otp";
type Status = "idle" | "loading" | "error" | "success";

const RESEND_COOLDOWN_S = 30;

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.1 3.7-8.8z" />
      <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5l-3.9 3C3.3 21.3 7.3 24 12 24z" />
      <path fill="#FBBC05" d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4l-3.9-3C.5 8.2 0 10 0 12s.5 3.8 1.3 5.4l3.9-3z" />
      <path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.6l3.9 3c.9-2.8 3.6-4.9 6.8-4.9z" />
    </svg>
  );
}

export function LoginForm({ className, ...props }: React.ComponentProps<"form">) {
  const t = useTranslations("login");
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("code");
  const [step, setStep] = useState<Step>("identifier");
  const [identifierInput, setIdentifierInput] = useState("");
  const [identifier, setIdentifier] = useState<Identifier | null>(null);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorKey, setErrorKey] = useState<string>("error");
  const [cooldown, setCooldown] = useState(0);
  const supabase = createClient();

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  function fail(key: string) {
    setErrorKey(key);
    setStatus("error");
  }

  function done() {
    setStatus("success");
    router.push("/");
    router.refresh();
  }

  async function sendCode(target: Identifier) {
    if (!supabase) return false;
    const { error } =
      target.kind === "email"
        ? await supabase.auth.signInWithOtp({ email: target.value })
        : await supabase.auth.signInWithOtp({ phone: target.value });
    if (error) {
      fail("sendError");
      return false;
    }
    setCooldown(RESEND_COOLDOWN_S);
    return true;
  }

  async function onIdentifierSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = parseIdentifier(identifierInput);
    if (!parsed) return fail("invalidIdentifier");
    setStatus("loading");
    if (await sendCode(parsed)) {
      setIdentifier(parsed);
      setCode("");
      setStep("otp");
      setStatus("idle");
    }
  }

  async function onOtpSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase || !identifier || code.length !== 6) return;
    setStatus("loading");
    const { error } =
      identifier.kind === "email"
        ? await supabase.auth.verifyOtp({
            email: identifier.value,
            token: code,
            type: "email",
          })
        : await supabase.auth.verifyOtp({
            phone: identifier.value,
            token: code,
            type: "sms",
          });
    if (error) return fail("codeError");
    done();
  }

  async function onResend() {
    if (!identifier || cooldown > 0) return;
    setStatus("loading");
    if (await sendCode(identifier)) setStatus("idle");
  }

  async function onGoogle() {
    if (!supabase) return;
    setStatus("loading");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) fail("googleError");
  }

  async function onPasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    const parsed = parseIdentifier(identifierInput);
    if (!parsed || parsed.kind !== "email") return fail("invalidIdentifier");
    setStatus("loading");
    const { error } = await supabase.auth.signInWithPassword({
      email: parsed.value,
      password,
    });
    if (error) return fail("error");
    done();
  }

  const header = (
    <div className="flex flex-col items-center gap-1 text-center">
      <h1 className="text-2xl font-semibold tracking-[-0.02em]">
        {step === "otp" && mode === "code" ? t("codeTitle") : t("title")}
      </h1>
      <p className="text-sm text-balance text-muted-foreground">
        {step === "otp" && mode === "code" && identifier
          ? t(identifier.kind === "email" ? "codeSentEmail" : "codeSentPhone", {
              destination: identifier.value,
            })
          : t("subtitle")}
      </p>
    </div>
  );

  if (!supabase) {
    return (
      <div className={cn("flex flex-col gap-6", className)}>
        {header}
        <p role="status" className="rounded-2xl bg-pale-panel p-4 text-[15px]">
          {t("notConfigured")}
        </p>
      </div>
    );
  }

  const feedback = (
    <>
      {status === "error" && (
        <p role="alert" className="text-[15px] font-bold text-red-700">
          {t(errorKey)}
        </p>
      )}
      {status === "success" && (
        <p role="status" className="text-[15px] font-bold text-accent">
          {t("success")}
        </p>
      )}
    </>
  );

  const googleButton = (
    <>
      <div className="flex items-center gap-3" aria-hidden="true">
        <Separator className="flex-1" />
        <span className="text-sm text-muted-foreground">{t("or")}</span>
        <Separator className="flex-1" />
      </div>
      <Button
        type="button"
        variant="outline"
        onClick={onGoogle}
        disabled={status === "loading"}
        className="tb-press h-14 rounded-[28px] bg-white text-[16px] font-bold"
      >
        <GoogleIcon />
        {t("google")}
      </Button>
    </>
  );

  if (mode === "code" && step === "otp") {
    return (
      <form onSubmit={onOtpSubmit} className={cn("flex flex-col gap-6", className)} {...props}>
        <FieldGroup>
          {header}
          <Field className="items-center">
            <FieldLabel htmlFor="otp">{t("code")}</FieldLabel>
            <InputOTP
              id="otp"
              maxLength={6}
              value={code}
              onChange={setCode}
              autoComplete="one-time-code"
              containerClassName="justify-center"
            >
              <InputOTPGroup>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <InputOTPSlot
                    key={i}
                    index={i}
                    className="size-12 rounded-2xl border bg-white text-lg font-bold first:rounded-2xl last:rounded-2xl"
                  />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </Field>
          {feedback}
          <Field>
            <Button
              type="submit"
              disabled={status === "loading" || code.length !== 6}
              className="tb-press h-14 rounded-[28px] bg-accent text-[17px] font-bold text-white hover:bg-accent/90"
            >
              {status === "loading" ? t("verifying") : t("verify")}
            </Button>
            <div className="flex items-center justify-between text-sm">
              <button
                type="button"
                onClick={onResend}
                disabled={cooldown > 0 || status === "loading"}
                className="font-bold text-accent disabled:text-muted-foreground"
              >
                {cooldown > 0 ? t("resendIn", { seconds: cooldown }) : t("resend")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setStep("identifier");
                  setStatus("idle");
                }}
                className="underline underline-offset-4"
              >
                {t("changeIdentifier")}
              </button>
            </div>
          </Field>
        </FieldGroup>
      </form>
    );
  }

  return (
    <form
      onSubmit={mode === "code" ? onIdentifierSubmit : onPasswordSubmit}
      className={cn("flex flex-col gap-6", className)}
      {...props}
    >
      <FieldGroup>
        {header}
        <Field>
          <FieldLabel htmlFor="identifier">
            {mode === "code" ? t("identifier") : t("email")}
          </FieldLabel>
          <Input
            id="identifier"
            type="text"
            inputMode={mode === "code" ? "email" : "email"}
            placeholder={t("identifierPlaceholder")}
            required
            autoComplete="username"
            value={identifierInput}
            onChange={(e) => setIdentifierInput(e.target.value)}
            className="h-12 rounded-2xl bg-white px-4 text-base"
          />
          {mode === "code" && (
            <FieldDescription>{t("identifierHint")}</FieldDescription>
          )}
        </Field>
        {mode === "password" && (
          <Field>
            <FieldLabel htmlFor="password">{t("password")}</FieldLabel>
            <Input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12 rounded-2xl bg-white px-4 text-base"
            />
          </Field>
        )}
        {feedback}
        <Field>
          <Button
            type="submit"
            disabled={status === "loading"}
            className="tb-press h-14 rounded-[28px] bg-accent text-[17px] font-bold text-white hover:bg-accent/90"
          >
            {status === "loading"
              ? mode === "code"
                ? t("sendingCode")
                : t("submitting")
              : mode === "code"
                ? t("sendCode")
                : t("submit")}
          </Button>
          {googleButton}
          <FieldDescription className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setMode(mode === "code" ? "password" : "code");
                setStatus("idle");
              }}
              className="underline underline-offset-4"
            >
              {mode === "code" ? t("usePassword") : t("useCode")}
            </button>
            <Link href="/" className="underline underline-offset-4">
              {t("backHome")}
            </Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  );
}
