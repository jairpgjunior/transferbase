import { cn } from "@/lib/utils";

/**
 * Transferbase logo — steering wheel, chosen by Jair 1 Jan 2027 from his
 * reference image (original SVG drawn here): SINGLE COLOUR blue accent
 * (white on dark/photo), thick outer ring, three spokes (left/right/bottom)
 * with rounded corners/joins everywhere, solid filled hub — NO centre
 * circle/hole, so it never reads as a pokeball. Bold geometry, readable at
 * 16px (favicon/thumbnail). Wordmark: "transfer" ink/white, "base"
 * accent/light-blue. Same mark in app/icon.svg for consistency.
 */
export function LogoMark({
  className,
  tone = "color",
}: {
  className?: string;
  tone?: "color" | "white";
}) {
  const color = tone === "white" ? "#FFFFFF" : "#0B6FC2";
  return (
    <svg
      viewBox="0 0 48 48"
      role="img"
      aria-hidden="true"
      className={cn("size-10 shrink-0", className)}
    >
      <g
        fill="none"
        stroke={color}
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="24" cy="24" r="18.5" />
        <path d="M24 24 H6.5" />
        <path d="M24 24 H41.5" />
        <path d="M24 24 V41.5" />
      </g>
      <circle cx="24" cy="24" r="6.5" fill={color} />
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
