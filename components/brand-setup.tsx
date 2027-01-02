"use client";

/**
 * Brand setup (Studio), screen 07 / issue #22.
 * Authenticated operator edits company name, slug, logo and brand colour
 * with a live phone preview; saves to Supabase operators + sites, logo to
 * the operator-logos storage bucket. Unauthenticated visitors go to login.
 */
import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Logo } from "@/components/logo";
import { Link, useRouter } from "@/i18n/navigation";
import { BRAND_COLORS, brandInitial, onAccentColor } from "@/lib/brand";
import {
  LOGO_ACCEPT,
  isDuplicateSlugError,
  logoExtension,
  sanitizeSlug,
  validateLogoFile,
  validateSlug,
} from "@/lib/site";
import { createClient } from "@/lib/supabase/client";

const COLOR_LABEL_KEYS = [
  "colorBlue",
  "colorTeal",
  "colorTerracotta",
  "colorViolet",
] as const;

type SiteRow = {
  company_name: string;
  slug: string;
  brand_color: string;
  logo_path: string | null;
};

type LoadState = "loading" | "ready" | "loadError" | "notConfigured";

export function BrandSetup() {
  const t = useTranslations("studio");
  const locale = useLocale();
  const router = useRouter();
  const slugRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [loadState, setLoadState] = useState<LoadState>(() =>
    createClient() ? "loading" : "notConfigured",
  );
  const [reloadKey, setReloadKey] = useState(0);
  const [showSkeleton, setShowSkeleton] = useState(false);
  useEffect(() => { const id = setTimeout(() => setShowSkeleton(true), 350); return () => clearTimeout(id); }, []);
  const [userId, setUserId] = useState<string | null>(null);

  const [companyName, setCompanyName] = useState("");
  const [slug, setSlug] = useState("");
  const [brandColor, setBrandColor] = useState<string>(BRAND_COLORS[0]);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoPath, setLogoPath] = useState<string | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);

  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [companyError, setCompanyError] = useState<string | null>(null);
  const [slugError, setSlugError] = useState<string | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;
    let active = true;
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (!active) return;
      const user = data.session?.user;
      if (!user) {
        router.replace({ pathname: "/login", query: { next: locale === "pt-BR" ? "/studio" : `/${locale}/studio` } });
        return;
      }
      setUserId(user.id);
      const { data: site, error } = await supabase
        .from("sites")
        .select("company_name, slug, brand_color, logo_path")
        .eq("operator_id", user.id)
        .maybeSingle<SiteRow>();
      if (!active) return;
      if (error) {
        setLoadState("loadError");
        return;
      }
      if (site) {
        setCompanyName(site.company_name);
        setSlug(site.slug);
        setBrandColor(site.brand_color.toUpperCase());
        setLogoPath(site.logo_path);
        setLogoPreview(
          site.logo_path
            ? supabase.storage
                .from("operator-logos")
                .getPublicUrl(site.logo_path).data.publicUrl
            : null,
        );
      }
      setLoadState("ready");
    })();
    return () => {
      active = false;
    };
  }, [router, reloadKey, locale]);

  function edited() {
    setSaved(false);
    setSaveError(null);
  }

  function onLogoChange(file: File | undefined) {
    if (!file) return;
    const result = validateLogoFile(file);
    if (!result.ok) {
      setLogoError(
        result.reason === "tooLarge" ? t("logoTooLarge") : t("logoInvalidType"),
      );
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    setLogoError(null);
    setLogoFile(file);
    edited();
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setLogoPreview(reader.result);
    };
    reader.readAsDataURL(file);
  }

  async function onSave(event: React.FormEvent) {
    event.preventDefault();
    const supabase = createClient();
    if (!supabase || !userId || saving) return;

    const name = companyName.trim();
    setCompanyError(name ? null : t("companyRequired"));
    const slugResult = validateSlug(slug);
    setSlugError(
      slugResult.ok
        ? null
        : slugResult.reason === "tooShort"
          ? t("slugTooShort")
          : slugResult.reason === "tooLong"
            ? t("slugTooLong")
            : slugResult.reason === "reserved"
              ? t("slugReserved")
              : t("slugInvalid"),
    );
    if (!name || !slugResult.ok) {
      if (!slugResult.ok) slugRef.current?.focus();
      return;
    }
    if (logoFile) {
      const logoResult = validateLogoFile(logoFile);
      if (!logoResult.ok) {
        setLogoError(
          logoResult.reason === "tooLarge"
            ? t("logoTooLarge")
            : t("logoInvalidType"),
        );
        return;
      }
    }

    setSaving(true);
    setSaveError(null);
    try {
      let nextLogoPath = logoPath;
      if (logoFile) {
        nextLogoPath = `${userId}/logo.${logoExtension(logoFile.type)}`;
        const { error: uploadError } = await supabase.storage
          .from("operator-logos")
          .upload(nextLogoPath, logoFile, {
            upsert: true,
            contentType: logoFile.type,
          });
        if (uploadError) throw uploadError;
      }

      const { error: operatorError } = await supabase
        .from("operators")
        .upsert({ id: userId }, { onConflict: "id" });
      if (operatorError) throw operatorError;

      const { error: siteError } = await supabase
        .from("sites")
        .upsert(
          {
            operator_id: userId,
            company_name: name,
            slug,
            brand_color: brandColor.toUpperCase(),
            logo_path: nextLogoPath,
          },
          { onConflict: "operator_id" },
        )
        .select("company_name, slug, brand_color, logo_path")
        .single<SiteRow>();
      if (siteError) {
        if (isDuplicateSlugError(siteError)) {
          setSlugError(t("slugTaken"));
          slugRef.current?.focus();
          return;
        }
        throw siteError;
      }

      setLogoPath(nextLogoPath);
      setLogoFile(null);
      if (fileRef.current) fileRef.current.value = "";
      setSaved(true);
    } catch {
      setSaveError(t("saveError"));
    } finally {
      setSaving(false);
    }
  }

  const onAccent = onAccentColor(brandColor);
  const inputClass =
    "h-[52px] w-full rounded-2xl border border-input bg-white px-4 text-base text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/30 aria-[invalid=true]:border-[#B3261E]";
  const errorClass = "text-sm font-medium text-[#B3261E]";

  if (loadState === "loading" && !showSkeleton) return <main aria-busy="true" className="min-h-screen bg-background" />;
  return (
    <main className="min-h-[900px] bg-background px-[clamp(20px,4vw,56px)] py-7 text-ink">
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-7">
        <header className="tb-rise flex flex-wrap items-center justify-between gap-3">
          <Link href="/" aria-label="transferbase">
            <Logo size="sm" />
          </Link>
          <nav className="flex gap-2" aria-label={t("tabBrand")}>
            <span
              aria-current="page"
              className="flex h-12 items-center rounded-3xl bg-ink px-6 font-bold text-white"
            >
              {t("tabBrand")}
            </span>
            <button
              type="button"
              disabled
              aria-disabled="true"
              title={t("paymentsSoon")}
              className="flex h-12 cursor-not-allowed items-center rounded-3xl bg-white px-6 font-bold text-ink opacity-60"
            >
              {t("tabPayments")} · {t("paymentsSoon").split(". ")[1] ?? t("paymentsSoon")}
            </button>
          </nav>
        </header>

        {loadState === "loading" && showSkeleton ? (
          <div aria-busy="true" className="flex flex-wrap items-start gap-7">
            <div className="flex flex-[1_1_min(480px,100%)] flex-col gap-[22px] rounded-[28px] bg-white p-7">
              <div className="tb-skeleton h-10 w-56 rounded-2xl bg-pale-panel" />
              <div className="tb-skeleton h-[52px] w-full rounded-2xl bg-pale-panel" />
              <div className="tb-skeleton h-[52px] w-full rounded-2xl bg-pale-panel" />
              <div className="tb-skeleton h-14 w-full rounded-[28px] bg-pale-panel" />
            </div>
            <div className="tb-skeleton mx-auto h-[660px] w-full max-w-[340px] flex-[0_1_340px] rounded-[44px] bg-pale-panel" />
            <span className="sr-only">{t("loading")}</span>
          </div>
        ) : loadState === "loading" ? <div aria-busy="true" className="min-h-[400px]" /> : loadState !== "ready" ? (
          <div className="tb-rise flex max-w-[640px] flex-col items-start gap-5 rounded-[28px] bg-white p-7">
            <p role="alert" className="text-[17px] text-muted-foreground">
              {loadState === "notConfigured" ? t("notConfigured") : t("loadError")}
            </p>
            {loadState === "loadError" ? (
              <button
                type="button"
                onClick={() => {
                  setLoadState("loading");
                  setReloadKey((key) => key + 1);
                }}
                className="tb-press h-14 rounded-[28px] bg-ink px-8 text-[17px] font-bold text-white"
              >
                {t("retry")}
              </button>
            ) : (
              <Link
                href="/login"
                className="tb-press inline-flex h-14 items-center rounded-[28px] bg-ink px-8 text-[17px] font-bold text-white"
              >
                {t("tabBrand")}
              </Link>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-start gap-7">
            <form
              onSubmit={onSave}
              noValidate
              className="tb-rise flex min-w-0 flex-[1_1_min(480px,100%)] flex-col gap-[22px] rounded-[28px] bg-white p-7"
            >
              <div>
                <h1 className="m-0 text-[32px] leading-tight font-semibold tracking-[-0.02em]">
                  {t("title")}
                </h1>
                <p className="mt-1.5 text-muted-foreground">{t("subtitle")}</p>
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="company-name" className="font-bold">
                  {t("companyName")}
                </label>
                <input
                  id="company-name"
                  type="text"
                  value={companyName}
                  maxLength={120}
                  autoComplete="organization"
                  aria-invalid={companyError ? true : undefined}
                  aria-describedby={companyError ? "company-name-error" : undefined}
                  onChange={(event) => {
                    setCompanyName(event.target.value);
                    setCompanyError(null);
                    edited();
                  }}
                  className={inputClass}
                />
                {companyError ? (
                  <p id="company-name-error" role="alert" className={errorClass}>
                    {companyError}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="web-address" className="font-bold">
                  {t("webAddress")}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="web-address"
                    ref={slugRef}
                    type="text"
                    value={slug}
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    aria-invalid={slugError ? true : undefined}
                    aria-describedby={slugError ? "web-address-error" : undefined}
                    onChange={(event) => {
                      setSlug(sanitizeSlug(event.target.value));
                      setSlugError(null);
                      edited();
                    }}
                    className={`${inputClass} min-w-0 flex-1`}
                  />
                  <span className="shrink-0 text-muted-foreground">
                    .transferbase.app
                  </span>
                </div>
                {slugError ? (
                  <p id="web-address-error" role="alert" className={errorClass}>
                    {slugError}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="logo-file" className="font-bold">
                  {t("logo")}
                </label>
                <input
                  id="logo-file"
                  ref={fileRef}
                  type="file"
                  accept={LOGO_ACCEPT}
                  aria-invalid={logoError ? true : undefined}
                  aria-describedby={logoError ? "logo-file-error" : "logo-file-hint"}
                  onChange={(event) => onLogoChange(event.target.files?.[0])}
                  className="min-h-11 w-full text-base text-ink file:mr-3 file:h-11 file:rounded-full file:border-0 file:bg-pale-panel file:px-5 file:font-bold file:text-ink"
                />
                {logoError ? (
                  <p id="logo-file-error" role="alert" className={errorClass}>
                    {logoError}
                  </p>
                ) : (
                  <p id="logo-file-hint" className="text-sm text-muted-foreground">
                    {t("logoHint")}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <span id="brand-colour-label" className="font-bold">
                  {t("brandColour")}
                </span>
                <div
                  role="group"
                  aria-labelledby="brand-colour-label"
                  className="flex flex-wrap items-center gap-3"
                >
                  {BRAND_COLORS.map((colour, index) => {
                    const selected =
                      brandColor.toUpperCase() === colour.toUpperCase();
                    return (
                      <button
                        key={colour}
                        type="button"
                        aria-label={t(COLOR_LABEL_KEYS[index])}
                        aria-pressed={selected}
                        onClick={() => {
                          setBrandColor(colour);
                          edited();
                        }}
                        className="tb-press size-12 shrink-0 rounded-full border-4 border-white"
                        style={{
                          backgroundColor: colour,
                          boxShadow: `0 0 0 2px ${selected ? "#17191F" : "#FFFFFF"}`,
                        }}
                      />
                    );
                  })}
                  <label
                    htmlFor="custom-colour"
                    className="ml-1 flex items-center gap-2 font-bold"
                  >
                    {t("custom")}
                    <input
                      id="custom-colour"
                      type="color"
                      value={brandColor.toLowerCase()}
                      onChange={(event) => {
                        setBrandColor(event.target.value.toUpperCase());
                        edited();
                      }}
                      className="size-12 shrink-0 border-0 bg-transparent p-0"
                    />
                  </label>
                </div>
              </div>

              <p className="text-sm text-muted-foreground">{t("poweredNote")}</p>

              {saveError ? (
                <p role="alert" className={errorClass}>
                  {saveError}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={saving}
                aria-live="polite"
                className="tb-press h-14 rounded-[28px] bg-ink text-[17px] font-bold text-white disabled:opacity-60"
              >
                {saving ? t("saving") : saved ? t("saved") : t("save")}
              </button>
            </form>

            <div
              aria-label={t("previewHeadline")}
              className="tb-rise tb-delay-1 mx-auto flex h-[660px] w-full max-w-[340px] flex-[0_1_340px] flex-col overflow-hidden rounded-[44px] border-10 border-ink bg-background"
            >
              <div className="flex items-center gap-2.5 px-4 pt-[18px] pb-3">
                {logoPreview ? (
                  // User-uploaded logo (data URL or public storage URL):
                  // next/image cannot optimise either source.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoPreview}
                    alt={t("logoAlt")}
                    className="size-11 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="flex size-11 shrink-0 items-center justify-center rounded-full text-lg font-bold"
                    style={{ backgroundColor: brandColor, color: onAccent }}
                  >
                    {brandInitial(companyName)}
                  </span>
                )}
                <span className="min-w-0 truncate font-bold">
                  {companyName.trim() || " "}
                </span>
              </div>
              <p className="px-4 text-[26px] leading-[1.15] font-semibold tracking-[-0.02em]">
                {t("previewHeadline")}
              </p>
              <div className="relative mx-4 mt-3.5 flex-1 overflow-hidden rounded-3xl bg-map-bg">
                <svg
                  viewBox="0 0 300 380"
                  preserveAspectRatio="xMidYMid slice"
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full"
                >
                  <rect width="300" height="380" fill="#E4ECEA" />
                  <circle cx="238" cy="58" r="30" fill="#F0DCB0" />
                  <path d="M0 150 L110 84 L210 138 L300 96 L300 380 L0 380 Z" fill="#9DBE9C" />
                  <path d="M0 216 L96 158 L196 204 L300 166 L300 380 L0 380 Z" fill="#6E9A6B" />
                  <path d="M0 292 C70 262 120 316 190 292 C240 276 272 296 300 284 L300 380 L0 380 Z" fill="#0B6FC2" opacity="0.55" />
                  <path d="M18 188 H282 M34 224 H266 M52 258 H248" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.5" />
                </svg>
                
                <div className="absolute right-2.5 bottom-2.5 left-2.5 flex flex-col gap-2.5 rounded-[20px] bg-white p-3.5">
                  <span className="font-bold">{t("previewRoute")}</span>
                  <span
                    aria-hidden="true"
                    className="flex h-11 items-center justify-center rounded-[22px] font-bold"
                    style={{ backgroundColor: brandColor, color: onAccent }}
                  >
                    {t("previewBook")}
                  </span>
                </div>
              </div>
              <p className="px-4 pt-2 pb-2.5 text-center text-[11px] text-muted-foreground">
                {t("poweredBy")} <strong>transferbase</strong>
              </p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
