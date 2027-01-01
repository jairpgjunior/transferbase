import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { Logo } from "@/components/logo";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BRAND_COLORS, brandInitial } from "@/lib/brand";
import { cn } from "@/lib/utils";

const pill56 =
  "tb-press h-14 rounded-[28px] px-7 text-[17px] font-bold hover:no-underline";

function SkeletonBar({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div aria-hidden className={cn("rounded-full bg-hairline", className)} style={style} />
  );
}

function HighlightCard({ children }: { children: ReactNode }) {
  return (
    <div className="relative z-[1] -mx-5 rounded-3xl border-[3px] border-accent bg-white p-[18px_20px] shadow-[0_18px_40px_rgba(23,25,31,0.18)]">
      {children}
    </div>
  );
}

function FeatureCard({
  title,
  copy,
  children,
}: {
  title: string;
  copy: string;
  children: ReactNode;
}) {
  return (
    <Card className="tb-card-hover gap-0 overflow-hidden rounded-[36px] border-0 bg-white py-0 shadow-none ring-0">
      <div className="px-8 pt-8 pb-6">
        <h2 className="text-[32px] leading-[1.1] font-semibold tracking-[-0.02em]">
          {title}
        </h2>
        <p className="mt-2.5 text-[17px] leading-normal text-muted-foreground">
          {copy}
        </p>
      </div>
      <div className="h-[340px] bg-pale-panel px-10 pt-8">
        <div
          aria-hidden
          className="mx-auto flex h-[340px] max-w-[340px] flex-col gap-4 rounded-t-[40px] border-8 border-b-0 border-ink bg-background px-[18px] py-[22px]"
        >
          {children}
        </div>
      </div>
    </Card>
  );
}

