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

export const FeaturedGuideCtaSchema = TopicSpanBaseSchema.extend({
  pill_text: z.string().default('LINK IN DESCRIPTION').describe('Top Badge Text'),
  headline: z.string().default('COMPLETE STARTER PLAYBOOK').describe('CTA Headline'),
  pill_border_radius: z.number().min(0).max(50).default(99).describe('Badge Corner Radius (px)'),
  outer_border_radius: z.number().min(0).max(40).default(18).describe('Outer Frame Radius (px)'),
  cover_url: z.string().default('').describe('Cover Image Upload (optional)'),
  cover_badge: z.string().default('2026 EDITION').describe('Default Cover Badge'),
  cover_title: z.string().default('CREATOR PLAYBOOK').describe('Default Cover Title'),
  cover_subtitle: z.string().default('STEP-BY-STEP GUIDE').describe('Default Cover Subtitle'),
  cover_footer: z.string().default('FREE DIGITAL COPY').describe('Default Cover Footer'),
  show_frame_brackets: z.boolean().default(true).describe('Show Outer Accent Frame'),
});

export type FeaturedGuideCtaProps = z.infer<typeof FeaturedGuideCtaSchema>;

export const FeaturedGuideCta: React.FC<FeaturedGuideCtaProps> = (props) => {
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
  const surface = props.surface_color || '#22272F';
  const pillBg = props.pill_bg_color || accent;
  const pillText = props.pill_text_color || '#14171C';
  const textColor = props.text_color || '#FFFFFF';
  const fontStack = resolveFontStack(props.font_family);

  const headlineSize = props.headline_font_size ?? 44;
  const subSize = props.sub_font_size ?? 20;
  const letterSpacing = props.letter_spacing ?? 0.5;
  const borderWidth = props.border_width ?? 2;
  const barRadius = props.border_radius ?? 12;
  const outerRadius = props.outer_border_radius ?? 18;
  const pillRadius = props.pill_border_radius ?? 99;
  const lineLength = props.line_length ?? 0;
  const lineThickness = props.line_thickness ?? 3;
  const showBrackets = props.show_frame_brackets ?? true;

  const posX = props.pos_x ?? 0;
  const posY = props.pos_y ?? 0;
  const userScale = props.scale ?? 1;
  const boxWidthPct = props.box_width_pct ?? 100;
  const boxHeightPct = props.box_height_pct ?? 100;
  const boxPadding = props.box_padding ?? 34;

  const easeFn = resolveEasing(props.easing_curve, {
    x1: props.bezier_x1,
    y1: props.bezier_y1,
    x2: props.bezier_x2,
    y2: props.bezier_y2,
  });

  const useIn = props.enable_transition_in ?? true;
  const useOut = props.enable_transition_out ?? true;

  // Stage 01: Tall cover slides up with diagonal accent streak
  const coverIn = useIn
    ? interpolate(frame, [0, Math.round(0.42 * fps)], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: easeFn,
      })
    : 1;

  const streakProg = useIn
    ? interpolate(frame, [Math.round(0.06 * fps), Math.round(0.46 * fps)], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const streakOpacity = useIn
    ? interpolate(streakProg, [0, 0.25, 0.75, 1], [0, 0.85, 0.65, 0])
    : 0;

  // Stage 02: Banner & outer bracket frame expand left-to-right behind the cover
  const barExpand = useIn
    ? interpolate(frame, [Math.round(0.28 * fps), Math.round(0.76 * fps)], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: easeFn,
      })
    : 1;

  // Top badge & headline reveal slightly after the bar begins expanding
  const contentIn = useIn
    ? interpolate(frame, [Math.round(0.45 * fps), Math.round(0.84 * fps)], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: easeFn,
      })
    : 1;

  // Stage 03: Subtle ambient sheen during hold
  const holdStart = Math.round(0.95 * fps);
  const sheenX = interpolate(
    frame,
    [holdStart, Math.min(exitStartFrame, holdStart + Math.round(1.4 * fps))],
    [-35, 135],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );
  const idleProgress = isLongSpan
    ? interpolate(frame, [holdStart, exitStartFrame], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // Stage 04: Smooth retract & downward fade
  const exitProg = useOut
    ? interpolate(frame, [exitStartFrame, totalFrames], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: easeFn,
      })
    : 0;

  const globalOpacity = 1 - exitProg;
  const globalY = exitProg * 36;
  const coverY = (1 - coverIn) * 86;

  const lockupWidth = Math.round(1152 * (boxWidthPct / 100));
  const barHeight = Math.round(118 * (boxHeightPct / 100));
  const barTop = 78;
  const coverLeft = 56;
  const coverWidth = 192;
  const coverHeight = 258;
  const barClipRight = (1 - barExpand) * 100;
  const exitClipRight = exitProg * 28;
  const effectiveClipRight = Math.max(barClipRight, exitClipRight);

  return (
    <AbsoluteFill style={{ backgroundColor: 'transparent', fontFamily: fontStack }}>
      <div
        style={{
          position: 'absolute',
          left: Math.round((1280 - lockupWidth) / 2) + posX,
          bottom: 72 - posY,
          width: lockupWidth,
          height: 274,
          opacity: globalOpacity,
          transform: `translateY(${globalY}px) scale(${userScale})`,
          transformOrigin: 'center bottom',
        }}
      >
        {/* Outer double-layer accent bracket frame (wraps behind bar and extends left of cover) */}
        {showBrackets && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: barTop - 10,
              height: barHeight + 20,
              borderRadius: outerRadius,
              border: `4.5px solid ${accent}`,
              backgroundColor: 'rgba(12, 14, 18, 0.34)',
              boxShadow: '0 12px 32px rgba(0,0,0,0.45)',
              opacity: barExpand,
              clipPath: `inset(0 ${effectiveClipRight}% 0 0 round ${outerRadius}px)`,
              pointerEvents: 'none',
            }}
          />
        )}

        {/* Inner dark metallic horizontal banner */}
        <div
          style={{
            position: 'absolute',
            left: 12,
            right: 12,
            top: barTop,
            height: barHeight,
            borderRadius: barRadius,
            background: `linear-gradient(180deg, ${surface}F5 0%, #171B21F7 62%, #111419FA 100%)`,
            border: `${borderWidth}px solid rgba(255,255,255,0.22)`,
            boxShadow: '0 16px 38px rgba(0,0,0,0.52), inset 0 1px 0 rgba(255,255,255,0.16)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            paddingLeft: coverLeft + coverWidth + 28,
            paddingRight: boxPadding,
            opacity: barExpand,
            clipPath: `inset(0 ${effectiveClipRight}% 0 0 round ${barRadius}px)`,
          }}
        >
          {/* Ambient specular sheen during Stage 03 hold */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: `${sheenX}%`,
              width: '28%',
              background:
                'linear-gradient(105deg, transparent 0%, rgba(255,255,255,0.09) 50%, transparent 100%)',
              pointerEvents: 'none',
            }}
          />

          {/* Bold uppercase CTA headline */}
          <div
            style={{
              position: 'relative',
              zIndex: 1,
              color: textColor,
              fontSize: headlineSize,
              fontWeight: 800,
              letterSpacing: `${letterSpacing}px`,
              lineHeight: 1.06,
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              opacity: contentIn,
              transform: `translate(${(1 - contentIn) * -18 + (props.headline_x ?? 0)}px, ${props.headline_y ?? 0}px)`,
            }}
          >
            {props.headline}
          </div>

          {lineLength > 0 && lineThickness > 0 && (
            <div
              style={{
                position: 'relative',
                zIndex: 1,
                marginTop: 8,
                width: lineLength,
                height: lineThickness,
                borderRadius: 2,
                backgroundColor: lineColor,
                opacity: contentIn,
              }}
            />
          )}

          {/* Long-span progress bar */}
          {isLongSpan && (
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: Math.max(3, lineThickness),
                backgroundColor: 'rgba(255,255,255,0.12)',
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

        {/* Overlapping Top Accent Pill Badge */}
        <div
          style={{
            position: 'absolute',
            left: coverLeft + coverWidth - 18,
            top: barTop - 26,
            zIndex: 6,
            backgroundColor: pillBg,
            color: pillText,
            fontSize: subSize,
            fontWeight: 800,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            padding: '9px 28px 9px 38px',
            borderRadius: pillRadius,
            boxShadow: '0 8px 20px rgba(0,0,0,0.34)',
            whiteSpace: 'nowrap',
            opacity: contentIn,
            transform: `translate(${props.pill_x ?? 0}px, ${(1 - contentIn) * 14 + (props.pill_y ?? 0)}px)`,
          }}
        >
          {props.pill_text}
        </div>

        {/* Diagonal Accent Streak behind cover during Stage 01 entrance */}
        {streakOpacity > 0 && (
          <div
            style={{
              position: 'absolute',
              left: coverLeft - 26,
              bottom: 14,
              width: 110,
              height: 120,
              zIndex: 7,
              pointerEvents: 'none',
              opacity: streakOpacity,
              transform: `translateY(${(1 - streakProg) * 30}px) rotate(-26deg)`,
              background: `linear-gradient(180deg, transparent 0%, ${accent} 52%, transparent 100%)`,
              filter: 'blur(3px)',
              borderRadius: 999,
            }}
          />
        )}

        {/* Tall Left Editorial Guide / Book Cover Card */}
        <div
          style={{
            position: 'absolute',
            left: coverLeft,
            top: 8,
            width: coverWidth,
            height: coverHeight,
            zIndex: 10,
            borderRadius: 14,
            border: '2.5px solid rgba(255,255,255,0.92)',
            backgroundColor: '#161A20',
            overflow: 'hidden',
            boxShadow: '0 20px 44px rgba(0,0,0,0.62)',
            opacity: coverIn,
            transform: `translateY(${coverY}px)`,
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
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                background: 'linear-gradient(165deg, #273449 0%, #1B2433 52%, #11161F 100%)',
              }}
            >
              {/* Subtle geometric editorial cover artwork (no external image or brand) */}
              <svg
                viewBox="0 0 192 258"
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
              >
                <defs>
                  <linearGradient id="fgc-glow" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor={accent} stopOpacity="0.45" />
                    <stop offset="100%" stopColor={accent} stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <circle cx="156" cy="48" r="68" fill="url(#fgc-glow)" />
                <path
                  d="M0 176 L46 146 L90 168 L138 134 L192 162 L192 258 L0 258 Z"
                  fill="rgba(255,255,255,0.06)"
                />
                <path
                  d="M0 194 L62 168 L112 190 L192 152 L192 258 L0 258 Z"
                  fill={accent}
                  fillOpacity="0.22"
                />
                <rect x="22" y="18" width="148" height="1" fill="rgba(255,255,255,0.2)" />
                <rect x="136" y="146" width="22" height="58" rx="3" fill="rgba(255,255,255,0.10)" />
                <rect x="108" y="160" width="22" height="44" rx="3" fill="rgba(255,255,255,0.08)" />
                <rect x="80" y="172" width="22" height="32" rx="3" fill="rgba(255,255,255,0.06)" />
              </svg>

              {/* Top Cover Badge & Title */}
              <div style={{ position: 'relative', zIndex: 2, padding: '18px 16px 0' }}>
                <div
                  style={{
                    display: 'inline-block',
                    fontSize: 9,
                    fontWeight: 800,
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    color: pillText,
                    backgroundColor: accent,
                    padding: '4px 8px',
                    borderRadius: 4,
                    marginBottom: 12,
                  }}
                >
                  {props.cover_badge}
                </div>
                <div
                  style={{
                    fontSize: 21,
                    fontWeight: 900,
                    lineHeight: 1.04,
                    letterSpacing: '-0.02em',
                    color: '#FFFFFF',
                    textTransform: 'uppercase',
                  }}
                >
                  {props.cover_title}
                </div>
                <div
                  style={{
                    marginTop: 7,
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    color: 'rgba(255,255,255,0.82)',
                    textTransform: 'uppercase',
                  }}
                >
                  {props.cover_subtitle}
                </div>
              </div>

              {/* Clean Footer Strip */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  backgroundColor: '#FFFFFF',
                  padding: '10px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 6,
                }}
              >
                <span
                  style={{
                    fontSize: 9,
                    fontWeight: 800,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: '#181C22',
                  }}
                >
                  {props.cover_footer}
                </span>
                <span
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: 999,
                    backgroundColor: accent,
                    color: pillText,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 11,
                    fontWeight: 900,
                    flexShrink: 0,
                  }}
                >
                  →
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};
