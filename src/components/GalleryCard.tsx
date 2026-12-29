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
 * Low-RAM Gallery Card (safe for 8 GB laptops even with 86+ templates):
 * - Never mounts <Video/>
 * - Uses IntersectionObserver to mount <Player/> only when near the viewport
 * - Paused on a single representative heroFrame; plays only on hover
 */
export const GalleryCard: React.FC<GalleryCardProps> = ({
  template,
  savedProps,
  brandOverrides,
  onSelect,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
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
    <div
      ref={cardRef}
      className="gallery-card"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onClick={() => onSelect(template)}
      role="button"
      tabIndex={0}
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
          <div className="card-placeholder">Scroll to preview</div>
        )}
        <div className="card-badge">{template.category}</div>
        {savedProps && <div className="card-saved-badge">Saved</div>}
        <div className="card-hover-hint">{hovered ? 'Playing Preview' : 'Hover to Play · Click to Inspect'}</div>
      </div>

      <div className="card-body">
        <div className="card-title-row">
          <h3>{template.name}</h3>
          <span className="card-dur">{durationSec.toFixed(1)}s</span>
        </div>
        <p className="card-desc">{template.description}</p>
        <div className="card-meta">
          <code>{template.id}</code>
        </div>
      </div>
    </div>
  );
};
