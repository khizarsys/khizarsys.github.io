import { useState } from 'react';
import type { Project, Screenshot as Shot } from '../../data/portfolio';

/**
 * Responsive screenshot: WebP first, PNG fallback, and finally a styled
 * gradient placeholder with the project name if both are missing.
 */
export function Screenshot({
  shot,
  project,
  thumb = false,
  className = '',
  eager = false,
}: {
  shot?: Shot;
  project: Project;
  thumb?: boolean;
  className?: string;
  eager?: boolean;
}) {
  const [stage, setStage] = useState<0 | 1 | 2>(0); // 0 webp, 1 png, 2 placeholder

  if (!shot || stage === 2) return <Placeholder project={project} className={className} />;

  const src = stage === 0 ? (thumb ? shot.thumb : shot.src) : shot.png;
  return (
    <img
      src={src}
      alt={shot.alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      className={className}
      onError={() => setStage((s) => (s + 1) as 1 | 2)}
    />
  );
}

export function Placeholder({ project, className = '' }: { project: Project; className?: string }) {
  const terminal = project.theme === 'terminal';
  return (
    <div
      role="img"
      aria-label={`${project.shortName} preview unavailable`}
      className={`grid place-items-center text-center ${className}`}
      style={{
        background: terminal
          ? 'linear-gradient(135deg,#000a02,#032a0c)'
          : `linear-gradient(135deg,#0b1030,${project.accent}66,#2a0f55)`,
      }}
    >
      <div>
        <div className={`font-display text-2xl font-bold ${terminal ? 'terminal-glow' : 'text-white'}`}>{project.shortName}</div>
        <div className="mt-1 text-xs tracking-widest text-white/60 uppercase">{project.category}</div>
      </div>
    </div>
  );
}
