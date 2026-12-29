import { Easing } from 'remotion';
import { z } from 'zod';

export const BRAND_PALETTE = {
  lime: '#8FA814',
  limeDark: '#5A6B0E',
  darkSlate: '#2D3035',
  deepCharcoal: '#1B1E22',
  offWhite: '#F4F5F2',
  white: '#FFFFFF',
} as const;

export const BRAND_SWATCHES = [
  { label: 'Lime', hex: '#8FA814' },
  { label: 'Lime Dark', hex: '#5A6B0E' },
  { label: 'Dark Slate', hex: '#2D3035' },
  { label: 'Charcoal', hex: '#1B1E22' },
  { label: 'Off-White', hex: '#F4F5F2' },
  { label: 'White', hex: '#FFFFFF' },
] as const;

export const ExitReasonSchema = z.enum(['topic_complete', 'topic_switch', 'hard_cut']);
export type ExitReason = z.infer<typeof ExitReasonSchema>;

export const FONT_FAMILIES = [
  'Inter',
  'Montserrat',
  'Lexend',
  'Poppins',
  'Plus Jakarta Sans',
  'DM Sans',
  'Space Grotesk',
  'Outfit',
  'Manrope',
  'Work Sans',
  'Rubik',
  'Raleway',
  'Lato',
  'Open Sans',
  'Roboto',
  'Nunito',
  'Urbanist',
  'Sora',
  'Figtree',
  'Barlow',
  'Mulish',
  'Karla',
  'Quicksand',
  'Jost',
  'Syne',
  'Archivo',
  'Epilogue',
  'Albert Sans',
  'Bricolage Grotesque',
  'Onest',
  'Bebas Neue',
  'Oswald',
  'Anton',
  'Teko',
  'Fjalla One',
  'Barlow Condensed',
  'Roboto Condensed',
  'League Spartan',
  'Righteous',
  'Kanit',
  'Playfair Display',
  'Merriweather',
  'Lora',
  'Libre Baskerville',
  'Cormorant Garamond',
  'DM Serif Display',
  'Fraunces',
  'Cinzel',
  'JetBrains Mono',
  'Fira Code',
] as const;

export const FontFamilySchema = z.enum(FONT_FAMILIES);

export const EasingCurveSchema = z.enum([
  'ease_out_cubic',
  'ease_in_out_cubic',
  'ease_out_quart',
  'ease_out_expo',
  'ease_out_back',
  'linear',
  'custom_bezier',
]);
export type EasingCurve = z.infer<typeof EasingCurveSchema>;

/**
 * Shared 2.0-topic-span cue timing + Premiere Pro Essential Graphics style & motion controls.
 */
export const TopicSpanBaseSchema = z.object({
  // Content & Timing (2.0-topic-span)
  topic_label: z.string().min(1).describe('Topic Label'),
  start_time: z.number().min(0).max(3600).default(0).describe('Start Time (s)'),
  duration_sec: z.number().min(1.5).max(30).default(5.0).describe('Duration (s)'),
  exit_buffer_sec: z.number().min(0.3).max(0.5).default(0.4).describe('Exit Buffer (0.3-0.5s)'),
  exit_reason: ExitReasonSchema.default('topic_complete').describe('Exit Reason'),

  // Motion & Easing (Transition In/Out toggles + Curve Editor)
  enable_transition_in: z.boolean().default(true).describe('Enable Transition In'),
  enable_transition_out: z.boolean().default(true).describe('Enable Transition Out'),
  easing_curve: EasingCurveSchema.default('ease_out_cubic').describe('Motion Curve'),
  bezier_x1: z.number().min(0).max(1).default(0.22).describe('Bezier X1'),
  bezier_y1: z.number().min(-0.5).max(1.5).default(1.0).describe('Bezier Y1'),
  bezier_x2: z.number().min(0).max(1).default(0.36).describe('Bezier X2'),
  bezier_y2: z.number().min(-0.5).max(1.5).default(1.0).describe('Bezier Y2'),

  // Typography (Essential Graphics -> Text)
  font_family: FontFamilySchema.default('Inter').describe('Font Family'),
  headline_font_size: z.number().min(16).max(96).default(48).describe('Headline Size (px)'),
  sub_font_size: z.number().min(10).max(40).default(16).describe('Sub / Pill Size (px)'),
  letter_spacing: z.number().min(-2).max(12).default(0.5).describe('Letter Spacing (px)'),
  text_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default(BRAND_PALETTE.white).describe('Text Color'),

  // Line, Rule & Border (Essential Graphics -> Shape / Stroke)
  line_length: z.number().min(0).max(600).default(160).describe('Accent Line Length (px)'),
  line_thickness: z.number().min(0).max(16).default(4).describe('Accent Line Width (px)'),
  line_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default(BRAND_PALETTE.lime).describe('Accent Line Color'),
  border_width: z.number().min(0).max(10).default(2).describe('Border Thickness (px)'),
  border_radius: z.number().min(0).max(48).default(14).describe('Corner Radius (px)'),

  // Colors & Surface (Essential Graphics -> Appearance)
  accent_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default(BRAND_PALETTE.lime).describe('Primary Accent'),
  surface_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default(BRAND_PALETTE.darkSlate).describe('Surface / Card Fill'),
  pill_bg_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default(BRAND_PALETTE.lime).describe('Pill Fill Color'),
  pill_text_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default(BRAND_PALETTE.deepCharcoal).describe('Pill Text Color'),

  // Transform & Layout (Essential Graphics -> Align & Transform)
  pos_x: z.number().min(-400).max(400).default(0).describe('Position X (px)'),
  pos_y: z.number().min(-300).max(300).default(0).describe('Position Y (px)'),
  headline_x: z.number().min(-300).max(300).default(0).describe('Headline Offset X (px)'),
  headline_y: z.number().min(-200).max(200).default(0).describe('Headline Offset Y (px)'),
  pill_x: z.number().min(-300).max(300).default(0).describe('Sub / Pill Offset X (px)'),
  pill_y: z.number().min(-200).max(200).default(0).describe('Sub / Pill Offset Y (px)'),
  scale: z.number().min(0.5).max(1.5).default(1.0).describe('Scale (x)'),
  box_width_pct: z.number().min(30).max(250).default(100).describe('Container Width (%)'),
  box_height_pct: z.number().min(50).max(220).default(100).describe('Container Height (%)'),
  box_padding: z.number().min(0).max(80).default(24).describe('Container Padding (px)'),
});

