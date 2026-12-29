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

export const NameIntroFixedV1Schema = TopicSpanBaseSchema.extend({
  name: z.string().default('NATALIE BRATTON').describe('Speaker Name'),
  role_brokerage: z.string().default('REALTOR, OKC · RE/MAX FIRST').describe('Role & Brokerage'),
  polarity: z.enum(['light_off_white', 'dark_slate_glass']).default('light_off_white').describe('Surface Polarity'),
  logo_url: z.string().default('').describe('Logo URL (optional custom image)'),
});

export type NameIntroFixedV1Props = z.infer<typeof NameIntroFixedV1Schema>;

export const NameIntroFixedV1: React.FC<NameIntroFixedV1Props> = (props) => {
  const [logoError, setLogoError] = useState(false);
  useEffect(() => {
    setLogoError(false);
  }, [props.logo_url]);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { totalFrames, exitStartFrame, exitFrames, isLongSpan } = computeFrameTiming(
    props.duration_sec,
    props.exit_buffer_sec,
    fps
  );

  const accent = props.accent_color || BRAND_PALETTE.lime;
  const lineColor = props.line_color || accent;
  const isDark = props.polarity === 'dark_slate_glass';
  const fontStack = resolveFontStack(props.font_family);
  const nameSize = props.headline_font_size ?? 28;
  const roleSize = props.sub_font_size ?? 15;
  const letterSpacing = props.letter_spacing ?? 0.5;
  const borderWidth = props.border_width ?? 2;
  const borderRadius = props.border_radius ?? 42;
  const lineLength = props.line_length ?? 0;
  const lineThickness = props.line_thickness ?? 3;
  const posX = props.pos_x ?? 0;
  const posY = props.pos_y ?? 0;
  const userScale = props.scale ?? 1;
  const boxWidthPct = props.box_width_pct ?? 100;
  const boxHeightPct = props.box_height_pct ?? 100;
  const boxPadding = props.box_padding ?? 32;

  const easeFn = resolveEasing(props.easing_curve, {
    x1: props.bezier_x1,
    y1: props.bezier_y1,
    x2: props.bezier_x2,
    y2: props.bezier_y2,
  });
  const useIn = props.enable_transition_in ?? true;
  const useOut = props.enable_transition_out ?? true;

  const badgeIn = useIn
    ? interpolate(frame, [0, Math.round(0.35 * fps)], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: easeFn,
      })
    : 1;

  const pillIn = useIn
    ? interpolate(frame, [Math.round(0.25 * fps), Math.round(0.7 * fps)], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: easeFn,
      })
    : 1;

  const pillOut = useOut
    ? interpolate(frame, [exitStartFrame, exitStartFrame + Math.round(exitFrames * 0.65)], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: easeFn,
      })
    : 0;
  const badgeOut = useOut
    ? interpolate(
        frame,
        [exitStartFrame + Math.round(exitFrames * 0.4), totalFrames],
        [0, 1],
        {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: easeFn,
        }
      )
    : 0;

  const clipRight = (1 - pillIn) * 100 + pillOut * 100;
  const badgeOpacity = badgeIn * (1 - badgeOut);
  const idleScale =
    isLongSpan && frame > Math.round(0.8 * fps) && frame < exitStartFrame
      ? 1 + Math.sin(((frame - Math.round(0.8 * fps)) / fps) * 2.0) * 0.025
      : 1;
  const badgeScale = (0.72 + badgeIn * 0.28) * (1 - badgeOut * 0.18) * idleScale;

  const pillWidth = Math.round(530 * (boxWidthPct / 100));
  const pillHeight = Math.round(86 * (boxHeightPct / 100));
  const surfaceBg = props.surface_color
    ? props.surface_color
    : isDark
    ? 'rgba(45, 48, 53, 0.92)'
    : BRAND_PALETTE.offWhite;

  return (
    <AbsoluteFill style={{ backgroundColor: 'transparent', fontFamily: fontStack }}>
      <div
        style={{
          position: 'absolute',
          left: 64 + posX,
          bottom: 72 - posY,
          height: 106,
          width: pillWidth + 60,
          display: 'flex',
          alignItems: 'center',
          transform: `scale(${userScale})`,
          transformOrigin: 'left bottom',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 56,
            height: pillHeight,
            width: pillWidth,
            overflow: 'hidden',
            borderRadius,
            clipPath: `inset(0 ${Math.min(100, clipRight)}% 0 0 round ${borderRadius}px)`,
          }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              backgroundColor: surfaceBg,
              border: `${borderWidth}px solid ${accent}`,
              borderRadius,
              padding: `0 ${boxPadding}px 0 76px`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 3,
              boxShadow: '0 10px 28px rgba(27, 30, 34, 0.28)',
            }}
          >
            <div
              style={{
                color: props.text_color || (isDark ? BRAND_PALETTE.white : BRAND_PALETTE.deepCharcoal),
                fontSize: nameSize,
                fontWeight: 800,
                letterSpacing: `${letterSpacing}px`,
                textTransform: 'uppercase',
                lineHeight: 1.1,
                whiteSpace: 'nowrap',
                transform: `translate(${props.headline_x ?? 0}px, ${props.headline_y ?? 0}px)`,
              }}
            >
              {props.name}
            </div>
            {lineLength > 0 && lineThickness > 0 && (
              <div
                style={{
                  width: Math.min(lineLength, pillWidth - 110),
                  height: lineThickness,
                  backgroundColor: lineColor,
                  borderRadius: 2,
                  margin: '2px 0',
                }}
              />
            )}
            <div
              style={{
                color: isDark ? BRAND_PALETTE.offWhite : BRAND_PALETTE.darkSlate,
                fontSize: roleSize,
                fontWeight: 500,
                letterSpacing: '0.09em',
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
                transform: `translate(${props.pill_x ?? 0}px, ${props.pill_y ?? 0}px)`,
              }}
            >
              {props.role_brokerage}
            </div>
          </div>
        </div>

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            width: 106,
            height: 106,
            borderRadius: 999,
            backgroundColor: BRAND_PALETTE.white,
            border: `${Math.max(3, borderWidth * 2.5)}px solid ${accent}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 10px 26px rgba(27, 30, 34, 0.34)',
            opacity: badgeOpacity,
            transform: `scale(${badgeScale})`,
          }}
        >
          {props.logo_url && !logoError ? (
            <Img
              src={props.logo_url}
              style={{ width: 64, height: 64, objectFit: 'contain' }}
              onError={() => setLogoError(true)}
            />
          ) : (
            <svg width={64} height={64} viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <rect x="8" y="34" width="10" height="20" rx="1.5" fill={BRAND_PALETTE.darkSlate} />
              <rect x="21" y="20" width="12" height="34" rx="1.5" fill={BRAND_PALETTE.deepCharcoal} />
              <rect x="26" y="11" width="2" height="9" fill={accent} />
              <rect x="36" y="27" width="10" height="27" rx="1.5" fill={BRAND_PALETTE.darkSlate} />
              <rect x="49" y="38" width="7" height="16" rx="1.5" fill={accent} />
              <line x1="6" y1="54" x2="58" y2="54" stroke={accent} strokeWidth="3" strokeLinecap="round" />
            </svg>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};
