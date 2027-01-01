"use client";

import { Suspense } from "react";

import { useLocale } from "next-intl";
import { Check, ChevronDown } from "lucide-react";
import { usePathname, useRouter } from "@/i18n/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/**
 * Language dropdown with flags (Jair, 1 Jan 2027).
 * Flags are inline SVG (not emoji) so they render identically everywhere,
 * including headless QA screenshots.
 */
function Flag({ code }: { code: string }) {
  const common = "h-4 w-6 shrink-0 overflow-hidden rounded-[3px] ring-1 ring-black/10";
  if (code === "pt-BR")
    return (
      <svg viewBox="0 0 24 16" className={common} aria-hidden="true">
        <rect width="24" height="16" fill="#009739" />
        <path d="M12 2 L21 8 L12 14 L3 8 Z" fill="#FEDD00" />
        <circle cx="12" cy="8" r="3.2" fill="#012169" />
      </svg>
    );
  if (code === "es")
    return (
      <svg viewBox="0 0 24 16" className={common} aria-hidden="true">
        <rect width="24" height="16" fill="#AA151B" />
        <rect y="4" width="24" height="8" fill="#F1BF00" />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 16" className={common} aria-hidden="true">
      <rect width="24" height="16" fill="#fff" />
      {[0, 2, 4, 6, 8, 10, 12].map((i) => (
        <rect key={i} y={(i * 16) / 13} width="24" height={16 / 13} fill="#B22234" />
      ))}
      <rect width="11" height={112 / 13} fill="#3C3B6E" />
    </svg>
  );
}

const LOCALES = [
  { code: "pt-BR", label: "Português" },
  { code: "en", label: "English" },
  { code: "es", label: "Español" },
] as const;

function LocaleSwitcherInner() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const current = LOCALES.find((l) => l.code === locale) ?? LOCALES[0];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Idioma / Language / Idioma"
        className="flex cursor-pointer items-center gap-2 rounded-full bg-white px-3 py-2 text-sm font-bold shadow-sm transition hover:shadow focus-visible:outline-2 focus-visible:outline-accent"
      >
        <Flag code={current.code} />
        <span>{current.label}</span>
        <ChevronDown className="size-4 opacity-60" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44 rounded-2xl p-1.5">
        {LOCALES.map((l) => (
          <DropdownMenuItem
            key={l.code}
            onClick={() =>
              router.replace(
                {
                  pathname,
                  query: Object.fromEntries(
                    new URLSearchParams(window.location.search),
                  ),
                },
                { locale: l.code },
              )
            }
            className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-semibold"
          >
            <Flag code={l.code} />
            <span className="flex-1">{l.label}</span>
            {locale === l.code && <Check className="size-4" aria-hidden="true" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function LocaleSwitcher() {
  const locale = useLocale();
  const current = LOCALES.find((l) => l.code === locale) ?? LOCALES[0];
  return (
    <Suspense
      fallback={
        <span className="flex items-center gap-2 rounded-full bg-white px-3 py-2 text-sm font-bold shadow-sm">
          <Flag code={current.code} />
          <span>{current.label}</span>
          <ChevronDown className="size-4 opacity-60" aria-hidden="true" />
        </span>
      }
    >
      <LocaleSwitcherInner />
    </Suspense>
  );
}
