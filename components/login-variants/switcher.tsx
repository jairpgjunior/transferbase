import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export type LoginVariant = "a" | "b" | "c";

/**
 * PROTOTYPE CHROME — removable once Jair picks a variant.
 * Floating A/B/C switcher so the three login moods can be compared
 * on the same preview deploy (/login?variant=a|b|c).
 */
export async function LoginVariantSwitcher({
  current,
}: {
  current: LoginVariant;
}) {
  const t = await getTranslations("login");
  const options: { id: LoginVariant; label: string }[] = [
    { id: "a", label: t("variantA") },
    { id: "b", label: t("variantB") },
    { id: "c", label: t("variantC") },
  ];
  return (
    <nav
      aria-label={t("prototypeChoose")}
      className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full bg-ink/90 p-1.5 shadow-[0_18px_40px_rgba(23,25,31,0.35)] backdrop-blur"
    >
      <span className="hidden px-3 text-[13px] font-bold text-white/70 sm:block">
        {t("prototypeChoose")}
      </span>
      {options.map((option) => (
        <Link
          key={option.id}
          href={`/login?variant=${option.id}`}
          aria-current={current === option.id ? "page" : undefined}
          className={cn(
            "tb-press rounded-full px-4 py-2 text-sm font-bold whitespace-nowrap",
            current === option.id
              ? "bg-accent text-white"
              : "text-white/80 hover:bg-white/10 hover:text-white",
          )}
        >
          {option.label}
        </Link>
      ))}
    </nav>
  );
}
