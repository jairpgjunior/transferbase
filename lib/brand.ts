export const BRAND_COLORS = ["#0B6FC2", "#0F766E", "#B4460F", "#6D3FC4"] as const;

export function brandInitial(name: string): string {
  const trimmed = name.trim();
  return trimmed ? trimmed.charAt(0).toUpperCase() : "?";
}

/** Text colour on a brand accent: ink when luminance > 0.18, else white (screen spec). */
export function onAccentColor(hex: string): "#17191F" | "#FFFFFF" {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return "#FFFFFF";
  const value = parseInt(match[1], 16);
  const channels = [(value >> 16) & 255, (value >> 8) & 255, value & 255].map(
    (channel) => {
      const srgb = channel / 255;
      return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
    },
  );
  const luminance =
    0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  return luminance > 0.18 ? "#17191F" : "#FFFFFF";
}
