import React, { useEffect, useRef, useState } from 'react';
import { Player, type PlayerRef } from '@remotion/player';
import type { TemplateRegistryEntry } from '../templates/registry';

export interface TemplateMetaOverride {
  name?: string;
  description?: string;
}

interface GalleryCardProps {
  template: TemplateRegistryEntry;
  savedProps?: Record<string, unknown>;
  brandOverrides?: Record<string, string>;
  customMeta?: TemplateMetaOverride;
  onUpdateMeta?: (templateId: string, next: TemplateMetaOverride | null) => void;
  onSelect: (template: TemplateRegistryEntry) => void;
}

const FPS = 30;

/**
 * Low-RAM Gallery Card:
 * - Never mounts <Video/>
 * - Uses IntersectionObserver to mount <Player/> only near the viewport
 * - Shows a completely unobstructed 16:9 preview; plays on hover
 */
export const GalleryCard: React.FC<GalleryCardProps> = ({
  template,
  savedProps,
  brandOverrides,
  customMeta,
  onUpdateMeta,
  onSelect,
}) => {
  const cardRef = useRef<HTMLElement>(null);
  const playerRef = useRef<PlayerRef>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const [hovered, setHovered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const displayName = customMeta?.name?.trim() || template.name;
  const displayDesc = customMeta?.description !== undefined ? customMeta.description : template.description;
  const hasCustomMeta = Boolean(
    (customMeta?.name && customMeta.name.trim() !== template.name) ||
      (customMeta?.description !== undefined && customMeta.description !== template.description)
  );

  const [draftName, setDraftName] = useState(displayName);
  const [draftDesc, setDraftDesc] = useState(displayDesc);

  useEffect(() => {
    if (isEditing) {
      nameInputRef.current?.focus();
      nameInputRef.current?.select();
    }
  }, [isEditing]);

  const activeProps = savedProps
    ? { ...template.defaultProps, ...savedProps }
    : brandOverrides
    ? { ...template.defaultProps, ...brandOverrides }
    : template.defaultProps;
  const durationSec = Number(activeProps.duration_sec || 5);
  const durationInFrames = Math.max(45, Math.round(durationSec * FPS));
  const heroFrame = Math.min(durationInFrames - 1, template.heroFrame);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsVisible(entry.isIntersecting);
      },
      { rootMargin: '240px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleEnter = () => {
    if (isEditing) return;
    setHovered(true);
    playerRef.current?.seekTo(0);
    playerRef.current?.play();
  };

  const handleLeave = () => {
    setHovered(false);
    playerRef.current?.pause();
    playerRef.current?.seekTo(heroFrame);
  };

  const startEditing = (e: React.MouseEvent) => {
    e.stopPropagation();
    setDraftName(displayName);
    setDraftDesc(displayDesc);
    setIsEditing(true);
  };

  const cancelEditing = (e?: React.MouseEvent | React.KeyboardEvent) => {
    e?.stopPropagation();
    setIsEditing(false);
    setDraftName(displayName);
    setDraftDesc(displayDesc);
  };

  const commitEditing = (e?: React.MouseEvent | React.FormEvent) => {
    e?.stopPropagation();
    e?.preventDefault();
    if (!onUpdateMeta) {
      setIsEditing(false);
      return;
    }
    const trimmedName = draftName.trim();
    const trimmedDesc = draftDesc.trim();
    const nextName = trimmedName && trimmedName !== template.name ? trimmedName : undefined;
    const nextDesc = trimmedDesc !== template.description ? trimmedDesc : undefined;
    if (nextName === undefined && nextDesc === undefined) {
      onUpdateMeta(template.id, null);
    } else {
      onUpdateMeta(template.id, {
        ...(nextName !== undefined ? { name: nextName } : {}),
        ...(nextDesc !== undefined ? { description: nextDesc } : {}),
      });
    }
    setIsEditing(false);
  };

  const resetMeta = (e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdateMeta?.(template.id, null);
    setDraftName(template.name);
    setDraftDesc(template.description);
    setIsEditing(false);
  };

  return (
    <article
      ref={cardRef}
      className={`gallery-card ${isEditing ? 'is-editing' : ''}`}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onClick={() => {
        if (!isEditing) onSelect(template);
      }}
      role={isEditing ? undefined : 'button'}
      tabIndex={isEditing ? undefined : 0}
      aria-label={isEditing ? undefined : `Open ${displayName} in editor`}
      onKeyDown={(e) => {
        if (isEditing) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(template);
        }
      }}
    >
      <div
        className="card-preview checkerboard"
        onClick={(e) => {
          if (isEditing) {
            e.stopPropagation();
          }
        }}
      >
        {isVisible ? (
          <Player
            ref={playerRef}
            component={template.component}
            inputProps={activeProps}
            durationInFrames={durationInFrames}
            compositionWidth={1280}
            compositionHeight={720}
            fps={FPS}
            initialFrame={heroFrame}
            loop
            autoPlay={false}
            controls={false}
            clickToPlay={false}
            style={{ width: '100%', height: '100%' }}
          />
        ) : (
          <div className="card-placeholder">Preview loading…</div>
        )}

        {!isEditing && (
          <div className="card-hover-affordance" aria-hidden="true">
            <span className="card-play-chip">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5.5V18.5L18.5 12L8 5.5Z" />
              </svg>
              {hovered ? 'Click to customize' : 'Preview'}
            </span>
          </div>
        )}
      </div>

      <div className="card-body">
        {isEditing ? (
          <form
            className="card-inline-editor"
            onSubmit={commitEditing}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key === 'Escape') cancelEditing(e);
            }}
          >
            <input
              ref={nameInputRef}
              type="text"
              className="card-inline-input"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder={template.name}
              aria-label="Template name"
            />
            <textarea
              className="card-inline-textarea"
              value={draftDesc}
              onChange={(e) => setDraftDesc(e.target.value)}
              placeholder={template.description}
              rows={2}
              aria-label="Template description"
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                  commitEditing(e);
                }
              }}
            />
            <div className="card-inline-actions">
              {hasCustomMeta && (
                <button
                  type="button"
                  className="card-inline-reset"
                  onClick={resetMeta}
                  title="Restore default name and description"
                >
                  Reset
                </button>
              )}
              <div className="card-inline-right">
                <button
                  type="button"
                  className="btn btn-ghost card-inline-btn"
                  onClick={cancelEditing}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary card-inline-btn">
                  Save
                </button>
              </div>
            </div>
          </form>
        ) : (
          <>
            <div className="card-title-row">
              <h3>{displayName}</h3>
              {onUpdateMeta && (
                <button
                  type="button"
                  className="card-edit-btn"
                  onClick={startEditing}
                  aria-label={`Edit name and description for ${displayName}`}
                  title="Rename or edit description"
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
            <div className="card-meta-line">
              <span>{template.category}</span>
              <span className="card-meta-sep" aria-hidden="true">·</span>
              <span>{durationSec.toFixed(1)}s</span>
              {savedProps && (
                <>
                  <span className="card-meta-sep" aria-hidden="true">·</span>
                  <span className="card-meta-saved">Saved</span>
                </>
              )}
              {hasCustomMeta && (
                <>
                  <span className="card-meta-sep" aria-hidden="true">·</span>
                  <span>Renamed</span>
                </>
              )}
            </div>
            <p className="card-desc">{displayDesc}</p>
          </>
        )}
      </div>
    </article>
  );
};
