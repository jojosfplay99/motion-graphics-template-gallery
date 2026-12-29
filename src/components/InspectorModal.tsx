import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Player, type PlayerRef } from '@remotion/player';
import { PreviewStage, type BackgroundMode } from '../compositions/PreviewStage';
import type { TemplateRegistryEntry } from '../templates/registry';
import { ZodPropControls } from './ZodPropControls';
import { renderTemplateInBrowser } from '../utils/clientRender';
import {
  getThemeSwatches,
  themeToPropOverrides,
  type BrandIdentity,
  type BrandTheme,
} from '../types/brandTheme';

import type { TemplateMetaOverride } from './GalleryCard';

interface InspectorModalProps {
  template: TemplateRegistryEntry;
  savedProps?: Record<string, unknown>;
  brandTheme: BrandTheme;
  brandIdentity: BrandIdentity;
  applyLogoToTemplates: boolean;
  customMeta?: TemplateMetaOverride;
  onUpdateMeta?: (templateId: string, next: TemplateMetaOverride | null) => void;
  onSave: (templateId: string, props: Record<string, unknown> | null) => Promise<void>;
  onClose: () => void;
}

const FPS = 30;
const MERGED_CLEAN_URL = '/__workflow/output/merged_clean.mp4';

function fmtMMSS(sec: number): string {
  const clamped = Math.max(0, sec);
  const mm = Math.floor(clamped / 60);
  const ss = (clamped - mm * 60).toFixed(2).padStart(5, '0');
  return `${String(mm).padStart(2, '0')}:${ss}`;
}

