import { motion, useInView } from 'framer-motion';
import { useRef, useState, type PointerEvent } from 'react';
import { iconUrl, profile } from '../data/portfolio';
import { useIsTouch, useReducedMotion } from '../hooks/useMediaQuery';
import { monogram } from './ui/SkillIcon';

/** Tech icons orbiting the photo */
const ORBIT = ['python', 'react', 'django', 'flutter', 'firebase', 'javascript'];

/**
 * Profile picture with layered effects:
 *  - morphing blob mask + rotating conic neon ring
 *  - 3D tilt with a glare sweep that follows the pointer
 *  - orbiting particles and tech icons
 *  - holographic RGB shimmer on hover
 *  - scanline / pixel-dissolve reveal when scrolled into view
 */
export function ProfilePhoto() {
  const wrap = useRef<HTMLDivElement>(null);
  const inView = useInView(wrap, { once: true, margin: '-15% 0px' });
  const touch = useIsTouch();
  const reduce = useReducedMotion();
  const [tilt, setTilt] = useState({ x: 0, y: 0, gx: 50, gy: 50 });
  const [hover, setHover] = useState(false);
  const [imgOk, setImgOk] = useState(true);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (touch || reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    setTilt({ x: (0.5 - py) * 18, y: (px - 0.5) * 18, gx: px * 100, gy: py * 100 });
  };

  return (
    <div
      ref={wrap}
      className="relative mx-auto aspect-square w-[82%] max-w-[420px] sm:w-full select-none [perspective:1000px]"
      onPointerMove={onMove}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => {
        setHover(false);
        setTilt({ x: 0, y: 0, gx: 50, gy: 50 });
      }}
    >
      {/* Orbiting tech icons */}
      <div className="orbit absolute -inset-4 sm:-inset-8" aria-hidden>
        {ORBIT.map((icon, i) => {
          const a = (i / ORBIT.length) * Math.PI * 2;
          const url = iconUrl(icon);
          return (
            <span
              key={icon}
              className="orbit-reverse glass absolute grid h-11 w-11 place-items-center !rounded-xl"
              style={{
                left: `calc(50% + ${Math.cos(a) * 50}% - 22px)`,
                top: `calc(50% + ${Math.sin(a) * 50}% - 22px)`,
              }}
            >
              {url ? (
                <img src={url} alt="" className="h-6 w-6" loading="lazy" />
              ) : (
                <span className="font-mono text-xs">{monogram(icon)}</span>
              )}
            </span>
          );
        })}
      </div>

      {/* Orbiting particles */}
      <div className="orbit-reverse absolute inset-2" aria-hidden>
        {Array.from({ length: 14 }).map((_, i) => {
          const a = (i / 14) * Math.PI * 2;
          const r = 46 + (i % 3) * 3;
          return (
            <span
              key={i}
              className="absolute h-1.5 w-1.5 rounded-full"
              style={{
                left: `${50 + Math.cos(a) * r}%`,
                top: `${50 + Math.sin(a) * r}%`,
                background: i % 2 ? 'var(--cyan)' : 'var(--violet)',
                boxShadow: `0 0 10px ${i % 2 ? 'var(--cyan)' : 'var(--violet)'}`,
                opacity: 0.4 + (i % 4) * 0.15,
              }}
            />
          );
        })}
      </div>

      {/* Tilt card */}
      <div
        className="absolute inset-[12%] transition-transform duration-300 ease-out [transform-style:preserve-3d]"
        style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
      >
        {/* Neon ring (blob shaped) */}
        <div className="blob absolute -inset-[6px] overflow-hidden" aria-hidden>
          <div className="neon-ring absolute -inset-1/2" />
        </div>
        <div className="blob absolute -inset-6 overflow-hidden opacity-50 blur-2xl" aria-hidden>
          <div className="neon-ring absolute -inset-1/2" />
        </div>

        {/* Photo with blob mask */}
        <div className="blob relative h-full w-full overflow-hidden bg-bg-2">
          {imgOk ? (
            <img
              src={profile.photo}
              alt={`Portrait of ${profile.name}`}
              width={460}
              height={460}
              className="h-full w-full scale-105 object-cover transition-transform duration-700"
              style={{ transform: hover ? 'scale(1.12)' : undefined }}
              onError={() => setImgOk(false)}
            />
          ) : (
            <div className="grid h-full w-full place-items-center bg-gradient-to-br from-cyan/40 to-violet/50 font-display text-7xl font-bold">
              {profile.initials}
            </div>
          )}

          {/* Holographic shimmer */}
          <div
            className="holo pointer-events-none absolute inset-0 transition-opacity duration-500"
            style={{ opacity: hover ? 0.55 : 0 }}
            aria-hidden
          />
          {/* Glare sweep */}
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: hover ? 1 : 0,
              background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.35), transparent 45%)`,
            }}
            aria-hidden
          />
          <div className="scanlines pointer-events-none absolute inset-0 opacity-40" aria-hidden />

          {/* Pixel-dissolve + scanline reveal (runs once on scroll) */}
          {!reduce && (
            <div className="pointer-events-none absolute inset-0 grid grid-cols-8 grid-rows-8" aria-hidden>
              {Array.from({ length: 64 }).map((_, i) => (
                <motion.span
                  key={i}
                  className="bg-bg"
                  initial={{ opacity: 1 }}
                  animate={inView ? { opacity: 0 } : {}}
                  transition={{ delay: 0.2 + ((i * 37) % 64) * 0.012, duration: 0.25 }}
                />
              ))}
            </div>
          )}
          {!reduce && (
            <motion.div
              className="pointer-events-none absolute inset-x-0 h-10 bg-gradient-to-b from-transparent via-cyan/60 to-transparent mix-blend-screen"
              initial={{ top: '-15%', opacity: 1 }}
              animate={inView ? { top: '115%', opacity: 0 } : {}}
              transition={{ duration: 1.4, ease: 'easeInOut', delay: 0.1 }}
              aria-hidden
            />
          )}
        </div>
      </div>
    </div>
  );
}
