import { cn } from "@/lib/utils";

/**
 * Transferbase logo — variant 6 "Base", chosen by Jair 1 Jan 2027:
 * big route dot over a bold arc + thick platform bar. Bold geometry only,
 * readable at 16px (favicon/thumbnail). Wordmark: "transfer" ink/white,
 * "base" accent/light-blue. Same mark in app/icon.svg for consistency.
 */
export function LogoMark({
  className,
  tone = "color",
}: {
  className?: string;
  tone?: "color" | "white";
}) {
  const primary = tone === "white" ? "#FFFFFF" : "#0B6FC2";
  const secondary = tone === "white" ? "#7FC1EE" : "#17191F";
  return (
    <svg
      viewBox="0 0 48 48"
      role="img"
      aria-hidden="true"
      className={cn("size-10 shrink-0", className)}
    >
      <circle cx="24" cy="13" r="7" fill={primary} />
      <path
        d="M8 32 a17 17 0 0 1 32 0"
        fill="none"
        stroke={secondary}
        strokeWidth="7"
        strokeLinecap="round"
      />
      <rect x="4" y="37" width="40" height="8" rx="4" fill={primary} />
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
      <LogoMark className={mark} tone={variant === "white" ? "white" : "color"} />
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