export default async function OperatorLanding({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("landing");
  const nav = await getTranslations("nav");
  return (
    <main className="min-h-[1060px] bg-background px-[clamp(20px,5vw,72px)] pb-12 text-ink">
      <div className="mx-auto flex max-w-[1136px] flex-col gap-10">
        <nav className="flex flex-wrap items-center justify-between gap-3 pt-6">
          <Logo />
          <div className="flex items-center gap-3">
            <LocaleSwitcher />
            <Link href="/login" className="text-base font-bold hover:underline">
              {nav("signIn")}
            </Link>
          <Link
            href="/brand-setup"
            className={cn(
              buttonVariants(),
              "h-12 rounded-3xl bg-ink px-6 text-base font-bold text-white hover:bg-ink/90",
            )}
          >
            {nav("createSite")}
          </Link>
          </div>
        </nav>

        <section className="tb-rise flex flex-wrap items-center gap-12">
          <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-6">
            <h1 className="text-[clamp(42px,5.6vw,68px)] leading-[1.05] font-semibold tracking-[-0.025em]">
              {t("headline")}
            </h1>
            <p className="max-w-[480px] text-xl leading-normal text-muted-foreground">
              {t("subcopy")}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/brand-setup"
                className={cn(buttonVariants(), pill56, "bg-accent text-white hover:bg-accent/90")}
              >
                {t("createSite")}
              </Link>
              <Link
                href="/book"
                className={cn(buttonVariants(), pill56, "bg-white text-ink hover:bg-white/90")}
              >
                {t("tryTraveller")}
              </Link>
            </div>
          </div>

          <div className="relative h-[520px] min-w-0 flex-[1_1_360px] overflow-hidden rounded-[36px] bg-hairline">
            <span className="absolute top-5 left-5 text-[13px] font-bold tracking-wide text-muted-foreground uppercase">
              {t("heroPlaceholder")}
            </span>
            <div className="tb-eta-pulse absolute right-5 bottom-5 left-5 rounded-3xl bg-white px-5 py-[18px]">
              <p className="text-[13px] text-muted-foreground">
                {t("driverOnWay")}
              </p>
              <p className="text-[28px] font-bold">08:34–08:44</p>
            </div>
          </div>
        </section>

        <section style={{ animationDelay: "120ms" }} className="tb-rise grid grid-cols-[repeat(auto-fit,minmax(min(100%,460px),1fr))] gap-6">
          <FeatureCard
            title={t("brandTitle")}
            copy={t("brandCopy")}
          >
            <HighlightCard>
              <div className="flex items-center gap-3">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent text-xl font-bold text-white">
                  {brandInitial("Vagalume Transfers")}
                </span>
                <span className="text-lg font-bold">Vagalume Transfers</span>
              </div>
              <div className="mt-4 flex gap-3">
                {BRAND_COLORS.map((colour, index) => (
                  <span
                    key={colour}
                    className="size-10 rounded-full border-[3px] border-white"
                    style={{
                      backgroundColor: colour,
                      boxShadow:
                        index === 0
                          ? "0 0 0 2px #17191F"
                          : "0 0 0 2px #FFFFFF",
                    }}
                  />
                ))}
              </div>
            </HighlightCard>
            <SkeletonBar className="h-[22px] w-[70%]" />
            <SkeletonBar className="h-[22px] w-[48%]" />
            <SkeletonBar className="h-[90px] rounded-[20px]" />
          </FeatureCard>

          <FeatureCard
            title={t("pickupsTitle")}
            copy={t("pickupsCopy")}
          >
            <SkeletonBar className="h-[18px] w-[45%]" />
            <HighlightCard>
              <p className="text-[32px] font-bold">08:30–08:45</p>
              <p className="mt-1.5 text-[17px] font-bold">{t("pickupPlace")}</p>
              <p className="text-sm text-muted-foreground">
                {t("pickupPoint")}
              </p>
            </HighlightCard>
            {[0, 1, 2].map((row) => (
              <div key={row} className="flex items-center gap-3">
                <span className="size-3.5 shrink-0 rounded-full bg-hairline" />
                <div className="flex flex-1 flex-col gap-1.5">
                  <SkeletonBar className="h-3 w-[55%]" />
                  <SkeletonBar className="h-3 w-[35%]" />
                </div>
                <SkeletonBar className="h-3 w-16" />
              </div>
            ))}
          </FeatureCard>

          <FeatureCard
            title={t("paidTitle")}
            copy={t("paidCopy")}
          >
            <SkeletonBar className="h-16 rounded-[20px]" />
            <SkeletonBar className="h-[18px] w-[60%]" />
            <HighlightCard>
              <p className="text-sm text-muted-foreground">{t("bookingPaid")}</p>
              <p className="text-[40px] leading-[1.2] font-bold">€76</p>
              <p className="text-[15px] font-bold text-accent">
                {t("goesToStripe")}
              </p>
            </HighlightCard>
            <SkeletonBar className="h-11" />
            <SkeletonBar className="h-11" />
          </FeatureCard>

          <FeatureCard
            title={t("callsTitle")}
            copy={t("callsCopy")}
          >
            <div className="relative h-24 shrink-0 rounded-[20px] bg-[#DFE8E6]">
              <span className="absolute top-2 left-3 text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
                {t("mapPlaceholder")}
              </span>
              <svg
                aria-hidden
                viewBox="0 0 300 96"
                className="absolute inset-0 h-full w-full"
                preserveAspectRatio="none"
              >
                <path
                  d="M16 78 C 90 78, 120 30, 190 34 S 260 22, 284 18"
                  fill="none"
                  stroke="#0B6FC2"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <circle cx="284" cy="18" r="7" fill="#0B6FC2" />
              </svg>
            </div>
            <HighlightCard>
              <p className="text-sm text-muted-foreground">
                {t("driverOnWay")}
              </p>
              <p className="text-4xl font-bold">08:34–08:44</p>
              <p className="text-sm text-muted-foreground">
                {t("driverDetail")}
              </p>
            </HighlightCard>
            <SkeletonBar className="h-3 w-[55%]" />
            <SkeletonBar className="h-11" />
          </FeatureCard>
        </section>
      </div>
    </main>
  );
}
