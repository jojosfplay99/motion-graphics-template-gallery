import React from 'react';
import { AbsoluteFill } from 'remotion';

/**
 * Optional 16:9 title/action safe-zone overlay + YouTube bottom player/caption bar clearance guide.
 */
export const SafeZoneGuide: React.FC = () => {
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 999 }}>
      {/* Action Safe (5% margin: 64px horizontal, 36px vertical) */}
      <div
        style={{
          position: 'absolute',
          left: 64,
          right: 64,
          top: 36,
          bottom: 36,
          border: '1.5px dashed rgba(143, 168, 20, 0.75)',
        }}
      >
        <span
          style={{
            position: 'absolute',
            top: 4,
            left: 8,
            fontSize: 12,
            fontWeight: 700,
            color: '#8FA814',
            backgroundColor: 'rgba(27,30,34,0.8)',
            padding: '2px 6px',
            borderRadius: 4,
          }}
        >
          ACTION SAFE (5%)
        </span>
      </div>

      {/* Title Safe (10% margin) */}
      <div
        style={{
          position: 'absolute',
          left: 128,
          right: 128,
          top: 72,
          bottom: 72,
          border: '1px dashed rgba(244, 245, 242, 0.45)',
        }}
      >
        <span
          style={{
            position: 'absolute',
            top: 4,
            left: 8,
            fontSize: 11,
            fontWeight: 600,
            color: '#F4F5F2',
            backgroundColor: 'rgba(27,30,34,0.75)',
            padding: '2px 6px',
            borderRadius: 4,
          }}
        >
          TITLE SAFE (10%)
        </span>
      </div>

      {/* Center Face / Chin Reference Band */}
      <div
        style={{
          position: 'absolute',
          left: '35%',
          right: '35%',
          top: '22%',
          bottom: '34%',
          border: '1px dotted rgba(255, 255, 255, 0.35)',
          borderRadius: 12,
        }}
      >
        <span
          style={{
            position: 'absolute',
            bottom: 4,
            left: '50%',
            transform: 'translateX(-50%)',
            fontSize: 11,
            fontWeight: 600,
            color: 'rgba(255,255,255,0.75)',
            backgroundColor: 'rgba(27,30,34,0.7)',
            padding: '2px 6px',
            borderRadius: 4,
            whiteSpace: 'nowrap',
          }}
        >
          FACE / CHIN CLEARANCE
        </span>
      </div>

      {/* YouTube Bottom Player & Caption Bar Zone (bottom 72px) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 72,
          backgroundColor: 'rgba(220, 38, 38, 0.18)',
          borderTop: '1.5px solid rgba(248, 113, 113, 0.85)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <span
          style={{
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: '0.06em',
            color: '#FCA5A5',
            backgroundColor: 'rgba(27,30,34,0.85)',
            padding: '3px 10px',
            borderRadius: 4,
          }}
        >
          YOUTUBE PLAYER / CAPTION BAR ZONE (KEEP CLEAR — 72PX)
        </span>
      </div>
    </AbsoluteFill>
  );
};
