import { cn } from "@/lib/utils";

/**
 * Transferbase logo: rounded-square mark with a route motif
 * (origin dot → dashed route → destination pin) + wordmark
 * ("transfer" in ink/white, "base" in accent, per exploration screens).
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      role="img"
      aria-hidden="true"
      className={cn("size-10 shrink-0", className)}
    >
      <defs>
        <linearGradient id="tb-logo-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0B6FC2" />
          <stop offset="100%" stopColor="#084E8A" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="12" fill="url(#tb-logo-grad)" />
      <path
        d="M11 29 C 16 29, 15 18, 20 15 S 27 12, 29 10"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray="0.1 5"
      />
      <circle cx="11" cy="29" r="3" fill="#FFFFFF" />
      <circle cx="29" cy="10" r="3.4" fill="#FFFFFF" />
      <circle cx="29" cy="10" r="1.5" fill="#0B6FC2" />
    </svg>
  );
}

export function Logo({
  variant = "ink",
  size = "md",
  className,
}: {
  variant?: "ink" | "white";
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const mark = size === "sm" ? "size-8" : size === "lg" ? "size-12" : "size-10";
  const text =
    size === "sm" ? "text-[21px]" : size === "lg" ? "text-[32px]" : "text-[26px]";
  return (
    <span
      className={cn("inline-flex items-center gap-2.5", className)}
      aria-label="transferbase"
    >
      <LogoMark className={mark} />
      <span
        aria-hidden="true"
        className={cn(
          "leading-none font-bold tracking-[-0.02em]",
          text,
          variant === "white" ? "text-white" : "text-ink",
        )}
      >
        transfer
        <span className={variant === "white" ? "text-[#7FC1EE]" : "text-accent"}>
          base
        </span>
      </span>
    </span>
  );
}
