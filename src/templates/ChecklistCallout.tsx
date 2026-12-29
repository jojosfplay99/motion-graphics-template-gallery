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

export const ChecklistItemSchema = z.object({
  text: z.string().default('New checklist item'),
  text_time: z.number().min(0).max(30).default(0.3),
  check_time: z.number().min(0).max(30).default(0.55),
});

export type ChecklistItem = z.infer<typeof ChecklistItemSchema>;

export const ChecklistCalloutSchema = TopicSpanBaseSchema.extend({
  pill_text: z.string().default('YEAR-ONE CHECKLIST').describe('Header Pill'),
  title: z.string().default('BUDGET BEFORE YOU BUY').describe('Card Title'),
  items: z
    .array(ChecklistItemSchema)
    .default([
      { text: 'Wind & Hail Insurance Quote', text_time: 0.3, check_time: 0.55 },
      { text: 'Peak Summer Electric Bills', text_time: 0.6, check_time: 0.85 },
      { text: 'Storm Shelter & Roof Inspection', text_time: 0.9, check_time: 1.15 },
    ])
    .describe('Checklist Items'),
  checklist_size: z.number().min(0.5).max(1.8).default(1.0).describe('Whole Checklist Size (x)'),
});

export type ChecklistCalloutProps = z.infer<typeof ChecklistCalloutSchema>;

export const ChecklistCallout: React.FC<ChecklistCalloutProps> = (props) => {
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
  const titleSize = props.headline_font_size ?? 24;
  const itemSize = props.sub_font_size ?? 17;
  const letterSpacing = props.letter_spacing ?? 0.5;
  const lineLength = props.line_length ?? 110;
  const lineThickness = props.line_thickness ?? 3;
  const borderWidth = props.border_width ?? 1.5;
  const borderRadius = props.border_radius ?? 14;
  const posX = props.pos_x ?? 0;
  const posY = props.pos_y ?? 0;
  const userScale = (props.scale ?? 1) * (props.checklist_size ?? 1);
  const boxWidthPct = props.box_width_pct ?? 100;
  const boxHeightPct = props.box_height_pct ?? 100;
  const boxPadding = props.box_padding ?? 24;

  const items: ChecklistItem[] = Array.isArray(props.items)
    ? props.items.filter((it) => String(it?.text ?? '').trim().length > 0)
    : [];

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
  const exitProg = useOut
    ? interpolate(frame, [exitStartFrame, totalFrames], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: easeFn,
      })
    : 0;

  const holdStart = Math.round(0.9 * fps);
  const idleProgress = isLongSpan
    ? interpolate(frame, [holdStart, exitStartFrame], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: 'transparent', fontFamily: fontStack }}>
      <div
        style={{
          position: 'absolute',
          left: 64 + posX,
          top: 64 + posY,
          width: Math.round(460 * (boxWidthPct / 100)),
          minHeight: Math.round(180 * (boxHeightPct / 100)),
          backgroundColor: props.surface_color || 'rgba(27, 30, 34, 0.92)',
          border: `${borderWidth}px solid ${accent}`,
          borderRadius,
          padding: `${boxPadding}px ${Math.round(boxPadding * 1.1)}px`,
          boxShadow: '0 16px 40px rgba(0,0,0,0.45)',
          overflow: 'hidden',
          opacity: inProg * (1 - exitProg),
          transform: `translateX(${(1 - inProg) * -28 - exitProg * 28}px) scale(${userScale})`,
          transformOrigin: 'left top',
        }}
      >
        <div
          style={{
            display: 'inline-block',
            backgroundColor: props.pill_bg_color || accent,
            color: props.pill_text_color || BRAND_PALETTE.deepCharcoal,
            fontSize: Math.max(10, Math.round(itemSize * 0.72)),
            fontWeight: 800,
            letterSpacing: '0.14em',
            padding: '5px 14px',
            borderRadius: 999,
            textTransform: 'uppercase',
            marginBottom: 10,
            transform: `translate(${props.pill_x ?? 0}px, ${props.pill_y ?? 0}px)`,
          }}
        >
          {props.pill_text}
        </div>
        <div
          style={{
            color: props.text_color || BRAND_PALETTE.white,
            fontSize: titleSize,
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: `${letterSpacing}px`,
            marginBottom: lineLength > 0 ? 10 : 16,
            transform: `translate(${props.headline_x ?? 0}px, ${props.headline_y ?? 0}px)`,
          }}
        >
          {props.title}
        </div>
        {lineLength > 0 && lineThickness > 0 && (
          <div
            style={{
              width: lineLength,
              height: lineThickness,
              backgroundColor: lineColor,
              borderRadius: 2,
              marginBottom: 14,
            }}
          />
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {items.map((item, idx) => {
            const textStart = Math.round((item.text_time ?? 0.3) * fps);
            const textEnd = textStart + Math.max(4, Math.round(0.28 * fps));
            const checkStart = Math.round((item.check_time ?? 0.55) * fps);
            const checkEnd = checkStart + Math.max(4, Math.round(0.22 * fps));

            const textOp = useIn
              ? interpolate(frame, [textStart, textEnd], [0, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                })
              : frame >= textStart
              ? 1
              : 0;
            const textX = useIn
              ? interpolate(frame, [textStart, textEnd], [-14, 0], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                  easing: easeFn,
                })
              : 0;

            const checkProg = useIn
              ? interpolate(frame, [checkStart, checkEnd], [0, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                  easing: easeFn,
                })
              : frame >= checkStart
              ? 1
              : 0;

            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  opacity: textOp,
                  transform: `translateX(${textX}px)`,
                }}
              >
                <div
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 6,
                    backgroundColor: checkProg > 0.05 ? accent : 'rgba(255,255,255,0.08)',
                    border: `1.5px solid ${accent}`,
                    color: BRAND_PALETTE.deepCharcoal,
                    fontSize: 14,
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <span
                    style={{
                      opacity: checkProg,
                      transform: `scale(${0.4 + checkProg * 0.6})`,
                      display: 'inline-block',
                    }}
                  >
                    ✓
                  </span>
                </div>
                <div style={{ color: BRAND_PALETTE.offWhite, fontSize: itemSize, fontWeight: 600 }}>
                  {item.text}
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
