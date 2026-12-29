import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { TEMPLATE_REGISTRY } from '../templates/registry';

const FPS = 30;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {TEMPLATE_REGISTRY.map((entry) => (
        <Composition
          key={entry.id}
          id={entry.compositionId}
          component={entry.component}
          width={1280}
          height={720}
          fps={FPS}
          durationInFrames={Math.max(45, Math.round(Number(entry.defaultProps.duration_sec || 5) * FPS))}
          schema={entry.schema}
          defaultProps={entry.defaultProps}
          calculateMetadata={({ props }) => {
            const dur = Math.max(1.5, Number((props as Record<string, unknown>).duration_sec ?? 5));
            return { durationInFrames: Math.round(dur * FPS) };
          }}
        />
      ))}
    </>
  );
};

registerRoot(RemotionRoot);
