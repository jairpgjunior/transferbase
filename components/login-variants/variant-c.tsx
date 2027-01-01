import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { LoginForm } from "@/components/login-form";
import { Logo } from "@/components/logo";

/**
 * Variant C — Dark ink mood.
 * Ink background, accent glow orb, animated dashed route line across the
 * backdrop, white card, OTP slots pop on focus (tb-otp-delight).
 */
export async function LoginVariantC() {
  const t = await getTranslations("login");
  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-ink text-white">
      <div
        aria-hidden
        className="tb-glow-orb absolute top-1/3 left-1/2 size-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/35 blur-3xl"
      />
      {/* Animated route line: origin dot → dashed route → destination */}
      <svg
        aria-hidden
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-70"
      >
        <path
          d="M-40 760 C 320 760, 420 420, 720 450 S 1180 240, 1500 140"
          fill="none"
          stroke="#7FC1EE"
          strokeWidth="3"
          strokeLinecap="round"
          className="tb-route-line"
        />
        <circle cx="120" cy="742" r="9" fill="#FFFFFF" />
        <circle cx="1320" cy="178" r="11" fill="#FFFFFF" />
        <circle cx="1320" cy="178" r="5" fill="#0B6FC2" />
      </svg>

      <div className="relative flex items-center justify-between gap-3 p-6 md:p-10">
        <Link href="/" aria-label="transferbase" className="tb-rise">
          <Logo variant="white" />
        </Link>
        <LocaleSwitcher />
      </div>

      <div className="relative flex flex-1 flex-col items-center justify-center px-6 pb-28">
        <p className="tb-rise mb-6 max-w-md text-center text-[28px] leading-tight font-semibold tracking-[-0.02em]">
          {t("heroHeadline")}
        </p>
        <div className="tb-spring-in tb-delay-1 tb-otp-delight w-full max-w-md rounded-[36px] bg-white p-8 text-ink shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:p-10">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
