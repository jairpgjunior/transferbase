import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["pt-BR", "en", "es"],
  defaultLocale: "pt-BR",
  localePrefix: "as-needed",
  // Deterministic shared links: cookie never overrides unprefixed URL.
  // Unprefixed is always pt-BR, /en and /es explicit. (GTM test 1 Jan 2027)
  localeDetection: false,
});

export type Locale = (typeof routing.locales)[number];
