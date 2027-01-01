import { cn } from "@/lib/utils";

/**
 * Transferbase logo — steering-wheel option 6 "Tile", chosen by Jair
 * 1 Jan 2027 from the refined wheel variations (prototype, removed after choice):
 * white wheel on blue accent rounded-square tile, thick ring, three
 * spokes (left/right/bottom), rounded corners/joins everywhere, solid
 * hub — NO centre circle/hole, so it never reads as a pokeball. The tile
 * is kept on every background (light/dark/photo) for consistency; `tone`
 * is retained for API compatibility and no longer changes the mark.
 * Wordmark: "transfer" ink/white, "base" accent/light-blue. Same tile in
 * app/icon.svg (favicon) for consistency.
 */
export function LogoMark({
  className,
}: {
  className?: string;
  tone?: "color" | "white";
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      role="img"
      aria-hidden="true"
      className={cn("size-10 shrink-0", className)}
    >
      <rect x="2" y="2" width="44" height="44" rx="13" fill="#0B6FC2" />
      <g
        fill="none"
        stroke="#FFFFFF"
        strokeLinecap="round"
        strokeLinejoin="round"
        transform="translate(24 24) scale(0.64) translate(-24 -24)"
      >
        <circle cx="24" cy="24" r="19.5" strokeWidth="6.5" />
        <path d="M24 24 H5" strokeWidth="6" />
        <path d="M24 24 H43" strokeWidth="6" />
        <path d="M24 24 V43" strokeWidth="6" />
      </g>
      <circle cx="24" cy="24" r="3.9" fill="#FFFFFF" />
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
