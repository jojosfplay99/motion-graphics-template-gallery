import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import {
  BRAND_PALETTE,
  TopicSpanBaseSchema,
  computeFrameTiming,
  resolveEasing,
  resolveFontStack,
} from '../types/cueSchema';

export const TitleMgfxV3Schema = TopicSpanBaseSchema.extend({
  theme: z.enum(['obsidian_lime', 'inverse_clean', 'olive_hero']).default('obsidian_lime').describe('Color Theme'),
  pill_text: z.string().default('MOVING TO OKLAHOMA').describe('Pill Badge Text'),
  headline: z.string().default('FIVE REAL-LIFE SURPRISES').describe('Main Headline'),
});

export type TitleMgfxV3Props = z.infer<typeof TitleMgfxV3Schema>;

const THEMES = {
  obsidian_lime: { bg: BRAND_PALETTE.darkSlate, cardBg: '#23262A' },
  inverse_clean: { bg: BRAND_PALETTE.offWhite, cardBg: BRAND_PALETTE.white },
  olive_hero: { bg: BRAND_PALETTE.lime, cardBg: BRAND_PALETTE.deepCharcoal },
} as const;

const SILHOUETTES = [
  ['01', 'Weather Shifts', 'Wind & Summer Heat'],
  ['02', 'Home Coverage', 'Annual Renewal Rates'],
  ['03', 'Daily Driving', 'Metro Highway Miles'],
  ['04', 'Open Horizons', 'Weekend Escape Trips'],
  ['05', 'Right Suburb', 'Local Community Fit'],
];

export const TitleMgfxV3: React.FC<TitleMgfxV3Props> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { totalFrames, exitStartFrame, isLongSpan } = computeFrameTiming(
    props.duration_sec,
    props.exit_buffer_sec,
    fps
  );

  const t = THEMES[props.theme] ?? THEMES.obsidian_lime;
  const accent = props.accent_color || BRAND_PALETTE.lime;
  const lineColor = props.line_color || accent;
  const pillBg = props.pill_bg_color || accent;
  const pillText = props.pill_text_color || BRAND_PALETTE.deepCharcoal;
  const headlineColor = props.text_color || BRAND_PALETTE.white;
  const bgFill = props.surface_color || t.bg;
  const fontStack = resolveFontStack(props.font_family);
  const headlineSize = props.headline_font_size ?? 54;
  const subSize = props.sub_font_size ?? 16;
  const letterSpacing = props.letter_spacing ?? 1;
  const lineLength = props.line_length ?? 160;
  const lineThickness = props.line_thickness ?? 4;
  const borderWidth = props.border_width ?? 1.5;
  const borderRadius = props.border_radius ?? 12;
  const posX = props.pos_x ?? 0;
  const posY = props.pos_y ?? 0;
  const userScale = props.scale ?? 1;
  const boxWidthPct = props.box_width_pct ?? 100;
  const boxHeightPct = props.box_height_pct ?? 100;
  const boxPadding = props.box_padding ?? 22;

  const easeFn = resolveEasing(props.easing_curve, {
    x1: props.bezier_x1,
    y1: props.bezier_y1,
    x2: props.bezier_x2,
    y2: props.bezier_y2,
  });
  const useIn = props.enable_transition_in ?? true;
  const useOut = props.enable_transition_out ?? true;

  const inFrames = Math.round(0.4 * fps);
  const inProgress = useIn
    ? interpolate(frame, [0, inFrames], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: easeFn,
      })
    : 1;

  const exitProgress = useOut
    ? interpolate(frame, [exitStartFrame, totalFrames], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: easeFn,
      })
    : 0;

  const holdStart = Math.round(0.95 * fps);
  const idleProgress = isLongSpan
    ? interpolate(frame, [holdStart, exitStartFrame], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  const titleOpacity = useIn
    ? interpolate(frame, [Math.round(0.3 * fps), Math.round(0.7 * fps)], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 1;
  const titleY = useIn
    ? interpolate(frame, [Math.round(0.3 * fps), Math.round(0.7 * fps)], [16, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: easeFn,
      })
    : 0;
  const ruleScaleX = useIn
    ? interpolate(frame, [Math.round(0.42 * fps), Math.round(0.78 * fps)], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: easeFn,
      })
    : 1;

  return (
    <AbsoluteFill style={{ backgroundColor: 'transparent', fontFamily: fontStack }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: bgFill,
          padding: '48px 64px 72px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 38,
          opacity: inProgress,
          transform: `translate(${posX}px, ${posY}px) scale(${(1 + (1 - inProgress) * 0.08) * userScale})`,
          clipPath: `inset(0 ${exitProgress * 100}% 0 0)`,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 16,
            opacity: titleOpacity,
            transform: `translateY(${titleY}px)`,
          }}
        >
          <div
            style={{
              backgroundColor: pillBg,
              color: pillText,
              fontSize: subSize,
              fontWeight: 800,
              letterSpacing: '0.14em',
              padding: '8px 22px',
              borderRadius: 999,
              textTransform: 'uppercase',
              transform: `translate(${props.pill_x ?? 0}px, ${props.pill_y ?? 0}px)`,
            }}
          >
            {props.pill_text}
          </div>
          <div
            style={{
              color: headlineColor,
              fontSize: headlineSize,
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: `${letterSpacing}px`,
              textTransform: 'uppercase',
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
                backgroundColor: lineColor,
                borderRadius: Math.ceil(lineThickness / 2),
                transform: `scaleX(${ruleScaleX})`,
              }}
            />
          )}
        </div>

        <div style={{ display: 'flex', gap: 18, width: `${Math.min(100, boxWidthPct)}%`, maxWidth: '100%' }}>
          {SILHOUETTES.map(([num, title, sub], idx) => {
            const startF = Math.round((0.38 + idx * 0.07) * fps);
            const endF = startF + Math.round(0.32 * fps);
            const cardOp = useIn
              ? interpolate(frame, [startF, endF], [0, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                })
              : 1;
            const cardY = useIn
              ? interpolate(frame, [startF, endF], [24, 0], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                  easing: easeFn,
                })
              : 0;
            const idleFloat =
              isLongSpan && frame > holdStart && frame < exitStartFrame
                ? Math.sin(((frame - holdStart) / fps) * 1.9 + idx * 0.5) * 2.5
                : 0;

            return (
              <div
                key={num}
                style={{
                  flex: 1,
                  height: Math.round(236 * (boxHeightPct / 100)),
                  backgroundColor: t.cardBg,
                  border: `${borderWidth}px solid ${accent}`,
                  borderRadius,
                  padding: `${boxPadding}px ${Math.max(12, Math.round(boxPadding * 0.9))}px`,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: '0 10px 26px rgba(0,0,0,0.28)',
                  overflow: 'hidden',
                  opacity: cardOp,
                  transform: `translateY(${cardY + idleFloat}px)`,
                }}
              >
                <div style={{ color: accent, fontSize: 38, fontWeight: 800, lineHeight: 1 }}>
                  {num}
                </div>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    gap: 10,
                    filter: 'blur(9px)',
                    opacity: 0.48,
                    paddingBottom: 6,
                  }}
                >
                  <div style={{ color: BRAND_PALETTE.white, fontSize: 17, fontWeight: 800 }}>
                    {title}
                  </div>
                  <div style={{ color: '#D1D5DB', fontSize: 13, fontWeight: 600 }}>{sub}</div>
                </div>
              </div>
            );
          })}
        </div>

        {isLongSpan && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: Math.max(3, lineThickness),
              backgroundColor: 'rgba(255,255,255,0.14)',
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
    </AbsoluteFill>
  );
};
