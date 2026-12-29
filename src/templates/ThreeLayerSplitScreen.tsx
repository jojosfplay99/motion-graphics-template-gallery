import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Video } from '@remotion/media';
import { z } from 'zod';
import {
  TopicSpanBaseSchema,
  computeFrameTiming,
  resolveEasing,
  resolveFontStack,
} from '../types/cueSchema';

export const ThreeLayerSplitScreenSchema = TopicSpanBaseSchema.extend({
  top_video_url: z.string().default('').describe('Video 1 — Fullscreen → Top-Right'),
  right_video_url: z.string().default('').describe('Video 2 — Push Up → Bottom-Right'),
  left_video_url: z.string().default('').describe('Video 3 — Push Left → Full Left'),
  top_video_start_sec: z.number().min(0).max(300).default(0).describe('Video 1 Start (s)'),
  right_video_start_sec: z.number().min(0).max(300).default(0).describe('Video 2 Start (s)'),
  left_video_start_sec: z.number().min(0).max(300).default(0).describe('Video 3 Start (s)'),
  mute_panel_videos: z.boolean().default(true).describe('Mute Uploaded Videos'),
  top_image_url: z.string().default('').describe('Video 1 Image (fallback)'),
  right_image_url: z.string().default('').describe('Video 2 Image (fallback)'),
  left_image_url: z.string().default('').describe('Video 3 Image (fallback)'),
  step2_start_sec: z.number().min(0.4).max(15).default(2.0).describe('Step 2: Push Up Start (s)'),
  step4_start_sec: z.number().min(1.0).max(20).default(4.0).describe('Step 4: Push Left Start (s)'),
  push_duration_sec: z.number().min(0.25).max(3.0).default(1.0).describe('Push Speed (s)'),
  split_ratio_pct: z.number().min(25).max(75).default(50).describe('Right Stack Split (%)'),
  vertical_split_pct: z.number().min(25).max(75).default(44).describe('Left Panel Width (%)'),
  enable_push_glow: z.boolean().default(true).describe('Motion Push Glow'),
  show_labels: z.boolean().default(false).describe('Show Clip Labels'),
  eyebrow_text: z.string().default('VIDEO 01').describe('Clip 1 Label'),
  right_label: z.string().default('VIDEO 02').describe('Clip 2 Label'),
  left_label: z.string().default('VIDEO 03').describe('Clip 3 Label'),
  outer_padding: z.number().min(0).max(60).default(22).describe('Frame Margin (px)'),
  transparent_panels: z.boolean().default(false).describe('Transparent Empty Panels'),
});

export type ThreeLayerSplitScreenProps = z.infer<typeof ThreeLayerSplitScreenSchema>;

