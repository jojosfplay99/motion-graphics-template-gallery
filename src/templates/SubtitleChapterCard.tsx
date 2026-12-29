import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import {
  BRAND_PALETTE,
  TopicSpanBaseSchema,
  computeFrameTiming,
  resolveEasing,
  resolveFontStack,
} from '../types/cueSchema';

export const SubtitleChapterCardSchema = TopicSpanBaseSchema.extend({
  polarity: z
    .enum(['dark_slate', 'off_white_clean', 'deep_charcoal', 'lime_hero'])
    .default('dark_slate')
    .describe('Polarity Theme'),
  pill_text: z.string().default('REASON').describe('Pill Label (no #n)'),
  index_number: z.string().default('01').describe('Chapter Number'),
  headline: z.string().default('THE WEATHER WHIPLASH BREAKS YOU IN FAST').describe('Chapter Headline'),
  icon: z.enum(['weather', 'insurance', 'commute', 'scenery', 'suburb']).default('weather').describe('Icon'),
  custom_icon_url: z.string().default('').describe('Custom Icon Upload'),
  outer_border_radius: z.number().min(0).max(80).default(0).describe('Corner Radius (Outer Frame)'),
  pill_border_radius: z.number().min(0).max(50).default(30).describe('Corner Radius (Pill)'),
});

export type SubtitleChapterCardProps = z.infer<typeof SubtitleChapterCardSchema>;

const POLARITIES = {
  dark_slate: {
    bg: BRAND_PALETTE.darkSlate,
    card: BRAND_PALETTE.deepCharcoal,
    iconBg: BRAND_PALETTE.deepCharcoal,
  },
  off_white_clean: {
    bg: BRAND_PALETTE.offWhite,
    card: BRAND_PALETTE.white,
    iconBg: BRAND_PALETTE.white,
  },
  deep_charcoal: {
    bg: BRAND_PALETTE.deepCharcoal,
    card: BRAND_PALETTE.darkSlate,
    iconBg: BRAND_PALETTE.darkSlate,
  },
  lime_hero: {
    bg: BRAND_PALETTE.lime,
    card: 'transparent',
    iconBg: BRAND_PALETTE.deepCharcoal,
  },
} as const;

const ICON_PATHS: Record<SubtitleChapterCardProps['icon'], string> = {
  weather: 'M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z',
  insurance: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  commute:
    'M5 11l1.5-4.5h11L19 11m-1.5 5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3m-11 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3M5 11h14v5H5v-5z',
  scenery: 'M3 18h18M4 14l4-4 4 4 5-6 3 4',
  suburb: 'M12 21s-6-5.686-6-10a6 6 0 1 1 12 0c0 4.314-6 10-6 10zm0-7a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
};

