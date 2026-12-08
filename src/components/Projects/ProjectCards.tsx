import { motion } from 'framer-motion';
import { useState, type PointerEvent } from 'react';
import { projects, type Project } from '../../data/portfolio';
import { useIsTouch } from '../../hooks/useMediaQuery';
import { useStore } from '../../store/useStore';
import { Screenshot } from './Screenshot';

/** List-view card with 3D tilt + glare (fallback for mobile / low-end). */
function TiltCard({ project, index }: { project: Project; index: number }) {
  const openModal = useStore((s) => s.openModal);
  const touch = useIsTouch();
  const [t, setT] = useState({ x: 0, y: 0, gx: 50, gy: 50 });
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    if (touch) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    setT({ x: (0.5 - py) * 10, y: (px - 0.5) * 12, gx: px * 100, gy: py * 100 });
  };
  const terminal = project.theme === 'terminal';
  return (
    <motion.li
      initial={{ opacity: 0, y: 40, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.08, duration: 0.7 }}
      className="[perspective:1000px]"
    >
      <button
        data-cursor="View"
        onClick={() => openModal(index)}
        onPointerMove={move}
        onPointerLeave={() => setT({ x: 0, y: 0, gx: 50, gy: 50 })}
        className={`glass glow-border group relative block w-full overflow-hidden text-left transition-transform duration-200 ease-out ${
          terminal ? '!border-[#33ff66]/30 !bg-black/70' : ''
        }`}
        style={{ transform: `rotateX(${t.x}deg) rotateY(${t.y}deg)` }}
        aria-label={`Open ${project.name} details`}
      >
        <div className="relative aspect-[16/10] overflow-hidden">
          <Screenshot
            shot={project.screenshots[0]}
            project={project}
            thumb
            className={`h-full w-full transition-transform duration-700 group-hover:scale-105 ${
              project.device === 'phone' ? 'object-contain bg-bg-2' : 'object-cover object-top'
            }`}
          />
          {terminal && <div className="scanlines pointer-events-none absolute inset-0" />}
          <div
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity group-hover:opacity-100"
            style={{ background: `radial-gradient(circle at ${t.gx}% ${t.gy}%, rgba(255,255,255,.22), transparent 50%)` }}
          />
          <span
            className="absolute top-3 left-3 rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase"
            style={{ background: `${project.accent}26`, color: project.accent, border: `1px solid ${project.accent}55` }}
          >
            {project.status}
          </span>
        </div>
        <div className="p-5">
          <div className="font-mono text-[11px] tracking-widest text-muted uppercase">
            0{index + 1} · {project.category}
          </div>
          <h3 className={`mt-1 font-display text-xl font-bold ${terminal ? 'terminal-glow' : ''}`}>{project.shortName}</h3>
          <p className="mt-2 line-clamp-2 text-sm text-muted">{project.oneLiner}</p>
        </div>
      </button>
    </motion.li>
  );
}

export function ProjectCards() {
  return (
    <ul className="grid gap-6 sm:grid-cols-2">
      {projects.map((p, i) => (
        <TiltCard key={p.slug} project={p} index={i} />
      ))}
    </ul>
  );
}
