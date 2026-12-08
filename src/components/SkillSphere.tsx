import { useEffect, useMemo, useRef } from 'react';
import type { Skill } from '../data/portfolio';
import { useInView } from '../hooks/useInView';
import { useReducedMotion } from '../hooks/useMediaQuery';
import { SkillIcon } from './ui/SkillIcon';

/**
 * Draggable 3D skill sphere.
 * Pure DOM + CSS transforms (crisp SVG icons, no WebGL cost): items are
 * distributed on a Fibonacci sphere, rotated every frame and depth-sorted
 * via scale/opacity/z-index. Drag (mouse or touch) spins it with inertia.
 */
export function SkillSphere({ skills }: { skills: Skill[] }) {
  const reduce = useReducedMotion();
  const [wrapRef, inView] = useInView<HTMLDivElement>({ rootMargin: '100px' });
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const state = useRef({ rx: -0.3, ry: 0, vx: 0.0015, vy: 0.004, dragging: false, lx: 0, ly: 0 });

  // Fibonacci sphere distribution
  const points = useMemo(() => {
    const n = skills.length;
    const golden = Math.PI * (3 - Math.sqrt(5));
    return skills.map((_, i) => {
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const t = golden * i;
      return [Math.cos(t) * r, y, Math.sin(t) * r] as const;
    });
  }, [skills]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || !inView) return;
    let raf = 0;
    const s = state.current;

    const render = () => {
      const radius = Math.min(el.clientWidth, el.clientHeight) * 0.4;
      if (!s.dragging) {
        // Inertia decays toward a gentle idle spin
        s.vx += ((reduce ? 0 : 0.0012) - s.vx) * 0.02;
        s.vy += ((reduce ? 0 : 0.0035) - s.vy) * 0.02;
      }
      s.rx += s.vx;
      s.ry += s.vy;
      const cx = Math.cos(s.rx), sx = Math.sin(s.rx);
      const cy = Math.cos(s.ry), sy = Math.sin(s.ry);
      points.forEach(([x, y, z], i) => {
        // rotate around Y then X
        const x1 = x * cy + z * sy;
        const z1 = -x * sy + z * cy;
        const y2 = y * cx - z1 * sx;
        const z2 = y * sx + z1 * cx;
        const depth = (z2 + 1) / 2; // 0 back .. 1 front
        const node = itemRefs.current[i];
        if (!node) return;
        const scale = 0.55 + depth * 0.6;
        node.style.transform = `translate3d(${x1 * radius}px, ${y2 * radius}px, 0) translate(-50%, -50%) scale(${scale})`;
        node.style.opacity = String(0.25 + depth * 0.75);
        node.style.zIndex = String(Math.round(depth * 100));
        node.style.filter = depth < 0.35 ? `blur(${(0.35 - depth) * 4}px)` : 'none';
      });
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    const down = (e: PointerEvent) => {
      s.dragging = true;
      s.lx = e.clientX;
      s.ly = e.clientY;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!s.dragging) return;
      const dx = e.clientX - s.lx;
      const dy = e.clientY - s.ly;
      s.lx = e.clientX;
      s.ly = e.clientY;
      s.vy = dx * 0.0045;
      s.vx = -dy * 0.0045;
    };
    const up = () => (s.dragging = false);
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
    };
  }, [inView, points, reduce, wrapRef]);

  return (
    <div
      ref={wrapRef}
      data-cursor="Drag"
      className="relative mx-auto aspect-square w-full max-w-[520px] touch-pan-y cursor-grab active:cursor-grabbing"
      role="img"
      aria-label={`3D sphere of skills: ${skills.map((s) => s.name).join(', ')}`}
    >
      {/* glow core */}
      <div className="absolute inset-[22%] rounded-full bg-gradient-to-br from-cyan/25 to-violet/30 blur-3xl" aria-hidden />
      <div className="absolute inset-[9%] rounded-full border border-line" aria-hidden />
      <div className="absolute inset-[9%] rotate-[70deg] rounded-full border border-line [transform:rotateX(70deg)]" aria-hidden />
      <ul className="absolute top-1/2 left-1/2 h-0 w-0" aria-hidden>
        {skills.map((skill, i) => (
          <li
            key={skill.name}
            ref={(n) => {
              itemRefs.current[i] = n;
            }}
            className="glass absolute flex items-center gap-2 !rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap will-change-transform"
          >
            <SkillIcon skill={skill} size={18} />
            {skill.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
