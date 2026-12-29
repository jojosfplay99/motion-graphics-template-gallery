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

export const CtaLowerThirdSchema = TopicSpanBaseSchema.extend({
  pill_text: z.string().default('LINK IN DESCRIPTION').describe('Top-Right Pill'),
  headline: z.string().default('FREE OKC RELOCATION GUIDE').describe('CTA Headline'),
  show_cover: z.boolean().default(true).describe('Show Guide Cover'),
  cover_url: z.string().default('').describe('Cover Image URL (optional custom image)'),
});

export type CtaLowerThirdProps = z.infer<typeof CtaLowerThirdSchema>;

export const CtaLowerThird: React.FC<CtaLowerThirdProps> = (props) => {
  const [coverError, setCoverError] = useState(false);
  useEffect(() => {
    setCoverError(false);
  }, [props.cover_url]);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { totalFrames, exitStartFrame, isLongSpan } = computeFrameTiming(
    props.duration_sec,
    props.exit_buffer_sec,
    fps
  );

  const accent = props.accent_color || BRAND_PALETTE.lime;
  const lineColor = props.line_color || accent;
  const fontStack = resolveFontStack(props.font_family);
  const headlineSize = props.headline_font_size ?? (props.show_cover ? 38 : 44);
  const subSize = props.sub_font_size ?? 20;
  const letterSpacing = props.letter_spacing ?? 0.5;
  const borderWidth = props.border_width ?? 1.5;
  const borderRadius = props.border_radius ?? 12;
  const lineLength = props.line_length ?? 0;
  const lineThickness = props.line_thickness ?? 3;
  const posX = props.pos_x ?? 0;
  const posY = props.pos_y ?? 0;
  const userScale = props.scale ?? 1;
  const boxWidthPct = props.box_width_pct ?? 100;
  const boxHeightPct = props.box_height_pct ?? 100;
  const boxPadding = props.box_padding ?? 40;

  const easeFn = resolveEasing(props.easing_curve, {
    x1: props.bezier_x1,
    y1: props.bezier_y1,
    x2: props.bezier_x2,
    y2: props.bezier_y2,
  });
  const useIn = props.enable_transition_in ?? true;
  const useOut = props.enable_transition_out ?? true;

  const inProg = useIn
    ? interpolate(frame, [0, Math.round(0.35 * fps)], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: easeFn,
      })
    : 1;
  const textProg = useIn
    ? interpolate(frame, [Math.round(0.22 * fps), Math.round(0.5 * fps)], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: easeFn,
      })
    : 1;
  const exitProg = useOut
    ? interpolate(frame, [exitStartFrame, totalFrames], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: easeFn,
      })
    : 0;

  const holdStart = Math.round(0.65 * fps);
  const idleProgress = isLongSpan
    ? interpolate(frame, [holdStart, exitStartFrame], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  const containerOpacity = inProg * (1 - exitProg);
  const containerY = (1 - inProg) * 36 + exitProg * 32;
  const outerWidth = Math.round(1152 * (boxWidthPct / 100));
  const barHeight = Math.round(104 * (boxHeightPct / 100));

  return (
    <AbsoluteFill style={{ backgroundColor: 'transparent', fontFamily: fontStack }}>
      <div
        style={{
          position: 'absolute',
          left: 64 + posX,
          bottom: 72 - posY,
          width: outerWidth,
          height: 180,
          transform: `scale(${userScale})`,
          transformOrigin: 'left bottom',
        }}
      >
        {props.show_cover && (
          <div
            style={{
              position: 'absolute',
              left: 162,
              bottom: -6,
              width: 136,
              height: 174,
              zIndex: 10,
              border: `${Math.max(1.5, borderWidth)}px solid ${accent}`,
              borderRadius: Math.min(12, borderRadius),
              backgroundColor: BRAND_PALETTE.deepCharcoal,
              overflow: 'hidden',
              boxShadow: '0 16px 38px rgba(0,0,0,0.58)',
              opacity: textProg * (1 - exitProg),
              transform: `translateY(${(1 - textProg) * 28 + exitProg * 32}px)`,
            }}
          >
            {props.cover_url && !coverError ? (
              <Img
                src={props.cover_url}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={() => setCoverError(true)}
              />
            ) : (
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  background: `linear-gradient(155deg, ${BRAND_PALETTE.darkSlate} 0%, ${BRAND_PALETTE.deepCharcoal} 100%)`,
                  padding: '14px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  color: BRAND_PALETTE.offWhite,
                }}
              >
                <div
                  style={{
                    fontSize: 9,
                    fontWeight: 800,
                    letterSpacing: '0.12em',
                    color: accent,
                    textTransform: 'uppercase',
                  }}
                >
                  2026 Edition
                </div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 900, lineHeight: 1.05, letterSpacing: '-0.02em' }}>
                    OKC
                  </div>
                  <div style={{ fontSize: 10, fontWeight: 700, lineHeight: 1.15, marginTop: 3, color: '#D1D5DB' }}>
                    RELOCATION GUIDE
                  </div>
                </div>
                <div style={{ height: 3, width: '100%', borderRadius: 2, backgroundColor: accent }} />
              </div>
            )}
          </div>
        )}

        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 136,
            display: 'flex',
            alignItems: 'center',
            zIndex: 2,
            opacity: containerOpacity,
            transform: `translateY(${containerY}px)`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 68,
              right: 0,
              bottom: 8,
              height: barHeight,
              backgroundColor: props.surface_color || 'rgba(38, 41, 46, 0.90)',
              border: `${borderWidth}px solid rgba(255,255,255,0.22)`,
              borderRadius,
              boxShadow: '0 14px 38px rgba(0,0,0,0.48)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: props.show_cover ? 'flex-start' : 'center',
              justifyContent: 'center',
              gap: 4,
              padding: props.show_cover ? `0 ${boxPadding}px 0 256px` : `0 ${boxPadding}px 0 108px`,
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: 8,
                right: 8,
                width: 16,
                height: 16,
                borderTop: `2px solid ${accent}`,
                borderRight: `2px solid ${accent}`,
                borderTopRightRadius: 4,
                opacity: 0.85,
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: 8,
                right: 8,
                width: 16,
                height: 16,
                borderBottom: `2px solid ${accent}`,
                borderRight: `2px solid ${accent}`,
                borderBottomRightRadius: 4,
                opacity: 0.85,
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: -22,
                right: 60,
                backgroundColor: props.pill_bg_color || accent,
                color: props.pill_text_color || BRAND_PALETTE.deepCharcoal,
                fontSize: subSize,
                fontWeight: 800,
                letterSpacing: '0.04em',
                padding: '8px 32px',
                borderRadius: 999,
                textTransform: 'uppercase',
                boxShadow: '0 6px 16px rgba(0,0,0,0.32)',
                whiteSpace: 'nowrap',
                opacity: textProg,
                transform: `translate(${props.pill_x ?? 0}px, ${props.pill_y ?? 0}px)`,
              }}
            >
              {props.pill_text}
            </div>
            <div
              style={{
                color: props.text_color || BRAND_PALETTE.white,
                fontSize: headlineSize,
                fontWeight: 800,
                letterSpacing: `${letterSpacing}px`,
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
                opacity: textProg,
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
                  borderRadius: 2,
                  opacity: textProg,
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
                  borderRadius: `0 0 ${borderRadius}px ${borderRadius}px`,
                  overflow: 'hidden',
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

          <div
            style={{
              position: 'relative',
              zIndex: 3,
              width: 136,
              height: 136,
              borderRadius: 999,
              backgroundColor: BRAND_PALETTE.white,
              border: `${Math.max(5, borderWidth * 4)}px solid ${accent}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 10px 28px rgba(0,0,0,0.42)',
              flexShrink: 0,
            }}
          >
            <svg width={76} height={76} viewBox="0 0 64 64" fill="none">
              <path d="M32 10L8 30H15V52H26V39H38V52H49V30H56L47 22.5V13H40V16.6L32 10Z" fill="#5A5E63" />
            </svg>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
