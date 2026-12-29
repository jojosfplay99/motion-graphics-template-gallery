import React from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import { Video } from '@remotion/media';
import { SafeZoneGuide } from '../components/SafeZoneGuide';
import type { TemplateRegistryEntry } from '../templates/registry';

export type BackgroundMode = 'checkerboard' | 'dark' | 'light' | 'video';

export type PreviewStageProps = {
  template: TemplateRegistryEntry;
  templateProps: Record<string, unknown>;
  bgMode: BackgroundMode;
  videoUrl: string | null;
  startTimeSec: number;
  muted: boolean;
  showSafeZones: boolean;
  onVideoError?: (message: string) => void;
};

/**
 * Two-Layer Live Preview Stage:
 * - Bottom layer: checkerboard / solid #1B1E22 / solid #F4F5F2 / local <Video startFrom={...}/>
 * - Top layer: active transparent <Template {...templateProps}/>
 * - Optional SafeZoneGuide overlay
 */
export const PreviewStage: React.FC<PreviewStageProps> = ({
  template,
  templateProps,
  bgMode,
  videoUrl,
  startTimeSec,
  muted,
  showSafeZones,
  onVideoError,
}) => {
  const { fps } = useVideoConfig();
  const [videoFailed, setVideoFailed] = React.useState(false);

  React.useEffect(() => {
    setVideoFailed(false);
  }, [videoUrl]);

  const TemplateComponent = template.component;
  const startFrom = Math.max(0, Math.round(startTimeSec * fps));

  const bgStyle: React.CSSProperties =
    bgMode === 'dark'
      ? { backgroundColor: '#1B1E22' }
      : bgMode === 'light'
      ? { backgroundColor: '#F4F5F2' }
      : bgMode === 'checkerboard'
      ? {
          backgroundColor: '#23262A',
          backgroundImage:
            'linear-gradient(45deg, #2D3035 25%, transparent 25%), linear-gradient(-45deg, #2D3035 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #2D3035 75%), linear-gradient(-45deg, transparent 75%, #2D3035 75%)',
          backgroundSize: '28px 28px',
          backgroundPosition: '0 0, 0 14px, 14px -14px, -14px 0',
        }
      : { backgroundColor: '#1B1E22' };

  return (
    <AbsoluteFill style={bgStyle}>
      {bgMode === 'video' && videoUrl && !videoFailed && (
        <AbsoluteFill>
          <Video
            src={videoUrl}
            trimBefore={startFrom}
            muted={muted}
            objectFit="cover"
            style={{ width: '100%', height: '100%' }}
            onError={() => {
              setVideoFailed(true);
              onVideoError?.('Could not load video overlay. Pick a local MP4/WebM file or drag & drop one onto the preview.');
              return 'fail';
            }}
          />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ backgroundColor: 'transparent' }}>
        <TemplateComponent {...templateProps} />
      </AbsoluteFill>
      {showSafeZones && <SafeZoneGuide />}
    </AbsoluteFill>
  );
};