const PanelFallbackArt: React.FC<{ variant: 'clip1' | 'clip2' | 'clip3'; accent: string }> = ({
  variant,
  accent,
}) => {
  if (variant === 'clip1') {
    // Moody teal-and-amber dusk skyline horizon (abstract procedural)
    return (
      <svg
        viewBox="0 0 800 500"
        preserveAspectRatio="xMidYMid slice"
        style={{ width: '100%', height: '100%', display: 'block' }}
      >
        <defs>
          <linearGradient id="ss-c1-sky" x1="0" y1="0" x2="0.6" y2="1">
            <stop offset="0%" stopColor="#1B3B45" />
            <stop offset="48%" stopColor="#3C6B73" />
            <stop offset="76%" stopColor="#C88D48" />
            <stop offset="100%" stopColor="#182226" />
          </linearGradient>
          <radialGradient id="ss-c1-sun" cx="76%" cy="56%" r="36%">
            <stop offset="0%" stopColor="#FFD28A" stopOpacity="0.85" />
            <stop offset="45%" stopColor="#D98A3E" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#102026" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="800" height="500" fill="url(#ss-c1-sky)" />
        <rect width="800" height="500" fill="url(#ss-c1-sun)" />
        <path
          d="M0 320 L80 306 L140 318 L210 296 L280 316 L360 308 L440 286 L510 312 L590 298 L670 314 L740 292 L800 306 L800 500 L0 500 Z"
          fill="#0F1C22"
          fillOpacity="0.72"
        />
        <rect x="0" y="346" width="800" height="154" fill="#0B1318" />
        {/* Stylized twin foreground silhouettes */}
        <g fill="#0A0F13">
          <circle cx="348" cy="242" r="22" />
          <path d="M318 272 C318 262 378 262 378 272 L386 430 L312 430 Z" />
          <circle cx="446" cy="224" r="24" />
          <path d="M406 258 C406 248 486 248 486 258 L492 430 L400 430 Z" />
        </g>
        {/* Subtle city lights */}
        <g fill="#FFD28A" fillOpacity="0.65">
          <circle cx="120" cy="332" r="2" />
          <circle cx="164" cy="336" r="1.5" />
          <circle cx="242" cy="328" r="2" />
          <circle cx="566" cy="332" r="2" />
          <circle cx="628" cy="326" r="1.5" />
          <circle cx="688" cy="334" r="2" />
          <circle cx="732" cy="329" r="1.5" />
        </g>
      </svg>
    );
  }

  if (variant === 'clip2') {
    // Deep slate-teal urban twilight frame
    return (
      <svg
        viewBox="0 0 800 500"
        preserveAspectRatio="xMidYMid slice"
        style={{ width: '100%', height: '100%', display: 'block' }}
      >
        <defs>
          <linearGradient id="ss-c2-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1E2C34" />
            <stop offset="55%" stopColor="#122129" />
            <stop offset="100%" stopColor="#081116" />
          </linearGradient>
          <radialGradient id="ss-c2-light" cx="50%" cy="68%" r="45%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.34" />
            <stop offset="100%" stopColor="#081116" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="800" height="500" fill="url(#ss-c2-bg)" />
        <rect width="800" height="500" fill="url(#ss-c2-light)" />
        {/* Architectural window grid */}
        <g fill="#2C424D" fillOpacity="0.38">
          <rect x="70" y="60" width="90" height="120" rx="4" />
          <rect x="200" y="60" width="90" height="120" rx="4" />
          <rect x="330" y="60" width="90" height="120" rx="4" />
          <rect x="460" y="60" width="90" height="120" rx="4" />
          <rect x="590" y="60" width="90" height="120" rx="4" />
          <rect x="70" y="210" width="90" height="110" rx="4" />
          <rect x="590" y="210" width="90" height="110" rx="4" />
        </g>
        <g fill="#0A1217">
          <circle cx="290" cy="252" r="28" />
          <path d="M236 300 C236 276 344 276 344 300 L356 500 L224 500 Z" />
          <circle cx="510" cy="236" r="30" />
          <path d="M448 286 C448 260 572 260 572 286 L584 500 L436 500 Z" />
        </g>
        <rect x="346" y="346" width="110" height="84" rx="4" fill="#B6E3EB" fillOpacity="0.55" transform="rotate(-8 400 388)" />
      </svg>
    );
  }

  // clip3: dramatic cool steel-blue close-up spotlight aesthetic
  return (
    <svg
      viewBox="0 0 600 800"
      preserveAspectRatio="xMidYMid slice"
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <defs>
        <linearGradient id="ss-c3-bg" x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#26404E" />
          <stop offset="48%" stopColor="#12212B" />
          <stop offset="100%" stopColor="#070D12" />
        </linearGradient>
        <radialGradient id="ss-c3-rim" cx="46%" cy="32%" r="48%">
          <stop offset="0%" stopColor="#9EDBE8" stopOpacity="0.34" />
          <stop offset="50%" stopColor={accent} stopOpacity="0.14" />
          <stop offset="100%" stopColor="#070D12" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="600" height="800" fill="url(#ss-c3-bg)" />
      <rect width="600" height="800" fill="url(#ss-c3-rim)" />
      <ellipse cx="300" cy="300" rx="110" ry="132" fill="#0E1A22" />
      <path d="M90 540 C90 426 510 426 510 540 L540 800 L60 800 Z" fill="#172A35" />
      {/* Desk / document highlight */}
      <polygon points="40,620 560,620 590,800 10,800" fill="#0A1217" />
      <rect x="118" y="644" width="160" height="18" rx="2" fill="#C7DEE6" fillOpacity="0.45" transform="rotate(-4 198 653)" />
      <rect x="304" y="656" width="176" height="18" rx="2" fill="#C7DEE6" fillOpacity="0.32" transform="rotate(3 392 665)" />
      <rect x="164" y="688" width="248" height="14" rx="2" fill={accent} fillOpacity="0.28" />
    </svg>
  );
};

