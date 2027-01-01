import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { LoginForm } from "@/components/login-form";
import { Logo } from "@/components/logo";

/**
 * Variant B — Card centrado mood.
 * Soft accent-tinted gradient + dot pattern, floating route dots,
 * logo above a spring-entrance card with hover lift, pill CTA inside form.
 */
export function LoginVariantB() {
  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-[linear-gradient(160deg,#E6EEF4_0%,#F2F4F5_55%,#DCE9F3_100%)] text-ink">
      <div aria-hidden className="tb-mood-pattern absolute inset-0 opacity-60" />
      <div
        aria-hidden
        className="tb-glow-orb absolute -top-32 left-1/2 size-[480px] -translate-x-1/2 rounded-full bg-accent/20 blur-3xl"
      />
      {/* Floating route dots */}
      <span aria-hidden className="tb-float-dot absolute top-[18%] left-[12%] size-3 rounded-full bg-accent" />
      <span aria-hidden className="tb-float-dot absolute top-[30%] right-[14%] size-2.5 rounded-full bg-accent/70" style={{ animationDelay: "1.2s" }} />
      <span aria-hidden className="tb-float-dot absolute bottom-[22%] left-[18%] size-2 rounded-full bg-ink/40" style={{ animationDelay: "2.1s" }} />
      <span aria-hidden className="tb-float-dot absolute right-[20%] bottom-[30%] size-3.5 rounded-full border-[3px] border-accent bg-white" style={{ animationDelay: "0.6s" }} />

      <div className="relative flex items-center justify-between gap-3 p-6 md:p-10">
        <Link href="/" aria-label="transferbase" className="tb-rise">
          <Logo />
        </Link>
        <LocaleSwitcher />
      </div>

      <div className="relative flex flex-1 flex-col items-center justify-center px-6 pb-28">
        <div className="tb-spring-in mb-6">
          <Logo size="lg" />
        </div>
        <div className="tb-spring-in tb-delay-1 tb-card-hover w-full max-w-md rounded-[36px] bg-white p-8 shadow-[0_18px_40px_rgba(23,25,31,0.14)] sm:p-10">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
