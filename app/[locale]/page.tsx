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
  const studio = await getTranslations("studio");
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
            href="/studio"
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
                href="/studio"
                className={cn(buttonVariants(), pill56, "bg-accent text-white hover:bg-accent/90")}
              >
                {t("createSite")}
              </Link>
              <button type="button" disabled title={t("tryTraveller")} className={cn(buttonVariants(), pill56, "cursor-not-allowed bg-white text-ink opacity-60")}>
                {t("tryTraveller")}
              </button>
            </div>
          </div>

          <div aria-hidden className="relative min-w-0 flex-[1_1_360px] rounded-[36px] bg-pale-panel p-6">
            <div className="mx-auto max-w-[340px] rounded-[40px] border-8 border-ink bg-background p-5">
              <p className="text-sm font-bold text-accent">ilha-grande.transferbase.app</p>
              <p className="mt-3 text-2xl font-bold">{t("heroRoute")}</p>
              <p className="mt-2 text-muted-foreground">{t("heroWindow")}</p>
              <p className="mt-5 text-4xl font-bold">{t("heroPrice")}</p>
              <p className="mt-5 flex h-12 items-center justify-center rounded-full bg-accent font-bold text-white">{t("createSite")}</p>
              <div className="tb-eta-pulse mt-5 rounded-3xl bg-white px-5 py-4">
                <p className="text-[13px] text-muted-foreground">{t("driverOnWay")}</p>
                <p className="text-[24px] font-bold">07:10–07:25</p>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="tb-rise flex scroll-mt-8 flex-col gap-6">
          <h2 className="text-[clamp(30px,4vw,44px)] leading-[1.1] font-semibold tracking-[-0.02em]">
            {t("featuresTitle")}
          </h2>
          <div style={{ animationDelay: "120ms" }} className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,460px),1fr))] gap-6">
          <FeatureCard
            title={t("featureBrandTitle")}
            copy={t("featureBrandCopy")}
          >
            {/* Real brand setup interface (Studio, screen 07) in miniature:
                placeholders are replaced by real UI as features are built. */}
            <HighlightCard>
              <div className="flex items-center gap-3">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent text-xl font-bold text-white">
                  {brandInitial("Ilha Grande Transfers")}
                </span>
                <span className="text-lg font-bold">Ilha Grande Transfers</span>
              </div>
              <p className="mt-4 text-sm font-bold">{studio("companyName")}</p>
              <p className="mt-1.5 flex h-11 items-center rounded-2xl border border-input bg-white px-3.5 text-[15px]">
                Ilha Grande Transfers
              </p>
              <p className="mt-3 text-sm font-bold">{studio("webAddress")}</p>
              <p className="mt-1.5 flex h-11 items-center gap-1 rounded-2xl border border-input bg-white px-3.5 text-[15px]">
                ilha-grande
                <span className="text-muted-foreground">.transferbase.app</span>
              </p>
              <div className="mt-4 flex items-center gap-3">
                {BRAND_COLORS.map((colour, index) => (
                  <span
                    key={colour}
                    className="size-9 rounded-full border-[3px] border-white"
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
              <p className="mt-4 flex h-11 items-center justify-center rounded-full bg-ink font-bold text-white">
                {studio("save")}
              </p>
            </HighlightCard>
          </FeatureCard>

          <FeatureCard
            title={t("featureRoutesTitle")}
            copy={t("featureRoutesCopy")}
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
            title={t("featurePaymentsTitle")}
            copy={t("featurePaymentsCopy")}
          >
            <SkeletonBar className="h-16 rounded-[20px]" />
            <SkeletonBar className="h-[18px] w-[60%]" />
            <HighlightCard>
              <p className="text-sm text-muted-foreground">{t("bookingPaid")}</p>
              <p className="text-[40px] leading-[1.2] font-bold">R$ 240</p>
              <p className="text-[15px] font-bold text-accent">
                {t("goesToStripe")}
              </p>
            </HighlightCard>
            <SkeletonBar className="h-11" />
            <SkeletonBar className="h-11" />
          </FeatureCard>

          <FeatureCard
            title={t("featureTrackingTitle")}
            copy={t("featureTrackingCopy")}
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

          <FeatureCard title={t("featureWaitlistTitle")} copy={t("featureWaitlistCopy")}>
            <SkeletonBar className="h-[18px] w-[50%]" />
            <HighlightCard>
              <p className="inline-flex rounded-full bg-pale-panel px-3 py-1 text-sm font-bold text-accent">{t("mockWaitlistBadge")}</p>
              <p className="mt-3 text-[32px] font-bold">{t("mockWaitlistSeat")}</p>
              <p className="mt-1.5 text-sm text-muted-foreground">Rio de Janeiro. Ilha Grande. 07:00</p>
              <p className="mt-4 flex h-11 items-center justify-center rounded-full bg-accent font-bold text-white">{t("mockWaitlistCta")}</p>
            </HighlightCard>
            <SkeletonBar className="h-11" />
            <SkeletonBar className="h-3 w-[60%]" />
          </FeatureCard>

          <FeatureCard title={t("featureChangeTitle")} copy={t("featureChangeCopy")}>
            <SkeletonBar className="h-[18px] w-[45%]" />
            <HighlightCard>
              <div className="flex items-center justify-between text-[28px] font-bold">
                <span className="text-muted-foreground line-through">{t("mockChangeFrom")}</span>
                <span aria-hidden>→</span>
                <span>{t("mockChangeTo")}</span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">Rio de Janeiro. Ilha Grande</p>
              <p className="mt-4 flex h-11 items-center justify-center rounded-full bg-ink font-bold text-white">{t("mockChangeCta")}</p>
            </HighlightCard>
            <SkeletonBar className="h-11" />
            <SkeletonBar className="h-3 w-[55%]" />
          </FeatureCard>

          <FeatureCard title={t("featureAdminTitle")} copy={t("featureAdminCopy")}>
            <HighlightCard>
              <p className="text-sm text-muted-foreground">{t("mockAdminCapacity")}</p>
              <p className="text-[40px] leading-[1.2] font-bold">18/24</p>
              <div className="mt-2 h-3 overflow-hidden rounded-full bg-hairline">
                <div className="h-full w-3/4 rounded-full bg-accent" />
              </div>
              <p className="mt-4 flex h-11 items-center justify-center rounded-full bg-accent font-bold text-white">{t("mockAdminLink")}. R$ 240</p>
            </HighlightCard>
            <SkeletonBar className="h-11" />
            <SkeletonBar className="h-3 w-[65%]" />
          </FeatureCard>

          <FeatureCard title={t("featureSeoTitle")} copy={t("featureSeoCopy")}>
            <p className="flex h-12 items-center rounded-full border border-input bg-white px-5 text-[15px] font-bold">{t("mockSeoQuery")}</p>
            <HighlightCard>
              <p className="text-sm font-bold text-accent">{t("mockSeoResult")}</p>
              <p className="mt-1.5 text-xl font-bold">Ilha Grande Transfers</p>
              <p className="mt-1 text-sm text-muted-foreground">Rio de Janeiro. Ilha Grande. R$ 240</p>
            </HighlightCard>
            <SkeletonBar className="h-3 w-[70%]" />
            <SkeletonBar className="h-3 w-[50%]" />
          </FeatureCard>
          </div>
        </section>
        <footer className="border-t border-hairline pt-6">
          <div className="flex flex-wrap items-center gap-3">
            <Logo />
            {([["/info/pricing", t("footerPrice")], ["/info/terms", t("terms")], ["/info/privacy", t("privacy")], ["/info/contact", t("contact")]] as const).map(([href, label]) => (
              <Link key={href} href={href} className="cursor-pointer rounded-full bg-white px-4 py-2 text-sm font-bold hover:no-underline">{label}</Link>
            ))}
          </div>
          <p className="mt-4 text-sm text-muted-foreground">{t("copyright")}</p>
        </footer>
      </div>
    </main>
  );
}
