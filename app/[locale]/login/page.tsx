import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { LoginVariantA } from "@/components/login-variants/variant-a";
import { LoginVariantB } from "@/components/login-variants/variant-b";
import { LoginVariantC } from "@/components/login-variants/variant-c";
import {
  LoginVariantSwitcher,
  type LoginVariant,
} from "@/components/login-variants/switcher";

/**
 * Login visual prototype (Matt Pocock prototype skill):
 * question = which login visual/mood delights Jair most?
 * Variants via ?variant=a|b|c (default a). Same functional form in all.
 * Switcher chrome is removable once a variant is chosen.
 */
async function LoginVariants({
  searchParams,
}: {
  searchParams: Promise<{ variant?: string }>;
}) {
  const { variant: raw } = await searchParams;
  const variant: LoginVariant = raw === "b" || raw === "c" ? raw : "a";
  return (
    <>
      {variant === "a" && <LoginVariantA />}
      {variant === "b" && <LoginVariantB />}
      {variant === "c" && <LoginVariantC />}
      <LoginVariantSwitcher current={variant} />
    </>
  );
}

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ variant?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <Suspense fallback={<LoginVariantA />}>
      <LoginVariants searchParams={searchParams} />
    </Suspense>
  );
}
