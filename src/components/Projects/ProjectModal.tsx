import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { projects, type Project } from '../../data/portfolio';
import { setScrollLocked } from '../../hooks/useLenis';
import { useStore } from '../../store/useStore';
import {
  AndroidIcon,
  ArrowLeft,
  ArrowRight,
  CloseIcon,
  ExternalIcon,
  GithubIcon,
  ZoomIcon,
} from '../ui/Icons';
import { Screenshot } from './Screenshot';

/** Screenshot carousel with thumbnails, swipe, keyboard and lightbox zoom. */
function Carousel({ project, onZoom }: { project: Project; onZoom: (i: number) => void }) {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const shots = project.screenshots;
  const go = useCallback(
    (n: number) => {
      setDir(n > i ? 1 : -1);
      setI((n + shots.length) % shots.length);
    },
    [i, shots.length],
  );
  const phone = project.device === 'phone';
  const terminal = project.theme === 'terminal';

  return (
    <div>
      <div
        className={`relative overflow-hidden rounded-2xl border border-line ${
          phone ? 'bg-gradient-to-br from-emerald-500/10 to-violet/20 py-6' : terminal ? 'bg-black' : 'bg-bg-2'
        }`}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') go(i + 1);
          if (e.key === 'ArrowLeft') go(i - 1);
        }}
        role="group"
        aria-roledescription="carousel"
        aria-label={`${project.shortName} screenshots`}
      >
        <div className={`relative mx-auto ${phone ? 'aspect-[430/930] w-[min(58vw,260px)]' : 'aspect-[16/10] w-full'}`}>
          {/* Phone mockup frame */}
          {phone && (
            <div className="pointer-events-none absolute -inset-[10px] z-10 rounded-[2.6rem] border-[10px] border-[#0b0d1c] shadow-[0_0_0_2px_#2a2f55,0_30px_60px_-20px_rgba(0,0,0,.8)]">
              <div className="absolute top-1 left-1/2 h-5 w-24 -translate-x-1/2 rounded-full bg-[#0b0d1c]" />
            </div>
          )}
          <AnimatePresence initial={false} custom={dir} mode="popLayout">
            <motion.button
              key={i}
              custom={dir}
              initial={{ x: `${dir * 100}%`, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: `${dir * -100}%`, opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.4}
              onDragEnd={(_, info) => {
                if (info.offset.x < -60) go(i + 1);
                else if (info.offset.x > 60) go(i - 1);
              }}
              onClick={() => onZoom(i)}
              className={`group absolute inset-0 overflow-hidden ${phone ? 'rounded-[1.8rem]' : ''}`}
              aria-label={`Zoom: ${shots[i]?.alt}`}
              data-cursor="Zoom"
            >
              <Screenshot
                shot={shots[i]}
                project={project}
                eager
                className={`h-full w-full ${phone ? 'object-cover' : 'object-contain'}`}
              />
              <span className="absolute right-3 bottom-3 grid h-9 w-9 place-items-center rounded-full bg-black/60 text-white opacity-0 transition group-hover:opacity-100">
                <ZoomIcon size={16} />
              </span>
              {terminal && <span className="scanlines pointer-events-none absolute inset-0 opacity-50" />}
            </motion.button>
          </AnimatePresence>
        </div>

        {shots.length > 1 && (
          <>
            <button
              onClick={() => go(i - 1)}
              className="icon-btn absolute top-1/2 left-3 z-20 -translate-y-1/2 !bg-black/50 !text-white"
              aria-label="Previous screenshot"
            >
              <ArrowLeft size={18} />
            </button>
            <button
              onClick={() => go(i + 1)}
              className="icon-btn absolute top-1/2 right-3 z-20 -translate-y-1/2 !bg-black/50 !text-white"
              aria-label="Next screenshot"
            >
              <ArrowRight size={18} />
            </button>
          </>
        )}
      </div>

      <p className="mt-2 text-center text-xs text-muted" aria-live="polite">
        {shots[i]?.alt} · {i + 1}/{shots.length}
      </p>

      {/* Thumbnails */}
      <ul className="mt-3 flex gap-2 overflow-x-auto pb-2">
        {shots.map((s, n) => (
          <li key={s.src} className="shrink-0">
            <button
              onClick={() => go(n)}
              className={`block h-14 overflow-hidden rounded-lg border-2 transition ${
                n === i ? 'border-cyan' : 'border-transparent opacity-60 hover:opacity-100'
              } ${phone ? 'w-8' : 'w-24'}`}
              aria-label={`Show ${s.alt}`}
              aria-current={n === i ? 'true' : undefined}
            >
              <Screenshot shot={s} project={project} thumb className="h-full w-full object-cover object-top" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Fullscreen zoomed screenshot. */
function Lightbox({ project, index, onClose }: { project: Project; index: number; onClose: () => void }) {
  const [i, setI] = useState(index);
  const n = project.screenshots.length;
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setI((v) => (v + 1) % n);
      if (e.key === 'ArrowLeft') setI((v) => (v - 1 + n) % n);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [n]);
  return (
    <motion.div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/90 p-4 backdrop-blur"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={project.screenshots[i]?.alt}
    >
      <motion.div
        key={i}
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="max-h-full max-w-6xl"
        onClick={(e) => e.stopPropagation()}
      >
        <Screenshot
          shot={project.screenshots[i]}
          project={project}
          eager
          className="max-h-[86vh] w-auto rounded-xl object-contain shadow-2xl"
        />
        <p className="mt-3 text-center text-sm text-white/70">{project.screenshots[i]?.alt}</p>
      </motion.div>
      <button className="icon-btn absolute top-5 right-5 !text-white" onClick={onClose} aria-label="Close zoomed screenshot">
        <CloseIcon size={18} />
      </button>
      {n > 1 && (
        <>
          <button
            className="icon-btn absolute top-1/2 left-4 !text-white"
            onClick={(e) => {
              e.stopPropagation();
              setI((v) => (v - 1 + n) % n);
            }}
            aria-label="Previous screenshot"
          >
            <ArrowLeft size={18} />
          </button>
          <button
            className="icon-btn absolute top-1/2 right-4 !text-white"
            onClick={(e) => {
              e.stopPropagation();
              setI((v) => (v + 1) % n);
            }}
            aria-label="Next screenshot"
          >
            <ArrowRight size={18} />
          </button>
        </>
      )}
    </motion.div>
  );
}

/**
 * Project detail modal. Closes via button, ESC or outside click; focus is
 * trapped inside while open and restored afterwards. Prev/Next sends the
 * cat walking to the neighbouring billboard, which re-opens the modal.
 */
export function ProjectModal() {
  const index = useStore((s) => s.modalProject);
  const closeModal = useStore((s) => s.closeModal);
  const goToProject = useStore((s) => s.goToProject);
  const [zoom, setZoom] = useState<number | null>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const project = index !== null ? projects[index] : null;
  const open = project !== null;

  // Scroll lock + focus management
  useEffect(() => {
    if (!open) return;
    lastFocus.current = document.activeElement as HTMLElement;
    setScrollLocked(true);
    const t = setTimeout(() => dialog.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus(), 60);
    return () => {
      clearTimeout(t);
      setScrollLocked(false);
      lastFocus.current?.focus?.({ preventScroll: true });
    };
  }, [open]);

  // ESC + focus trap
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (zoom !== null) setZoom(null);
        else closeModal();
      }
      if (e.key === 'Tab' && dialog.current && zoom === null) {
        const f = dialog.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [open, zoom, closeModal]);

  useEffect(() => setZoom(null), [index]);

  const step = (d: number) => {
    if (index === null) return;
    goToProject((index + d + projects.length) % projects.length, true);
  };

  return createPortal(
    <AnimatePresence>
      {project && (
        <motion.div
          key="modal"
          className="fixed inset-0 z-[110] flex items-end justify-center bg-black/55 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && closeModal()}
        >
          <motion.div
            ref={dialog}
            key={project.slug}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-title"
            className={`glass relative max-h-[92svh] w-full max-w-5xl overflow-y-auto !rounded-b-none !bg-[var(--glass-strong)] sm:!rounded-3xl ${
              project.theme === 'terminal' ? '!border-[#33ff66]/40' : ''
            }`}
            initial={{ y: 60, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            data-lenis-prevent
          >
            {/* Header */}
            <div className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-[var(--glass-strong)] px-5 py-3 backdrop-blur-xl sm:px-7">
              <div className="flex items-center gap-2">
                <button className="icon-btn !h-9 !w-9" onClick={() => step(-1)} aria-label="Previous project">
                  <ArrowLeft size={16} />
                </button>
                <button className="icon-btn !h-9 !w-9" onClick={() => step(1)} aria-label="Next project">
                  <ArrowRight size={16} />
                </button>
                <span className="ml-2 hidden font-mono text-xs text-muted sm:inline">
                  0{(index ?? 0) + 1} / 0{projects.length}
                </span>
              </div>
              <button data-autofocus className="icon-btn !h-9 !w-9" onClick={closeModal} aria-label="Close project details">
                <CloseIcon size={16} />
              </button>
            </div>

            <div className="grid gap-8 p-5 sm:p-7 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
              <Carousel key={project.slug} project={project} onZoom={setZoom} />

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wider uppercase"
                    style={{ background: `${project.accent}22`, color: project.accent, border: `1px solid ${project.accent}55` }}
                  >
                    {project.status === 'Live' && <span className="pulse-dot !h-1.5 !w-1.5" />}
                    {project.status}
                  </span>
                  <span className="font-mono text-[11px] tracking-widest text-muted uppercase">{project.category}</span>
                </div>
                <h3
                  id="project-title"
                  className={`mt-3 font-display text-3xl font-bold sm:text-4xl ${project.theme === 'terminal' ? 'terminal-glow' : ''}`}
                >
                  {project.name}
                </h3>
                <p className="mt-3 text-lg text-ink/90">{project.oneLiner}</p>

                {project.problem && (
                  <div className="mt-5 rounded-xl border border-line bg-white/[0.03] p-4">
                    <p className="mb-1 font-mono text-[11px] tracking-widest text-cyan uppercase">The problem</p>
                    <p className="text-sm leading-relaxed text-muted">{project.problem}</p>
                  </div>
                )}
                <p className="mt-5 text-sm leading-relaxed text-muted">{project.description}</p>

                <div className="mt-6 flex flex-wrap gap-3">
                  {project.links.live && (
                    <a className="btn btn-primary" href={project.links.live} target="_blank" rel="noreferrer">
                      <ExternalIcon size={16} /> Live Demo
                    </a>
                  )}
                  {project.links.github && (
                    <a className="btn btn-ghost" href={project.links.github} target="_blank" rel="noreferrer">
                      <GithubIcon size={16} /> View Code
                    </a>
                  )}
                  {project.links.apk && (
                    <a className="btn btn-ghost" href={project.links.apk} target="_blank" rel="noreferrer">
                      <AndroidIcon size={16} /> Download APK
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="grid gap-8 border-t border-line p-5 sm:p-7 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <div>
                <h4 className="mb-3 font-mono text-xs tracking-widest text-muted uppercase">Key features</h4>
                <ul className="space-y-2">
                  {project.features.map((f) => (
                    <li key={f} className="flex gap-3 text-sm text-ink/90">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: project.accent }} />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="mb-3 font-mono text-xs tracking-widest text-muted uppercase">Tech stack</h4>
                <ul className="flex flex-wrap gap-2">
                  {project.tech.map((t) => (
                    <li key={t} className="chip !text-xs">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>

          <AnimatePresence>
            {zoom !== null && <Lightbox project={project} index={zoom} onClose={() => setZoom(null)} />}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
