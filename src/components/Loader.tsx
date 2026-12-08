import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { profile, projects } from '../data/portfolio';
import { useStore } from '../store/useStore';

/** Assets preloaded before the curtain lifts (progress is REAL). */
const CRITICAL_IMAGES = [profile.photo, ...projects.map((p) => p.screenshots[0]?.thumb).filter(Boolean)];

/** Warm the lazy 3D chunks while the loader is visible. */
const CRITICAL_MODULES = [() => import('./HeroScene')];

function loadImage(src: string) {
  return new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = img.onerror = () => resolve(); // a failed image never blocks the site
    img.src = src;
  });
}

/**
 * Intro loader: "KH" drawn as SVG strokes + real loading percentage,
 * then a two-panel curtain reveal.
 */
export function Loader() {
  const setLoaded = useStore((s) => s.setLoaded);
  const [target, setTarget] = useState(0);
  const [shown, setShown] = useState(0);
  const [done, setDone] = useState(false);
  const shownRef = useRef(0);

  // Real progress: each task resolving bumps the target percentage.
  useEffect(() => {
    const tasks: Promise<unknown>[] = [
      document.fonts?.ready ?? Promise.resolve(),
      ...CRITICAL_IMAGES.map(loadImage),
      ...CRITICAL_MODULES.map((m) => m().catch(() => undefined)),
    ];
    let count = 0;
    tasks.forEach((t) =>
      t.finally(() => {
        count++;
        setTarget(Math.round((count / tasks.length) * 100));
      }),
    );
    // Safety net on very slow networks.
    const timeout = setTimeout(() => setTarget(100), 8000);
    return () => clearTimeout(timeout);
  }, []);

  // Ease the displayed number toward the real target.
  useEffect(() => {
    let raf = 0;
    const step = () => {
      const next = Math.min(target, shownRef.current + Math.max(1, (target - shownRef.current) * 0.12));
      shownRef.current = next;
      setShown(Math.floor(next));
      if (next < target) raf = requestAnimationFrame(step);
      else if (target >= 100) setTimeout(() => setDone(true), 350);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  useEffect(() => {
    if (done) {
      const t = setTimeout(() => setLoaded(true), 500);
      return () => clearTimeout(t);
    }
  }, [done, setLoaded]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          key="loader"
          className="fixed inset-0 z-[100] flex items-center justify-center"
          exit={{ pointerEvents: 'none' }}
          transition={{ duration: 1.1 }}
          aria-busy="true"
          aria-label={`Loading ${shown}%`}
          role="progressbar"
          aria-valuenow={shown}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          {/* Curtain panels */}
          <motion.div
            className="absolute inset-x-0 top-0 h-1/2 bg-[#05060f]"
            exit={{ y: '-100%' }}
            transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
          />
          <motion.div
            className="absolute inset-x-0 bottom-0 h-1/2 bg-[#05060f]"
            exit={{ y: '100%' }}
            transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
          />

          <motion.div className="relative flex flex-col items-center" exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.4 }}>
            <svg width="150" height="110" viewBox="0 0 150 110" fill="none" aria-hidden>
              <defs>
                <linearGradient id="kh-grad" x1="0" y1="0" x2="150" y2="110" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#00e5ff" />
                  <stop offset="1" stopColor="#8b5cf6" />
                </linearGradient>
                <filter id="kh-glow">
                  <feGaussianBlur stdDeviation="3" result="b" />
                  <feMerge>
                    <feMergeNode in="b" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {[
                'M15 10 V100', // K stem
                'M62 10 L17 58 L64 100', // K arms
                'M88 10 V100', // H left
                'M135 10 V100', // H right
                'M88 55 H135', // H bar
              ].map((d, i) => (
                <motion.path
                  key={d}
                  d={d}
                  stroke="url(#kh-grad)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter="url(#kh-glow)"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.9, delay: 0.15 + i * 0.18, ease: 'easeInOut' }}
                />
              ))}
            </svg>

            <div className="mt-8 h-[2px] w-56 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#00e5ff] to-[#8b5cf6] shadow-[0_0_12px_#00e5ff]"
                style={{ width: `${shown}%`, transition: 'width 0.15s linear' }}
              />
            </div>
            <div className="mt-4 flex w-56 justify-between font-mono text-xs tracking-widest text-[#9a9fc4]">
              <span>LOADING</span>
              <span className="text-[#eef0ff] tabular-nums">{String(shown).padStart(3, '0')}%</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