export const InspectorModal: React.FC<InspectorModalProps> = ({
  template,
  savedProps,
  brandTheme,
  brandIdentity,
  applyLogoToTemplates,
  customMeta,
  onUpdateMeta,
  onSave,
  onClose,
}) => {
  const playerRef = useRef<PlayerRef>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const displayName = customMeta?.name?.trim() || template.name;
  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(displayName);

  useEffect(() => {
    if (editingTitle) {
      titleInputRef.current?.focus();
      titleInputRef.current?.select();
    }
  }, [editingTitle]);

  const initialProps = useMemo(
    () => (savedProps ? { ...template.defaultProps, ...savedProps } : { ...template.defaultProps }),
    [template.defaultProps, savedProps]
  );

  const [propsState, setPropsState] = useState<Record<string, unknown>>(() => ({
    ...initialProps,
  }));
  const [isSaving, setIsSaving] = useState(false);

  const hasUnsavedChanges = useMemo(
    () => JSON.stringify(propsState) !== JSON.stringify(initialProps),
    [propsState, initialProps]
  );
  const [bgMode, setBgMode] = useState<BackgroundMode>('checkerboard');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoLabel, setVideoLabel] = useState<string>('No video loaded yet');
  const [isObjectUrl, setIsObjectUrl] = useState(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [loop, setLoop] = useState(true);
  const [muted, setMuted] = useState(false);
  const [showSafeZones, setShowSafeZones] = useState(false);
  const [currentFrame, setCurrentFrame] = useState(template.heroFrame);
  const [exportFormat, setExportFormat] = useState<'webm' | 'mov' | 'mp4'>('webm');
  const [exportResolution, setExportResolution] = useState<'720p' | '1080p' | '1440p' | '4k'>('1080p');
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [stageTab, setStageTab] = useState<'background' | 'export'>('background');
  const [showDevTools, setShowDevTools] = useState(false);
  const [copiedBanner, setCopiedBanner] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [mergedCleanAvailable, setMergedCleanAvailable] = useState(false);
  const [localRenderAvailable, setLocalRenderAvailable] = useState(false);
  const [renderProgress, setRenderProgress] = useState<number | null>(null);
  const [videoError, setVideoError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/__workflow-status')
      .then((r) => {
        if (!r.ok) return null;
        const ct = r.headers.get('content-type') || '';
        if (!ct.includes('application/json')) return null;
        return r.json();
      })
      .then((data) => {
        if (!data || typeof data !== 'object') return;
        if (typeof data.mergedClean === 'boolean') {
          setMergedCleanAvailable(data.mergedClean);
        }
        if (typeof data.localRender === 'boolean') {
          setLocalRenderAvailable(data.localRender);
        }
      })
      .catch(() => {});
  }, []);

  const startTimeSec = Number(propsState.start_time ?? 0);
  const durationSec = Math.max(1.5, Number(propsState.duration_sec ?? 5.0));
  const exitBufferSec = Math.min(0.5, Math.max(0.3, Number(propsState.exit_buffer_sec ?? 0.4)));
  const durationInFrames = Math.max(45, Math.round(durationSec * FPS));

  const propsRef = useRef(propsState);
  useEffect(() => {
    propsRef.current = propsState;
  }, [propsState]);

  useEffect(() => {
    return () => {
      if (isObjectUrl && videoUrl) {
        URL.revokeObjectURL(videoUrl);
      }
    };
  }, [isObjectUrl, videoUrl]);

  // Revoke any temporary uploaded panel videos (blob: URLs) when closing the editor
  useEffect(() => {
    return () => {
      const current = propsRef.current;
      for (const [k, v] of Object.entries(current)) {
        if (k.endsWith('_video_url') && typeof v === 'string' && v.startsWith('blob:')) {
          URL.revokeObjectURL(v);
        }
      }
    };
  }, []);

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;

    const onFrame = (e: { detail: { frame: number } }) => setCurrentFrame(e.detail.frame);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => setIsPlaying(false);

    player.addEventListener('frameupdate', onFrame);
    player.addEventListener('play', onPlay);
    player.addEventListener('pause', onPause);
    player.addEventListener('ended', onEnded);
    return () => {
      player.removeEventListener('frameupdate', onFrame);
      player.removeEventListener('play', onPlay);
      player.removeEventListener('pause', onPause);
      player.removeEventListener('ended', onEnded);
    };
  }, []);

  const flashBanner = (msg: string, ms = 2200) => {
    setCopiedBanner(msg);
    setTimeout(() => setCopiedBanner(null), ms);
  };

  const sanitizeExportProps = useCallback((raw: Record<string, unknown>) => {
    const out: Record<string, unknown> = { ...raw };
    for (const [k, v] of Object.entries(out)) {
      if (typeof v === 'string' && (v.startsWith('blob:') || (k.endsWith('_video_url') && v.startsWith('data:video/')))) {
        out[k] = '<temporary-local-video>';
      }
    }
    return out;
  }, []);

  const handleSaveClick = async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      const hasTempVideo = Object.entries(propsState).some(
        ([k, v]) => typeof v === 'string' && (v.startsWith('blob:') || (k.endsWith('_video_url') && v.startsWith('data:video/')))
      );
      await onSave(template.id, propsState);
      flashBanner(
        hasTempVideo ? 'Saved (temporary videos excluded)' : 'Saved!',
        hasTempVideo ? 2800 : 2200
      );
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (editingTitle) {
          setEditingTitle(false);
          setDraftTitle(displayName);
          return;
        }
        onClose();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        void handleSaveClick();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleResetDefaults = async () => {
    const defaults = { ...template.defaultProps };
    setPropsState(defaults);
    if (savedProps) {
      await onSave(template.id, null);
      flashBanner('Reset to defaults', 2000);
    } else {
      flashBanner('Reset to defaults', 1600);
    }
  };

  const handleLoadLocalFile = (file: File) => {
    if (isObjectUrl && videoUrl) {
      URL.revokeObjectURL(videoUrl);
    }
    const nextUrl = URL.createObjectURL(file);
    setVideoError(null);
    setVideoUrl(nextUrl);
    setIsObjectUrl(true);
    setVideoLabel(file.name);
    setBgMode('video');
  };

  const handleLoadMergedClean = () => {
    if (!mergedCleanAvailable) {
      setVideoError('Local ./output/merged_clean.mp4 was not found. Choose a video file or drag and drop one onto the preview.');
      return;
    }
    if (isObjectUrl && videoUrl) {
      URL.revokeObjectURL(videoUrl);
    }
    setVideoError(null);
    setVideoUrl(MERGED_CLEAN_URL);
    setIsObjectUrl(false);
    setVideoLabel('./output/merged_clean.mp4');
    setBgMode('video');
  };

  const handleVideoError = useCallback((msg: string) => {
    setVideoError(msg);
  }, []);

  const handlePropChange = (key: string, value: unknown) => {
    setPropsState((prev) => ({ ...prev, [key]: value }));
  };

  const brandSwatches = useMemo(() => getThemeSwatches(brandTheme), [brandTheme]);

  const handleApplyBrandTheme = useCallback(() => {
    const overrides: Record<string, unknown> = { ...themeToPropOverrides(brandTheme) };
    if (applyLogoToTemplates && brandIdentity.logoUrl) {
      const shape = template.schema.shape;
      if ('logo_url' in shape) overrides.logo_url = brandIdentity.logoUrl;
      if ('custom_icon_url' in shape) overrides.custom_icon_url = brandIdentity.logoUrl;
    }
    setPropsState((prev) => ({ ...prev, ...overrides }));
    flashBanner(`Applied "${brandTheme.name}"`, 2000);
  }, [brandTheme, brandIdentity, applyLogoToTemplates, template.schema.shape]);

  const togglePlay = () => {
    const player = playerRef.current;
    if (!player) return;
    if (isPlaying) player.pause();
    else player.play();
  };

  const handleScrub = (nextFrame: number) => {
    const clamped = Math.max(0, Math.min(durationInFrames - 1, nextFrame));
    setCurrentFrame(clamped);
    playerRef.current?.seekTo(clamped);
  };

  const cueJson = useMemo(() => {
    const endTime = Number((startTimeSec + durationSec).toFixed(3));
    const lastWordTime = Number(Math.max(startTimeSec, endTime - exitBufferSec).toFixed(3));
    const ext = exportFormat === 'mov' ? 'mov' : 'webm';
    const safeProps = sanitizeExportProps(propsState);
    const { topic_label, start_time, duration_sec, exit_reason, ...restProps } = safeProps;
    return JSON.stringify(
      {
        id: `${template.id}_custom`,
        template: template.id,
        topic_label: String(topic_label || template.name),
        start_anchor_phrase: '<first spoken phrase>',
        start_time: Number(startTimeSec.toFixed(3)),
        end_anchor_phrase: '<final spoken phrase>',
        last_word_time: lastWordTime,
        exit_reason: String(exit_reason || 'topic_complete'),
        end_time: endTime,
        duration_sec: Number(durationSec.toFixed(3)),
        asset_path: `./output/overlays/${template.id}_custom.${ext}`,
        props: {
          ...restProps,
          exit_buffer_sec: exitBufferSec,
        },
      },
      null,
      2
    );
  }, [propsState, sanitizeExportProps, startTimeSec, durationSec, exitBufferSec, exportFormat, template]);

  const renderCliCommand = useMemo(() => {
    const scaleMap = { '720p': 1, '1080p': 1.5, '1440p': 2, '4k': 3 } as const;
    const scale = scaleMap[exportResolution];
    const propsInline = JSON.stringify(sanitizeExportProps(propsState)).replace(/'/g, "\\'");
    if (exportFormat === 'mov') {
      return `npx remotion render src/compositions/RemotionRoot.tsx ${template.compositionId} ../output/overlays/${template.id}_${exportResolution}.mov --scale=${scale} --codec=prores --prores-profile=4444 --image-format=png --pixel-format=yuva444p10le --props='${propsInline}'`;
    }
    if (exportFormat === 'mp4') {
      return `npx remotion render src/compositions/RemotionRoot.tsx ${template.compositionId} ../output/overlays/${template.id}_${exportResolution}.mp4 --scale=${scale} --codec=h264 --props='${propsInline}'`;
    }
    return `npx remotion render src/compositions/RemotionRoot.tsx ${template.compositionId} ../output/overlays/${template.id}_${exportResolution}.webm --scale=${scale} --codec=vp9 --image-format=png --pixel-format=yuva420p --props='${propsInline}'`;
  }, [propsState, sanitizeExportProps, exportFormat, exportResolution, template]);

  const triggerBlobDownload = (blob: Blob, filename: string) => {
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
  };

  const handleDownloadVideo = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    setRenderProgress(null);
    setDownloadError(null);

    const scaleMap = { '720p': 1, '1080p': 1.5, '1440p': 2, '4k': 3 } as const;
    const downloadName = `${template.id}_${exportResolution}.${exportFormat}`;

    try {
      let blob: Blob | null = null;

      if (localRenderAvailable) {
        const resp = await fetch('/__render', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            compositionId: template.compositionId,
            templateId: template.id,
            props: propsState,
            resolution: exportResolution,
            format: exportFormat,
          }),
        });

        if (resp.ok) {
          blob = await resp.blob();
        } else if (resp.status !== 404 && resp.status !== 405) {
          const errData = await resp.json().catch(() => ({ error: `HTTP ${resp.status}` }));
          throw new Error(errData.error || `Render failed (HTTP ${resp.status})`);
        }
      }

      if (!blob) {
        setRenderProgress(0);
        blob = await renderTemplateInBrowser({
          compositionId: template.compositionId,
          component: template.component,
          props: propsState,
          width: 1280,
          height: 720,
          fps: FPS,
          durationInFrames,
          scale: scaleMap[exportResolution],
          format: exportFormat,
          onProgress: (pct) => setRenderProgress(pct),
        });
      }

      triggerBlobDownload(blob, downloadName);
      flashBanner(`Downloaded ${exportResolution} .${exportFormat}`, 2800);
    } catch (err: any) {
      setDownloadError(err?.message || 'Failed to render video.');
    } finally {
      setIsDownloading(false);
      setRenderProgress(null);
    }
  };

  const copyText = async (label: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      flashBanner(label, 2000);
    } catch {
      flashBanner('Copy blocked by browser', 2200);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Edit ${template.name}`}
    >
      <div className="modal-shell" onClick={(e) => e.stopPropagation()}>
        <header className="modal-header">
          <div className="modal-title-group">
            <div className="modal-cat-line">
              <span>{template.category}</span>
              <span aria-hidden="true">·</span>
              <span>{durationSec.toFixed(1)}s</span>
              {hasUnsavedChanges ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="modal-status-unsaved">Unsaved changes</span>
                </>
              ) : savedProps ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="modal-status-saved">Saved</span>
                </>
              ) : null}
            </div>
            {editingTitle ? (
              <form
                className="modal-title-row"
                onSubmit={(e) => {
                  e.preventDefault();
                  const trimmed = draftTitle.trim();
                  const nextName = trimmed && trimmed !== template.name ? trimmed : undefined;
                  const existingDesc = customMeta?.description;
                  if (!nextName && existingDesc === undefined) {
                    onUpdateMeta?.(template.id, null);
                  } else {
                    onUpdateMeta?.(template.id, {
                      ...(nextName ? { name: nextName } : {}),
                      ...(existingDesc !== undefined ? { description: existingDesc } : {}),
                    });
                  }
                  setEditingTitle(false);
                }}
              >
                <input
                  ref={titleInputRef}
                  type="text"
                  className="modal-title-input"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      e.stopPropagation();
                      setEditingTitle(false);
                      setDraftTitle(displayName);
                    }
                  }}
                  onBlur={() => {
                    const trimmed = draftTitle.trim();
                    const nextName = trimmed && trimmed !== template.name ? trimmed : undefined;
                    const existingDesc = customMeta?.description;
                    if (!nextName && existingDesc === undefined) {
                      onUpdateMeta?.(template.id, null);
                    } else {
                      onUpdateMeta?.(template.id, {
                        ...(nextName ? { name: nextName } : {}),
                        ...(existingDesc !== undefined ? { description: existingDesc } : {}),
                      });
                    }
                    setEditingTitle(false);
                  }}
                  aria-label="Edit template name"
                />
              </form>
            ) : (
              <div className="modal-title-row">
                <h2>{displayName}</h2>
                {onUpdateMeta && (
                  <button
                    type="button"
                    className="modal-rename-btn"
                    onClick={() => {
                      setDraftTitle(displayName);
                      setEditingTitle(true);
                    }}
                    title="Rename template"
                    aria-label="Rename template"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M12 20H21M16.5 3.5A2.121 2.121 0 0 1 19.5 6.5L7 19L3 20L4 16L16.5 3.5Z"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="modal-header-actions">
            {copiedBanner && <span className="toast-inline">{copiedBanner}</span>}
            <button
              type="button"
              className="btn btn-ghost"
              onClick={handleResetDefaults}
              title="Reset all properties to template defaults"
            >
              Reset
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSaveClick}
              disabled={isSaving}
              title="Save template changes (Ctrl+S)"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M19 21H5C3.9 21 3 20.1 3 19V5C3 3.9 3.9 3 5 3H16L21 8V19C21 20.1 20.1 21 19 21Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path d="M17 21V13H7V21M7 3V8H15" stroke="currentColor" strokeWidth="2" />
              </svg>
              {isSaving ? 'Saving…' : 'Save'}
            </button>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
              aria-label="Close editor"
              title="Close (Esc)"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </header>

        <div className="modal-grid">
          <div className="inspector-left">
            <div
              className={`stage-frame ${isDragging ? 'dragging' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file && file.type.startsWith('video/')) {
                  handleLoadLocalFile(file);
                }
              }}
            >
              <Player
                ref={playerRef}
                component={PreviewStage}
                inputProps={{
                  template,
                  templateProps: propsState,
                  bgMode,
                  videoUrl,
                  startTimeSec,
                  muted,
                  showSafeZones,
                  onVideoError: handleVideoError,
                }}
                durationInFrames={durationInFrames}
                compositionWidth={1280}
                compositionHeight={720}
                fps={FPS}
                initialFrame={Math.min(durationInFrames - 1, template.heroFrame)}
                loop={loop}
                controls={false}
                style={{ width: '100%', height: '100%' }}
              />
              {isDragging && (
                <div className="drop-overlay">
                  <span>Drop video file to preview live overlay</span>
                </div>
              )}
            </div>

            <div className="transport-card">
              <div className="playback-bar">
                <div className="transport-group">
                  <button
                    type="button"
                    className="btn btn-primary transport-btn"
                    onClick={togglePlay}
                    aria-label={isPlaying ? 'Pause preview' : 'Play preview'}
                  >
                    {isPlaying ? (
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <rect x="6" y="5" width="4" height="14" rx="1" />
                        <rect x="14" y="5" width="4" height="14" rx="1" />
                      </svg>
                    ) : (
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M8 5.5V18.5L18.5 12L8 5.5Z" />
                      </svg>
                    )}
                    {isPlaying ? 'Pause' : 'Play'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary transport-btn btn-icon"
                    onClick={() => handleScrub(0)}
                    title="Restart"
                    aria-label="Restart playback"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M6 6V18M18 6L9 12L18 18V6Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary transport-btn"
                    onClick={() => handleScrub(currentFrame - 1)}
                    title="Step back 1 frame"
                  >
                    −1f
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary transport-btn"
                    onClick={() => handleScrub(currentFrame + 1)}
                    title="Step forward 1 frame"
                  >
                    +1f
                  </button>
                </div>

                <div className="transport-group">
                  <button
                    type="button"
                    className={`btn transport-btn ${loop ? 'btn-active' : 'btn-secondary'}`}
                    onClick={() => setLoop((v) => !v)}
                    aria-pressed={loop}
                  >
                    Loop
                  </button>
                  <button
                    type="button"
                    className={`btn transport-btn ${muted ? 'btn-secondary' : 'btn-active'}`}
                    onClick={() => setMuted((v) => !v)}
                    disabled={bgMode !== 'video'}
                    aria-pressed={!muted}
                  >
                    {muted ? 'Muted' : 'Audio'}
                  </button>
                  <button
                    type="button"
                    className={`btn transport-btn ${showSafeZones ? 'btn-active' : 'btn-secondary'}`}
                    onClick={() => setShowSafeZones((v) => !v)}
                    aria-pressed={showSafeZones}
                  >
                    Safe Zones
                  </button>
                  <span className="frame-counter">
                    {currentFrame}/{durationInFrames} · {fmtMMSS(startTimeSec + currentFrame / FPS)}
                  </span>
                </div>
              </div>

              <div className="scrubber-row">
                <span className="scrubber-label">{fmtMMSS(startTimeSec)}</span>
                <input
                  type="range"
                  min={0}
                  max={durationInFrames - 1}
                  step={1}
                  value={Math.min(currentFrame, durationInFrames - 1)}
                  onChange={(e) => handleScrub(parseInt(e.target.value, 10))}
                  aria-label="Timeline scrubber"
                />
                <span className="scrubber-label">{fmtMMSS(startTimeSec + durationSec)}</span>
              </div>
            </div>

            <div className="stage-tabs-card">
              <div className="stage-tab-bar">
                <div className="stage-tab-list" role="tablist" aria-label="Stage tools">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={stageTab === 'background'}
                    className={`stage-tab ${stageTab === 'background' ? 'active' : ''}`}
                    onClick={() => setStageTab('background')}
                  >
                    Background &amp; Video
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={stageTab === 'export'}
                    className={`stage-tab ${stageTab === 'export' ? 'active' : ''}`}
                    onClick={() => setStageTab('export')}
                  >
                    Export Video
                  </button>
                </div>
                <span className="stage-tab-summary">
                  {stageTab === 'background'
                    ? `${bgMode === 'video' ? 'Live video' : bgMode}`
                    : `${exportResolution} · .${exportFormat}`}
                </span>
              </div>

              {stageTab === 'background' && (
                <div className="stage-tab-body" role="tabpanel">
                  <div className="panel-row">
                    <span className="panel-title">Preview backdrop</span>
                    <div className="segmented">
                      {(
                        [
                          ['checkerboard', 'Alpha Grid'],
                          ['dark', 'Dark'],
                          ['light', 'Light'],
                          ['video', 'Live Video'],
                        ] as Array<[BackgroundMode, string]>
                      ).map(([mode, label]) => (
                        <button
                          key={mode}
                          type="button"
                          className={`seg-btn ${bgMode === mode ? 'active' : ''}`}
                          onClick={() => {
                            setBgMode(mode);
                            if (mode !== 'video') setVideoError(null);
                          }}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="video-dropzone">
                    <div className="video-dropzone-info">
                      <div className="video-dropzone-icon" aria-hidden="true">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                          <rect x="2" y="5" width="15" height="14" rx="2" stroke="currentColor" strokeWidth="2" />
                          <path d="M17 10L22 7V17L17 14V10Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                        </svg>
                      </div>
                      <div>
                        <div className="video-dropzone-name">{videoLabel}</div>
                        <div className="video-status">
                          Drag and drop any MP4, WebM, or MOV onto the preview above
                        </div>
                      </div>
                    </div>
                    <div className="video-actions">
                      {mergedCleanAvailable && (
                        <button type="button" className="btn btn-secondary" onClick={handleLoadMergedClean}>
                          Load Demo Video
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        Choose Video…
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime"
                        style={{ display: 'none' }}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleLoadLocalFile(f);
                          e.target.value = '';
                        }}
                      />
                    </div>
                  </div>

                  {videoError && <div className="download-error">{videoError}</div>}

                  <div className="panel-col">
                    <div className="prop-label-split">
                      <span className="panel-title">Video Start Time</span>
                      <code>
                        {fmtMMSS(startTimeSec)} → {fmtMMSS(startTimeSec + durationSec)}
                      </code>
                    </div>
                    <div className="prop-range-wrap">
                      <input
                        type="range"
                        min={0}
                        max={420}
                        step={0.1}
                        value={startTimeSec}
                        onChange={(e) => handlePropChange('start_time', parseFloat(e.target.value))}
                        aria-label="Video start time"
                      />
                      <input
                        type="number"
                        min={0}
                        max={3600}
                        step={0.1}
                        value={startTimeSec}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          if (!Number.isNaN(v)) handlePropChange('start_time', Math.max(0, v));
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {stageTab === 'export' && (
                <div className="stage-tab-body" role="tabpanel">
                  <div className="export-grid">
                    <div className="panel-col">
                      <span className="panel-title">Format</span>
                      <div className="segmented">
                        <button
                          type="button"
                          className={`seg-btn ${exportFormat === 'webm' ? 'active' : ''}`}
                          onClick={() => setExportFormat('webm')}
                        >
                          WebM (Alpha)
                        </button>
                        <button
                          type="button"
                          className={`seg-btn ${exportFormat === 'mp4' ? 'active' : ''}`}
                          onClick={() => setExportFormat('mp4')}
                        >
                          MP4 (H.264)
                        </button>
                        <button
                          type="button"
                          className={`seg-btn ${exportFormat === 'mov' ? 'active' : ''}`}
                          onClick={() => setExportFormat('mov')}
                        >
                          ProRes .mov
                        </button>
                      </div>
                    </div>

                    <div className="panel-col">
                      <span className="panel-title">Resolution</span>
                      <select
                        className="res-select"
                        value={exportResolution}
                        onChange={(e) => setExportResolution(e.target.value as '720p' | '1080p' | '1440p' | '4k')}
                        aria-label="Export Resolution"
                      >
                        <option value="720p">720p HD (1280×720)</option>
                        <option value="1080p">1080p FHD (1920×1080)</option>
                        <option value="1440p">1440p QHD (2560×1440)</option>
                        <option value="4k">4K UHD (3840×2160)</option>
                      </select>
                    </div>
                  </div>

                  <div className="video-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={handleDownloadVideo}
                      disabled={isDownloading}
                    >
                      {isDownloading
                        ? renderProgress !== null
                          ? `Rendering… ${renderProgress}%`
                          : 'Rendering video…'
                        : `Download ${exportResolution} .${exportFormat}`}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => copyText('Cue JSON copied!', cueJson)}
                    >
                      Copy Cue JSON
                    </button>
                  </div>

                  {isDownloading && renderProgress !== null && (
                    <div className="export-progress-wrap" aria-live="polite">
                      <div className="export-progress-track">
                        <div
                          className="export-progress-bar"
                          style={{ width: `${Math.min(100, Math.max(0, renderProgress))}%` }}
                        />
                      </div>
                      <span className="video-status tabular-nums">
                        Rendering frames in your browser… {renderProgress}%
                      </span>
                    </div>
                  )}

                  {!localRenderAvailable && (
                    <div className="video-status">
                      Renders directly in your browser (WebM with transparency and MP4). For ProRes .mov, copy the CLI command below.
                    </div>
                  )}

                  {downloadError && <div className="download-error">{downloadError}</div>}

                  <button
                    type="button"
                    className="export-dev-toggle"
                    onClick={() => setShowDevTools((v) => !v)}
                    aria-expanded={showDevTools}
                  >
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                      style={{
                        transform: showDevTools ? 'rotate(90deg)' : 'rotate(0deg)',
                        transition: 'transform 150ms ease',
                      }}
                    >
                      <path d="M9 6L15 12L9 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {showDevTools ? 'Hide CLI command' : 'Show CLI command for local rendering'}
                  </button>

                  {showDevTools && (
                    <div className="panel-col">
                      <div className="panel-row">
                        <span className="panel-title">Remotion CLI Command</span>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ height: 30, fontSize: 12 }}
                          onClick={() => copyText('CLI command copied!', renderCliCommand)}
                        >
                          Copy CLI
                        </button>
                      </div>
                      <pre className="cli-box">{renderCliCommand}</pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <aside className="inspector-right">
            <div className="sidebar-header">
              <h3>Customize Template</h3>
              <span>Edit text, timing, colors, and layout</span>
            </div>
            <ZodPropControls
              schema={template.schema}
              values={propsState}
              onChange={handlePropChange}
              brandSwatches={brandSwatches}
              brandThemeName={brandTheme.name}
              onApplyBrandTheme={handleApplyBrandTheme}
            />
          </aside>
        </div>
      </div>
    </div>
  );
};
