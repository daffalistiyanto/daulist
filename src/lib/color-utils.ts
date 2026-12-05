export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 13, g: 27, b: 42 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((x) => x.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const srgb = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

export function getContrastRatio(hex1: string, hex2: string): number {
  const l1 = getRelativeLuminance(hex1);
  const l2 = getRelativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function getReadableTextColor(bgHex: string): string {
  const lightContrast = getContrastRatio(bgHex, "#F8FAFC");
  const darkContrast = getContrastRatio(bgHex, "#0F172A");
  return lightContrast >= darkContrast ? "#F8FAFC" : "#0F172A";
}

export function ensureContrastText(
  bgHex: string,
  preferredTextHex: string,
  minRatio = 4.5
): { color: string; adjusted: boolean; ratio: number } {
  const ratio = getContrastRatio(bgHex, preferredTextHex);
  if (ratio >= minRatio) {
    return { color: preferredTextHex, adjusted: false, ratio };
  }
  const fallback = getReadableTextColor(bgHex);
  return {
    color: fallback,
    adjusted: true,
    ratio: getContrastRatio(bgHex, fallback),
  };
}

export function deriveMutedText(bgHex: string, textHex: string): string {
  const bg = hexToRgb(bgHex);
  const fg = hexToRgb(textHex);
  // Mix 68% foreground + 32% background for clean readable muted text
  return rgbToHex(
    fg.r * 0.68 + bg.r * 0.32,
    fg.g * 0.68 + bg.g * 0.32,
    fg.b * 0.68 + bg.b * 0.32
  );
}

export function deriveElevatedSurface(bgHex: string): string {
  const lum = getRelativeLuminance(bgHex);
  const { r, g, b } = hexToRgb(bgHex);
  if (lum < 0.2) {
    return rgbToHex(r + 14, g + 16, b + 20);
  }
  return rgbToHex(r - 12, g - 12, b - 12);
}

export function hexWithAlpha(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getDeterministicGlowColor(seed: string): string {
  const palette = [
    "#F4B400",
    "#00C2CB",
    "#FF6B6B",
    "#A7C957",
    "#FF2E88",
    "#FF8C00",
    "#8B5CF6",
    "#10B981",
  ];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return palette[hash % palette.length];
}