export const ThreeLayerSplitScreen: React.FC<ThreeLayerSplitScreenProps> = (props) => {
  const [topImgErr, setTopImgErr] = useState(false);
  const [rightImgErr, setRightImgErr] = useState(false);
  const [leftImgErr, setLeftImgErr] = useState(false);
  const [topVidErr, setTopVidErr] = useState(false);
  const [rightVidErr, setRightVidErr] = useState(false);
  const [leftVidErr, setLeftVidErr] = useState(false);

  useEffect(() => setTopImgErr(false), [props.top_image_url]);
  useEffect(() => setRightImgErr(false), [props.right_image_url]);
  useEffect(() => setLeftImgErr(false), [props.left_image_url]);
  useEffect(() => setTopVidErr(false), [props.top_video_url]);
  useEffect(() => setRightVidErr(false), [props.right_video_url]);
  useEffect(() => setLeftVidErr(false), [props.left_video_url]);

  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { totalFrames, exitStartFrame } = computeFrameTiming(
    props.duration_sec,
    props.exit_buffer_sec,
    fps
  );

  const fontStack = resolveFontStack(props.font_family);
  const borderColor = props.line_color || '#F4F6F8';
  const borderWidth = props.border_width ?? 5;
  const cornerRadius = props.border_radius ?? 20;
  const outerMargin = props.outer_padding ?? 22;
  const accent = props.accent_color || '#38BDF8';
  const topRatio = Math.min(75, Math.max(25, props.split_ratio_pct ?? 50));
  const leftRatio = Math.min(75, Math.max(25, props.vertical_split_pct ?? 44));
  const pushGlow = props.enable_push_glow ?? true;
  const muteVideos = props.mute_panel_videos ?? true;
  const transparentPanels = props.transparent_panels ?? false;
  const useIn = props.enable_transition_in ?? true;
  const useOut = props.enable_transition_out ?? true;

  const easeFn = resolveEasing(props.easing_curve, {
    x1: props.bezier_x1,
    y1: props.bezier_y1,
    x2: props.bezier_x2,
    y2: props.bezier_y2,
  });

  const pushDurFrames = Math.max(6, Math.round((props.push_duration_sec ?? 1.0) * fps));
  const step2Start = Math.round((props.step2_start_sec ?? 2.0) * fps);
  const step4Start = Math.max(step2Start + pushDurFrames, Math.round((props.step4_start_sec ?? 4.0) * fps));

  // Step 01 subtle intro fade
  const introIn = useIn
    ? interpolate(frame, [0, Math.round(0.32 * fps)], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: easeFn,
      })
    : 1;

  // Step 02 → 03: Video 2 pushes UP from bottom (0 → 1), compressing Video 1 upward
  const pushUpProg = interpolate(frame, [step2Start, step2Start + pushDurFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeFn,
  });

  // Step 04 → 05: Video 3 pushes IN from left (0 → 1), compressing Videos 1 & 2 rightward
  const pushLeftProg = interpolate(frame, [step4Start, step4Start + pushDurFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeFn,
  });

  // Subtle exit fade
  const exitProg = useOut
    ? interpolate(frame, [exitStartFrame, totalFrames], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: easeFn,
      })
    : 0;

  // Dynamic glow intensities active only during the pushes
  const upGlowOpacity = pushGlow
    ? interpolate(pushUpProg, [0, 0.15, 0.85, 1], [0, 0.85, 0.75, 0])
    : 0;
  const leftGlowOpacity = pushGlow
    ? interpolate(pushLeftProg, [0, 0.15, 0.85, 1], [0, 0.85, 0.75, 0])
    : 0;

  // Exact geometry inside the outer rounded frame
  const innerW = 1280 - outerMargin * 2;
  const innerH = 720 - outerMargin * 2;

  const rightColLeft = pushLeftProg * (leftRatio / 100) * innerW;
  const rightColWidth = innerW - rightColLeft;

  const clip1Height = innerH * (1 - pushUpProg * (1 - topRatio / 100));
  const clip2Top = clip1Height;
  const clip2Height = innerH - clip1Height;

  const clip3Width = (leftRatio / 100) * innerW;
  const clip3Left = -clip3Width * (1 - pushLeftProg);

  const hasTopVid = Boolean(props.top_video_url && !topVidErr);
  const hasRightVid = Boolean(props.right_video_url && !rightVidErr);
  const hasLeftVid = Boolean(props.left_video_url && !leftVidErr);

  const hasTopImg = Boolean(props.top_image_url && !topImgErr);
  const hasRightImg = Boolean(props.right_image_url && !rightImgErr);
  const hasLeftImg = Boolean(props.left_image_url && !leftImgErr);

  const topStartFrom = Math.max(0, Math.round((props.top_video_start_sec ?? 0) * fps));
  const rightStartFrom = Math.max(0, Math.round((props.right_video_start_sec ?? 0) * fps));
  const leftStartFrom = Math.max(0, Math.round((props.left_video_start_sec ?? 0) * fps));

  const posX = props.pos_x ?? 0;
  const posY = props.pos_y ?? 0;
  const userScale = props.scale ?? 1;

  const renderPanelContent = (
    variant: 'clip1' | 'clip2' | 'clip3',
    hasVid: boolean,
    vidUrl: string,
    startFrom: number,
    onVidErr: () => void,
    hasImg: boolean,
    imgUrl: string,
    onImgErr: () => void
  ) => {
    if (hasVid) {
      return (
        <Video
          src={vidUrl}
          trimBefore={startFrom}
          muted={muteVideos}
          loop
          objectFit="cover"
          style={{ width: '100%', height: '100%', display: 'block' }}
          onError={() => {
            onVidErr();
            return 'fail';
          }}
        />
      );
    }
    if (hasImg) {
      return (
        <Img
          src={imgUrl}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          onError={onImgErr}
        />
      );
    }
    if (transparentPanels) return null;
    return <PanelFallbackArt variant={variant} accent={accent} />;
  };

  const renderLabel = (text: string, visible: boolean) => {
    if (!props.show_labels || !text || !visible) return null;
    return (
      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          backgroundColor: 'rgba(8, 12, 18, 0.76)',
          border: '1px solid rgba(255,255,255,0.22)',
          color: '#FFFFFF',
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          padding: '5px 11px',
          borderRadius: 6,
          zIndex: 4,
          pointerEvents: 'none',
        }}
      >
        {text}
      </div>
    );
  };

  return (
    <AbsoluteFill style={{ backgroundColor: 'transparent', fontFamily: fontStack }}>
      <div
        style={{
          position: 'absolute',
          left: outerMargin + posX,
          top: outerMargin + posY,
          width: innerW,
          height: innerH,
          borderRadius: cornerRadius,
          overflow: 'hidden',
          backgroundColor: transparentPanels ? 'transparent' : '#080D12',
          boxShadow: '0 24px 64px rgba(0,0,0,0.55)',
          opacity: introIn * (1 - exitProg),
          transform: `scale(${userScale * (0.985 + introIn * 0.015)})`,
          transformOrigin: 'center center',
        }}
      >
        {/* ================= VIDEO 1: Fullscreen → Top → Top-Right ================= */}
        <div
          style={{
            position: 'absolute',
            left: rightColLeft,
            top: 0,
            width: rightColWidth,
            height: clip1Height,
            overflow: 'hidden',
          }}
        >
          {renderPanelContent(
            'clip1',
            hasTopVid,
            props.top_video_url,
            topStartFrom,
            () => setTopVidErr(true),
            hasTopImg,
            props.top_image_url,
            () => setTopImgErr(true)
          )}
          {renderLabel(props.eyebrow_text, true)}
        </div>

        {/* ================= VIDEO 2: Pushes UP from Bottom → Bottom-Right ================= */}
        {pushUpProg > 0.001 && (
          <div
            style={{
              position: 'absolute',
              left: rightColLeft,
              top: clip2Top,
              width: rightColWidth,
              height: clip2Height,
              overflow: 'hidden',
            }}
          >
            {renderPanelContent(
              'clip2',
              hasRightVid,
              props.right_video_url,
              rightStartFrom,
              () => setRightVidErr(true),
              hasRightImg,
              props.right_image_url,
              () => setRightImgErr(true)
            )}
            {renderLabel(props.right_label, pushUpProg > 0.25)}
          </div>
        )}

        {/* ================= VIDEO 3: Pushes IN from Left → Full Left ================= */}
        {pushLeftProg > 0.001 && (
          <div
            style={{
              position: 'absolute',
              left: clip3Left,
              top: 0,
              width: clip3Width,
              height: innerH,
              overflow: 'hidden',
              zIndex: 5,
            }}
          >
            {renderPanelContent(
              'clip3',
              hasLeftVid,
              props.left_video_url,
              leftStartFrom,
              () => setLeftVidErr(true),
              hasLeftImg,
              props.left_image_url,
              () => setLeftImgErr(true)
            )}
            {renderLabel(props.left_label, pushLeftProg > 0.25)}
          </div>
        )}

        {/* ================= MOTION GLOW STREAKS DURING PUSHES ================= */}
        {upGlowOpacity > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: rightColLeft,
              top: clip2Top - 28,
              width: rightColWidth,
              height: 56,
              background: `linear-gradient(180deg, transparent 0%, ${accent}66 48%, rgba(255,255,255,0.65) 50%, ${accent}33 58%, transparent 100%)`,
              opacity: upGlowOpacity,
              pointerEvents: 'none',
              zIndex: 8,
            }}
          />
        )}

        {leftGlowOpacity > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: rightColLeft - 32,
              top: 0,
              width: 64,
              height: innerH,
              background: `linear-gradient(90deg, transparent 0%, ${accent}33 40%, rgba(255,255,255,0.72) 50%, ${accent}66 56%, transparent 100%)`,
              opacity: leftGlowOpacity,
              pointerEvents: 'none',
              zIndex: 9,
            }}
          />
        )}

        {/* ================= CRISP WHITE DIVIDERS & OUTER BEZEL ================= */}
        {borderWidth > 0 && pushUpProg > 0.001 && (
          <div
            style={{
              position: 'absolute',
              left: rightColLeft,
              top: clip2Top - borderWidth / 2,
              width: rightColWidth,
              height: borderWidth,
              backgroundColor: borderColor,
              boxShadow: '0 0 10px rgba(0,0,0,0.35)',
              zIndex: 12,
              pointerEvents: 'none',
            }}
          />
        )}

        {borderWidth > 0 && pushLeftProg > 0.001 && (
          <div
            style={{
              position: 'absolute',
              left: rightColLeft - borderWidth / 2,
              top: 0,
              width: borderWidth,
              height: innerH,
              backgroundColor: borderColor,
              boxShadow: '0 0 10px rgba(0,0,0,0.35)',
              zIndex: 13,
              pointerEvents: 'none',
            }}
          />
        )}

        {borderWidth > 0 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              border: `${borderWidth}px solid ${borderColor}`,
              borderRadius: cornerRadius,
              pointerEvents: 'none',
              zIndex: 20,
            }}
          />
        )}
      </div>
    </AbsoluteFill>
  );
};
