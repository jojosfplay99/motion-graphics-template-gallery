export interface BrandTheme {
  id: string;
  name: string;
  accent: string;
  accentDark: string;
  lineColor: string;
  surface: string;
  background: string;
  pillBg: string;
  pillText: string;
  text: string;
  isCustom?: boolean;
}

export interface BrandIdentity {
  companyName: string;
  tagline: string;
  logoUrl: string;
}

export const DEFAULT_BRAND_IDENTITY: BrandIdentity = {
  companyName: '',
  tagline: '',
  logoUrl: '',
};

export const BRAND_IDENTITY_STORAGE_KEY = 'remotion_gallery_brand_identity_v1';

export const DEFAULT_BRAND_THEME: BrandTheme = {
  id: 'studio_lime',
  name: 'Studio Lime',
  accent: '#8FA814',
  accentDark: '#5A6B0E',
  lineColor: '#8FA814',
  surface: '#2D3035',
  background: '#1B1E22',
  pillBg: '#8FA814',
  pillText: '#1B1E22',
  text: '#FFFFFF',
};

export const PRESET_BRAND_THEMES: BrandTheme[] = [
  DEFAULT_BRAND_THEME,
  {
    id: 'cobalt_electric',
    name: 'Cobalt Electric',
    accent: '#3B82F6',
    accentDark: '#1D4ED8',
    lineColor: '#60A5FA',
    surface: '#1E293B',
    background: '#0F172A',
    pillBg: '#3B82F6',
    pillText: '#F8FAFC',
    text: '#FFFFFF',
  },
  {
    id: 'sunset_ember',
    name: 'Sunset Ember',
    accent: '#F97316',
    accentDark: '#C2410C',
    lineColor: '#FDBA74',
    surface: '#292524',
    background: '#1C1917',
    pillBg: '#F97316',
    pillText: '#1C1917',
    text: '#FAFAF9',
  },
  {
    id: 'emerald_editorial',
    name: 'Emerald Editorial',
    accent: '#10B981',
    accentDark: '#047857',
    lineColor: '#34D399',
    surface: '#1F2D2A',
    background: '#111917',
    pillBg: '#10B981',
    pillText: '#0B1412',
    text: '#F0FDF9',
  },
  {
    id: 'royal_gold',
    name: 'Royal Gold',
    accent: '#EAB308',
    accentDark: '#A16207',
    lineColor: '#FDE047',
    surface: '#262320',
    background: '#141210',
    pillBg: '#EAB308',
    pillText: '#141210',
    text: '#FEFCE8',
  },
  {
    id: 'editorial_light',
    name: 'Crisp Off-White',
    accent: '#18181B',
    accentDark: '#3F3F46',
    lineColor: '#10B981',
    surface: '#F4F5F2',
    background: '#E4E6E0',
    pillBg: '#18181B',
    pillText: '#FFFFFF',
    text: '#18181B',
  },
];

export const BRAND_THEME_STORAGE_KEY = 'remotion_gallery_brand_theme_v1';
export const CUSTOM_THEMES_STORAGE_KEY = 'remotion_gallery_custom_themes_v1';

export function themeToPropOverrides(theme: BrandTheme): Record<string, string> {
  return {
    accent_color: theme.accent,
    line_color: theme.lineColor,
    surface_color: theme.surface,
    pill_bg_color: theme.pillBg,
    pill_text_color: theme.pillText,
    text_color: theme.text,
  };
}

export function getThemeSwatches(theme: BrandTheme): Array<{ label: string; hex: string }> {
  const raw = [
    { label: 'Accent', hex: theme.accent },
    { label: 'Accent Dark', hex: theme.accentDark },
    { label: 'Line', hex: theme.lineColor },
    { label: 'Surface', hex: theme.surface },
    { label: 'Backdrop', hex: theme.background },
    { label: 'Pill Fill', hex: theme.pillBg },
    { label: 'Pill Text', hex: theme.pillText },
    { label: 'Text', hex: theme.text },
  ];
  const seen = new Set<string>();
  return raw.filter((item) => {
    const key = item.hex.toUpperCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return /^#[0-9A-F]{6}$/.test(key);
  });
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [143, 168, 20];
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function readableTextOn(bgHex: string): string {
  return contrastRatio('#1B1E22', bgHex) >= contrastRatio('#FFFFFF', bgHex)
    ? '#1B1E22'
    : '#FFFFFF';
}

function hslToHex(h: number, s: number, l: number): string {
  const sat = s / 100;
  const lig = l / 100;
  const a = sat * Math.min(lig, 1 - lig);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = lig - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

export function generateRandomBrandCombo(): BrandTheme {
  const hue = Math.floor(Math.random() * 360);
  const harmonyOffset = [0, 28, 36, 150, 180][Math.floor(Math.random() * 5)];
  const lineHue = (hue + harmonyOffset) % 360;
  const isLightMode = Math.random() < 0.2;

  const accent = hslToHex(hue, 72 + Math.floor(Math.random() * 18), isLightMode ? 44 : 56);
  const accentDark = hslToHex(hue, 75, 34);
  const lineColor = hslToHex(lineHue, 78, isLightMode ? 46 : 64);
  const surface = isLightMode ? hslToHex(hue, 12, 95) : hslToHex(hue, 14, 17);
  const background = isLightMode ? hslToHex(hue, 10, 88) : hslToHex(hue, 16, 10);
  const pillBg = accent;
  const pillText = readableTextOn(pillBg);
  const text = readableTextOn(surface);

  return {
    id: `combo_${Date.now()}`,
    name: `Mix #${hue}`,
    accent,
    accentDark,
    lineColor,
    surface,
    background,
    pillBg,
    pillText,
    text,
  };
}

export function flipThemePolarity(theme: BrandTheme): BrandTheme {
  const isCurrentlyDark = relativeLuminance(theme.surface) < 0.35;
  const nextSurface = isCurrentlyDark ? '#F4F5F2' : '#2D3035';
  const nextBackground = isCurrentlyDark ? '#E3E5DF' : '#1B1E22';
  return {
    ...theme,
    surface: nextSurface,
    background: nextBackground,
    text: readableTextOn(nextSurface),
    pillText: readableTextOn(theme.pillBg),
  };
}

export function themeToCssVars(theme: BrandTheme): string {
  return [
    `:root {`,
    `  --brand-accent: ${theme.accent};`,
    `  --brand-accent-dark: ${theme.accentDark};`,
    `  --brand-line: ${theme.lineColor};`,
    `  --brand-surface: ${theme.surface};`,
    `  --brand-bg: ${theme.background};`,
    `  --brand-pill-bg: ${theme.pillBg};`,
    `  --brand-pill-text: ${theme.pillText};`,
    `  --brand-text: ${theme.text};`,
    `}`,
  ].join('\n');
}
