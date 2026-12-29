import type React from 'react';
import type { WebRendererVideoCodec } from '@remotion/web-renderer';

export interface ClientRenderOptions {
  compositionId: string;
  component: React.FC<any>;
  props: Record<string, unknown>;
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
  scale: number;
  format: 'webm' | 'mov' | 'mp4';
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
}

/**
 * Pure browser-side video export using @remotion/web-renderer (WebCodecs + Mediabunny).
 * Works on static hosts like Vercel / Netlify without any backend server or FFmpeg binary.
 */
export async function renderTemplateInBrowser(options: ClientRenderOptions): Promise<Blob> {
  const { format, width, height, scale, fps, durationInFrames, compositionId, component, props, onProgress, signal } =
    options;

  if (format === 'mov') {
    throw new Error(
      'ProRes 4444 .mov export is not supported in the browser. Switch to VP9 .webm (Alpha) or H.264 .mp4 for instant browser download, or copy the CLI command below to render locally.'
    );
  }

  const { canRenderMediaOnWeb, renderMediaOnWeb } = await import('@remotion/web-renderer');

  const isWebm = format === 'webm';
  const preferredCodecs: WebRendererVideoCodec[] = isWebm ? ['vp9', 'vp8'] : ['h264'];
  let chosenCodec: WebRendererVideoCodec | null = null;
  let lastError = 'This browser does not support in-browser video encoding (WebCodecs). Try Chrome, Edge, or use the CLI command below.';

  for (const codec of preferredCodecs) {
    const check = await canRenderMediaOnWeb({
      container: format,
      videoCodec: codec,
      width,
      height,
      scale,
      transparent: isWebm,
      muted: true,
    });
    if (check.canRender) {
      chosenCodec = check.resolvedVideoCodec ?? codec;
      break;
    }
    const errIssue = check.issues.find((i) => i.severity === 'error');
    if (errIssue?.message) {
      lastError = errIssue.message;
    }
  }

  if (!chosenCodec) {
    throw new Error(lastError);
  }

  const result = await renderMediaOnWeb({
    composition: {
      id: compositionId,
      component,
      width,
      height,
      fps,
      durationInFrames,
      defaultProps: props,
    },
    inputProps: props,
    container: format,
    videoCodec: chosenCodec,
    transparent: isWebm,
    scale,
    muted: true,
    signal: signal ?? null,
    onProgress: onProgress
      ? ({ progress }) => {
          onProgress(Math.min(100, Math.max(0, Math.round(progress * 100))));
        }
      : null,
  });

  return result.getBlob();
}
