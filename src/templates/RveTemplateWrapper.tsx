import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import {
  TopicSpanBaseSchema,
  computeFrameTiming,
  resolveEasing,
  resolveFontStack,
} from '../types/cueSchema';

export const RveTemplatePropsSchema = TopicSpanBaseSchema.extend({
  transparent_bg: z.boolean().default(true).describe('Transparent Backdrop'),
});

export type RveTemplateProps = z.infer<typeof RveTemplatePropsSchema>;

/**
 * Wraps any standalone reactvideoeditor/remotion-templates component with:
 * - Transparent <AbsoluteFill> + optional backdrop strip
 * - Premiere Pro Essential Graphics overrides (Position X/Y, Scale, Font Family, Text Color, Accent Line)
 * - Exit animation strictly locked inside final exit_buffer_sec (0.3-0.5s)
 */
export function wrapRveTemplate(Inner: React.FC): React.FC<RveTemplateProps> {
  const WrappedRveTemplate: React.FC<RveTemplateProps> = (props) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const { totalFrames, exitStartFrame } = computeFrameTiming(
      props.duration_sec,
      props.exit_buffer_sec,
      fps
    );

    const easeFn = resolveEasing(props.easing_curve, {
      x1: props.bezier_x1,
      y1: props.bezier_y1,
      x2: props.bezier_x2,
      y2: props.bezier_y2,
    });
    const useIn = props.enable_transition_in ?? true;
    const useOut = props.enable_transition_out ?? true;

    const inProgress = useIn
      ? interpolate(frame, [0, Math.round(0.3 * fps)], [0, 1], {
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

    const posX = props.pos_x ?? 0;
    const posY = props.pos_y ?? 0;
    const userScale = props.scale ?? 1;
    const fontStack = resolveFontStack(props.font_family);
    const lineLength = props.line_length ?? 0;
    const lineThickness = props.line_thickness ?? 4;
    const lineColor = props.line_color || props.accent_color || '#8FA814';

    return (
      <AbsoluteFill
        className={props.transparent_bg ? 'rve-transparent-root' : undefined}
        style={{
          backgroundColor: 'transparent',
          fontFamily: fontStack,
          color: props.text_color,
          opacity: inProgress * (1 - exitProgress),
          transform: `translate(${posX}px, ${posY}px) scale(${userScale * (1 - exitProgress * 0.03)})`,
        }}
      >
        <Inner />
        {lineLength > 0 && lineThickness > 0 && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              bottom: 78,
              width: lineLength,
              height: lineThickness,
              backgroundColor: lineColor,
              borderRadius: Math.ceil(lineThickness / 2),
              transform: 'translateX(-50%)',
              pointerEvents: 'none',
            }}
          />
        )}
      </AbsoluteFill>
    );
  };
  return WrappedRveTemplate;
}
