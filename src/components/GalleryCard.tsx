import React, { useEffect, useRef, useState } from 'react';
import { Player, type PlayerRef } from '@remotion/player';
import type { TemplateRegistryEntry } from '../templates/registry';

interface GalleryCardProps {
  template: TemplateRegistryEntry;
  savedProps?: Record<string, unknown>;
  brandOverrides?: Record<string, string>;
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
  onSelect,
}) => {
  const cardRef = useRef<HTMLElement>(null);
  const playerRef = useRef<PlayerRef>(null);
  const [hovered, setHovered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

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
    setHovered(true);
    playerRef.current?.seekTo(0);
    playerRef.current?.play();
  };

  const handleLeave = () => {
    setHovered(false);
    playerRef.current?.pause();
    playerRef.current?.seekTo(heroFrame);
  };

  return (
    <article
      ref={cardRef}
      className="gallery-card"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onClick={() => onSelect(template)}
      role="button"
      tabIndex={0}
      aria-label={`Open ${template.name} in editor`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(template);
        }
      }}
    >
      <div className="card-preview checkerboard">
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

        <div className="card-hover-affordance" aria-hidden="true">
          <span className="card-play-chip">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5.5V18.5L18.5 12L8 5.5Z" />
            </svg>
            {hovered ? 'Click to customize' : 'Preview'}
          </span>
        </div>
      </div>

      <div className="card-body">
        <div className="card-title-row">
          <h3>{template.name}</h3>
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
        </div>
        <p className="card-desc">{template.description}</p>
      </div>
    </article>
  );
};
