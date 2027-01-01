import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { LoginForm } from "@/components/login-form";
import { Logo } from "@/components/logo";

/**
 * Login final — split foto destino (variante A escolhida pelo Jair, 1 Jan 2027) (shadcn login-02, photography-led).
 * Right panel: Ilha Grande Vila do Abraão photo, Dave Lonsdale CC BY 2.0 Wikimedia Commons, Ken Burns slow zoom, gradient overlay,
 * white logo + headline. Form left with entrance stagger.
 * Photo licensed CC BY 2.0, local optimized WebP, credit overlay.
 */
export async function LoginScreen() {
  const t = await getTranslations("login");
  return (
    <div className="grid min-h-svh bg-background text-ink lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 pb-24 md:p-10 md:pb-24">
        <div className="tb-rise flex items-center justify-between gap-3">
          <Link href="/" aria-label="transferbase">
            <Logo />
          </Link>
          <LocaleSwitcher />
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="tb-rise tb-delay-1 w-full max-w-sm rounded-[36px] bg-white p-8 shadow-[0_18px_40px_rgba(23,25,31,0.08)]">
            <LoginForm />
          </div>
        </div>
      </div>
      <div className="relative hidden overflow-hidden lg:block">
        <Image
          src="/images/ilha-grande-abraao.webp"
          alt={t("destinationAlt")}
          fill
          priority
          sizes="50vw"
          className="tb-kenburns object-cover"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-ink/30"
        />
        <div className="tb-rise tb-delay-1 absolute top-8 left-8 rounded-full bg-ink/70 px-4 py-2 backdrop-blur">
          <Logo variant="white" />
        </div>
        <p className="absolute right-8 bottom-4 text-[11px] text-white/70">{t("photoCredit")}</p>
        <div className="absolute right-8 bottom-24 left-8 text-white">
          <p className="tb-rise tb-delay-2 max-w-md text-[40px] leading-[1.08] font-semibold tracking-[-0.02em]">
            {t("heroHeadline")}
          </p>
          <p className="tb-rise tb-delay-3 mt-3 flex items-center gap-2 text-[17px] text-white/85">
            <span aria-hidden className="tb-eta-pulse inline-block size-2.5 rounded-full bg-[#7FC1EE]" />
            {t("heroCopy")}
          </p>
        </div>
      </div>
    </div>
  );
}
