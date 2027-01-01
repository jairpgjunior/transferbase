"use client";

// Based on shadcn block login-02, adapted to Transferbase tokens/i18n/Supabase.
// Facilitated login: email magic link (interim) and Google OAuth only
// (Jair, 1 Jan 2027). No password, no phone in the UI.
// TODO(issue #20): re-enable 6-digit email OTP code once Resend SMTP is
// configured — free-tier Supabase blocks editing the email template to
// include {{ .Token }}, so the email currently only carries the link.
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
// TODO(issue #20): uncomment with OTP code input below.
// import {
//   InputOTP,
//   InputOTPGroup,
//   InputOTPSlot,
// } from "@/components/ui/input-otp";
import { Separator } from "@/components/ui/separator";
import { createClient } from "@/lib/supabase/client";
import { parseIdentifier, type Identifier } from "@/lib/auth/identifier";
import { loginErrorKey } from "@/lib/auth/errors";
import { safeNext } from "@/lib/auth/session";
import { Link } from "@/i18n/navigation"; // TODO(issue #20): + useRouter

type Step = "identifier" | "sent"; // TODO(issue #20): | "otp"
type Status = "idle" | "error" | "success";
type PendingMethod = "email" | "google" | "resend" | null;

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
  const locale = useLocale();
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get("next"), locale);
  // TODO(issue #20): const router = useRouter();
  const [step, setStep] = useState<Step>("identifier");
  const [identifierInput, setIdentifierInput] = useState("");
  const [identifier, setIdentifier] = useState<Identifier | null>(null);
  // TODO(issue #20): const [code, setCode] = useState("");
  const [status, setStatus] = useState<Status>(
    searchParams.get("error") === "callback" ? "error" : "idle",
  );
  const [pending, setPending] = useState<PendingMethod>(null);
  const [errorKey, setErrorKey] = useState<string>(
    searchParams.get("error") === "callback" ? "callbackError" : "error",
  );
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
    setPending(null);
  }

  // TODO(issue #20): OTP success handler.
  // function done() {
  //   setStatus("success");
  //   router.push("/dashboard");
  //   router.refresh();
  // }

  async function sendLink(target: Identifier) {
    if (!supabase) return false;
    const { error } = await supabase.auth.signInWithOtp({
      email: target.value,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    if (error) {
      fail(loginErrorKey(error));
      return false;
    }
    setCooldown(RESEND_COOLDOWN_S);
    return true;
  }

  async function onIdentifierSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = parseIdentifier(identifierInput);
    if (!parsed || parsed.kind !== "email")
      return fail("invalidIdentifier");
    setPending("email");
    if (await sendLink(parsed)) {
      setIdentifier(parsed);
      setStep("sent");
      setPending(null);
    }
  }

  // TODO(issue #20): re-enable OTP verify after Resend SMTP + template
  // with {{ .Token }}.
  // async function onOtpSubmit(e: React.FormEvent) {
  //   e.preventDefault();
  //   if (!supabase || !identifier || code.length !== 6) return;
  //   setStatus("loading");
  //   const { error } = await supabase.auth.verifyOtp({
  //     email: identifier.value,
  //     token: code,
  //     type: "email",
  //   });
  //   if (error) return fail("codeError");
  //   done();
  // }

  async function onResend() {
    if (!identifier || cooldown > 0) return;
    setPending("resend");
    if (await sendLink(identifier)) setPending(null);
  }

  async function onGoogle() {
    if (!supabase) return;
    setPending("google");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    if (error) fail("googleError");
  }


  const header = (
    <div className="flex flex-col items-center gap-1 text-center">
      <h1 className="text-2xl font-semibold tracking-[-0.02em]">
        {step === "sent" ? t("linkTitle") : t("title")}
      </h1>
      <p className="text-sm text-balance text-muted-foreground">
        {step === "sent" && identifier
          ? t("linkSentEmail", { destination: identifier.value })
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
        disabled={pending !== null}
        aria-busy={pending === "google"}
        data-pending={pending === "google" || undefined}
        className="tb-press h-14 rounded-[28px] bg-white text-[16px] font-bold"
      >
        <GoogleIcon />
        {pending === "google" ? t("googleLoading") : t("google")}
      </Button>
    </>
  );

  if (step === "sent") {
    return (
      <div className={cn("flex flex-col gap-6", className)}>
        <FieldGroup>
          {header}
          <p role="status" className="rounded-2xl bg-pale-panel p-4 text-[15px]">
            {t("linkHint")}
          </p>
          {feedback}
          <Field>
            <div className="flex items-center justify-between text-sm">
              <button
                type="button"
                onClick={onResend}
                disabled={cooldown > 0 || pending !== null}
                aria-busy={pending === "resend"}
                className="font-bold text-accent disabled:text-muted-foreground"
              >
                {cooldown > 0 ? t("resendIn", { seconds: cooldown }) : t("resend")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setStep("identifier");
                  setPending(null);
                }}
                className="underline underline-offset-4"
              >
                {t("changeIdentifier")}
              </button>
            </div>
          </Field>
        </FieldGroup>
      </div>
    );
  }

  // TODO(issue #20): OTP code input step, re-enable after Resend SMTP.
//   if (step === "otp") {
//     return (
//       <form onSubmit={onOtpSubmit} className={cn("flex flex-col gap-6", className)} {...props}>
//         <FieldGroup>
//           {header}
//           <Field className="items-center">
//             <FieldLabel htmlFor="otp">{t("code")}</FieldLabel>
//             <InputOTP
//               id="otp"
//               maxLength={6}
//               value={code}
//               onChange={setCode}
//               autoComplete="one-time-code"
//               containerClassName="justify-center"
//             >
//               <InputOTPGroup>
//                 {[0, 1, 2, 3, 4, 5].map((i) => (
//                   <InputOTPSlot
//                     key={i}
//                     index={i}
//                     className="size-12 rounded-2xl border bg-white text-lg font-bold first:rounded-2xl last:rounded-2xl"
//                   />
//                 ))}
//               </InputOTPGroup>
//             </InputOTP>
//           </Field>
//           {feedback}
//           <Field>
//             <Button
//               type="submit"
//               disabled={status === "loading" || code.length !== 6}
//               className="tb-press h-14 rounded-[28px] bg-accent text-[17px] font-bold text-white hover:bg-accent/90"
//             >
//               {status === "loading" ? t("verifying") : t("verify")}
//             </Button>
//             <div className="flex items-center justify-between text-sm">
//               <button
//                 type="button"
//                 onClick={onResend}
//                 disabled={cooldown > 0 || pending !== null}
//                 aria-busy={pending === "resend"}
//                 className="font-bold text-accent disabled:text-muted-foreground"
//               >
//                 {cooldown > 0 ? t("resendIn", { seconds: cooldown }) : t("resend")}
//               </button>
//               <button
//                 type="button"
//                 onClick={() => {
//                   setStep("identifier");
//                   setStatus("idle");
//                 }}
//                 className="underline underline-offset-4"
//               >
//                 {t("changeIdentifier")}
//               </button>
//             </div>
//           </Field>
//         </FieldGroup>
//       </form>
//     );
//   }

  return (
    <form
      noValidate
      onSubmit={onIdentifierSubmit}
      className={cn("flex flex-col gap-6", className)}
      {...props}
    >
      <FieldGroup>
        {header}
        <Field>
          <FieldLabel htmlFor="identifier">{t("email")}</FieldLabel>
          <Input
            id="identifier"
            type="email"
            inputMode="email"
            placeholder={t("identifierPlaceholder")}
            required
            autoComplete="email"
            value={identifierInput}
            onChange={(e) => setIdentifierInput(e.target.value)}
            className="h-12 rounded-2xl bg-white px-4 text-base"
          />
          <FieldDescription>{t("identifierHint")}</FieldDescription>
        </Field>
        {feedback}
        <Field>
          <Button
            type="submit"
            disabled={pending !== null}
            aria-busy={pending === "email"}
            className="tb-press h-14 rounded-[28px] bg-accent text-[17px] font-bold text-white hover:bg-accent/90"
          >
            {pending === "email" ? t("sendingCode") : t("sendCode")}
          </Button>
          {googleButton}
          <FieldDescription className="flex flex-wrap items-center justify-between gap-2">
            <Link href="/" className="underline underline-offset-4">{t("backHome")}</Link>
            <span className="flex gap-2">
              <Link href="/info/terms" className="cursor-pointer underline underline-offset-4">{t("terms")}</Link>
              <Link href="/info/privacy" className="cursor-pointer underline underline-offset-4">{t("privacy")}</Link>
            </span>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  );
}