export const SubtitleChapterCard: React.FC<SubtitleChapterCardProps> = (props) => {
  const [customIconError, setCustomIconError] = useState(false);
  useEffect(() => {
    setCustomIconError(false);
  }, [props.custom_icon_url]);

  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { totalFrames, exitStartFrame, isLongSpan } = computeFrameTiming(
    props.duration_sec,
    props.exit_buffer_sec,
    fps
  );

  const p = POLARITIES[props.polarity] ?? POLARITIES.dark_slate;
  const accent = props.accent_color || BRAND_PALETTE.lime;
  const lineColor = props.line_color || accent;
  const isLimeHero = props.polarity === 'lime_hero';
  const strokeAccent = isLimeHero ? BRAND_PALETTE.white : accent;
  const fontStack = resolveFontStack(props.font_family);
  const headlineSize = props.headline_font_size ?? 50;
  const subSize = props.sub_font_size ?? 15;
  const letterSpacing = props.letter_spacing ?? 0;
  const lineLength = props.line_length ?? 136;
  const lineThickness = props.line_thickness ?? 4;
  const borderWidth = props.border_width ?? 2;
  const borderRadius = props.border_radius ?? 18;
  const outerBorderRadius = props.outer_border_radius ?? 0;
  const pillBorderRadius = props.pill_border_radius ?? 30;
  const posX = props.pos_x ?? 0;
  const posY = props.pos_y ?? 0;
  const userScale = props.scale ?? 1;
  const boxWidthPct = props.box_width_pct ?? 100;
  const boxHeightPct = props.box_height_pct ?? 100;
  const boxPadding = props.box_padding ?? 50;

  const cleanPill = props.pill_text.replace(/^(REASON)\s*#?\d+\s*$/i, '$1').trim();

  const easeFn = resolveEasing(props.easing_curve, {
    x1: props.bezier_x1,
    y1: props.bezier_y1,
    x2: props.bezier_x2,
    y2: props.bezier_y2,
  });
  const useIn = props.enable_transition_in ?? true;
  const useOut = props.enable_transition_out ?? true;

  const inProgress = useIn
    ? interpolate(frame, [0, Math.round(0.38 * fps)], [0.2, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: easeFn,
      })
    : 1;
  const ySlide = useIn
    ? interpolate(frame, [0, Math.round(0.42 * fps)], [14, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: easeFn,
      })
    : 0;

  const exitProgress = useOut
    ? interpolate(frame, [exitStartFrame, totalFrames], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: easeFn,
      })
    : 0;

  const holdStart = Math.round(0.75 * fps);
  const idleProgress = isLongSpan
    ? interpolate(frame, [holdStart, exitStartFrame], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const iconPulse =
    isLongSpan && frame > holdStart && frame < exitStartFrame
      ? 1 + Math.sin(((frame - holdStart) / fps) * 2.0) * 0.03
      : 1;

  return (
    <AbsoluteFill style={{ backgroundColor: 'transparent', fontFamily: fontStack }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: p.bg,
          borderRadius: outerBorderRadius,
          overflow: 'hidden',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '48px 64px 72px',
          opacity: inProgress,
          clipPath:
            outerBorderRadius > 0
              ? `inset(0 ${exitProgress * 100}% 0 0 round ${outerBorderRadius}px)`
              : `inset(0 ${exitProgress * 100}% 0 0)`,
        }}
      >
        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            width: `${Math.min(100, boxWidthPct)}%`,
            maxWidth: Math.round(1040 * (boxWidthPct / 100)),
            minHeight: Math.round(320 * (boxHeightPct / 100)),
            borderRadius,
            padding: `${boxPadding}px ${Math.round(boxPadding * 1.25)}px`,
            backgroundColor: isLimeHero ? 'transparent' : props.surface_color || p.card,
            border: isLimeHero || borderWidth === 0 ? 'none' : `${borderWidth}px solid ${strokeAccent}`,
            boxShadow: isLimeHero ? 'none' : '0 20px 50px rgba(0,0,0,0.22)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 20,
            transform: `translate(${posX}px, ${posY + ySlide}px) scale(${(1 + (1 - inProgress) * 0.05) * userScale})`,
          }}
        >
          <div
            style={{
              width: 80,
              height: 80,
              borderRadius: 20,
              backgroundColor: p.iconBg,
              border: `${Math.max(1, borderWidth)}px solid ${strokeAccent}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${iconPulse})`,
            }}
          >
            {props.custom_icon_url && !customIconError ? (
              <Img
                src={props.custom_icon_url}
                style={{ width: 46, height: 46, objectFit: 'contain' }}
                onError={() => setCustomIconError(true)}
              />
            ) : (
              <svg width={38} height={38} viewBox="0 0 24 24" fill="none">
                <path
                  d={ICON_PATHS[props.icon]}
                  stroke={props.polarity === 'off_white_clean' ? BRAND_PALETTE.limeDark : strokeAccent}
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              transform: `translate(${props.pill_x ?? 0}px, ${props.pill_y ?? 0}px)`,
            }}
          >
            <div
              style={{
                backgroundColor: props.pill_bg_color || (isLimeHero ? BRAND_PALETTE.offWhite : accent),
                color: props.pill_text_color || BRAND_PALETTE.deepCharcoal,
                fontSize: subSize,
                fontWeight: 800,
                letterSpacing: '0.14em',
                padding: '7px 22px',
                borderRadius: pillBorderRadius,
                textTransform: 'uppercase',
              }}
            >
              {cleanPill}
            </div>
            <div
              style={{
                fontSize: Math.round(subSize * 1.9),
                fontWeight: 800,
                letterSpacing: '0.04em',
                color: isLimeHero ? BRAND_PALETTE.deepCharcoal : accent,
              }}
            >
              {props.index_number}
            </div>
          </div>

          <div
            style={{
              fontSize: headlineSize,
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: `${letterSpacing}px`,
              textTransform: 'uppercase',
              maxWidth: 920,
              color: props.text_color || BRAND_PALETTE.white,
              transform: `translate(${props.headline_x ?? 0}px, ${props.headline_y ?? 0}px)`,
            }}
          >
            {props.headline}
          </div>

          {lineLength > 0 && lineThickness > 0 && (
            <div
              style={{
                width: lineLength,
                height: lineThickness,
                borderRadius: Math.ceil(lineThickness / 2),
                backgroundColor: lineColor,
              }}
            />
          )}

          {isLongSpan && (
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: Math.max(3, lineThickness),
                backgroundColor: 'rgba(255,255,255,0.16)',
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  backgroundColor: lineColor,
                  transformOrigin: 'left center',
                  transform: `scaleX(${idleProgress})`,
                }}
              />
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};