export type TopicSpanBase = z.infer<typeof TopicSpanBaseSchema>;

const SERIF_FONTS = new Set([
  'Playfair Display',
  'Merriweather',
  'Lora',
  'Libre Baskerville',
  'Cormorant Garamond',
  'DM Serif Display',
  'Fraunces',
  'Cinzel',
]);

const MONO_FONTS = new Set(['JetBrains Mono', 'Fira Code']);

const SINGLE_WEIGHT_DISPLAY = new Set([
  'Bebas Neue',
  'Anton',
  'Fjalla One',
  'Righteous',
  'DM Serif Display',
]);

const loadedFonts = new Set<string>(['Inter', 'Montserrat', 'Lexend', 'Oswald']);

/**
 * Dynamically injects a Google Fonts stylesheet on demand so all 50 fonts work
 * without bloating initial page load or RAM on an 8 GB laptop.
 */
export function ensureGoogleFontLoaded(family?: string): void {
  if (!family || typeof document === 'undefined' || loadedFonts.has(family)) return;
  loadedFonts.add(family);
  const encoded = encodeURIComponent(family).replace(/%20/g, '+');
  const weights = SINGLE_WEIGHT_DISPLAY.has(family) ? '' : ':wght@400;500;600;700;800';
  const href = `https://fonts.googleapis.com/css2?family=${encoded}${weights}&display=swap`;
  const id = `gf-${encoded.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
  if (document.getElementById(id)) return;
  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  link.href = href;
  document.head.appendChild(link);
}

export function resolveFontStack(family?: string): string {
  const f = family || 'Inter';
  ensureGoogleFontLoaded(f);
  if (SERIF_FONTS.has(f)) return `'${f}', Georgia, serif`;
  if (MONO_FONTS.has(f)) return `'${f}', Consolas, monospace`;
  return `'${f}', 'Inter', system-ui, -apple-system, sans-serif`;
}

export function resolveEasing(
  curve?: EasingCurve | string,
  bezier?: { x1?: number; y1?: number; x2?: number; y2?: number }
): (t: number) => number {
  switch (curve) {
    case 'linear':
      return Easing.linear;
    case 'ease_in_out_cubic':
      return Easing.inOut(Easing.cubic);
    case 'ease_out_quart':
      return Easing.out(Easing.poly(4));
    case 'ease_out_expo':
      return Easing.out(Easing.exp);
    case 'ease_out_back':
      return Easing.out(Easing.back(1.4));
    case 'custom_bezier': {
      const x1 = Math.min(1, Math.max(0, Number(bezier?.x1 ?? 0.22)));
      const y1 = Math.min(1.5, Math.max(-0.5, Number(bezier?.y1 ?? 1.0)));
      const x2 = Math.min(1, Math.max(0, Number(bezier?.x2 ?? 0.36)));
      const y2 = Math.min(1.5, Math.max(-0.5, Number(bezier?.y2 ?? 1.0)));
      return Easing.bezier(x1, y1, x2, y2);
    }
    case 'ease_out_cubic':
    default:
      return Easing.bezier(0.22, 1, 0.36, 1);
  }
}

export function computeFrameTiming(durationSec: number, exitBufferSec: number, fps: number) {
  const safeDur = Math.max(1.5, durationSec);
  const clampedExit = Math.min(0.5, Math.max(0.3, exitBufferSec));
  const totalFrames = Math.max(1, Math.round(safeDur * fps));
  const exitFrames = Math.max(1, Math.round(clampedExit * fps));
  const exitStartFrame = Math.max(1, totalFrames - exitFrames);
  const isLongSpan = safeDur > 8.0;
  return { totalFrames, exitFrames, exitStartFrame, clampedExit, isLongSpan };
}
