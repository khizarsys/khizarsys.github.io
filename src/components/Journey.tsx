import { motion, useReducedMotion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef } from 'react';
import { journey, projects, type JourneyItem } from '../data/portfolio';
import { scrollIntoViewCentered, scrollToId } from '../hooks/useLenis';
import { useStore } from '../store/useStore';
import { SectionHeading } from './ui/Reveal';

gsap.registerPlugin(ScrollTrigger);

const KIND_STYLE: Record<JourneyItem['kind'], { label: string; color: string }> = {
  education: { label: 'Education', color: '#00e5ff' },
  project: { label: 'Project', color: '#8b5cf6' },
  cert: { label: 'Certification', color: '#ff9900' },
  next: { label: 'Next', color: '#22c55e' },
};

/**
 * Timeline whose glowing spine is drawn by scroll (GSAP ScrollTrigger scrub)
 * with cards sliding in from alternating sides.
 */
export function Journey() {
  const section = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const goToProject = useStore((s) => s.goToProject);

  useEffect(() => {
    if (!line.current || !section.current) return;
    if (reduce) {
      line.current.style.transform = 'scaleY(1)';
      return;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        line.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: section.current, start: 'top 65%', end: 'bottom 65%', scrub: 0.6 },
        },
      );
      // Light up each node as the line passes it
      gsap.utils.toArray<HTMLElement>('.journey-node').forEach((node) => {
        ScrollTrigger.create({
          trigger: node,
          start: 'top 65%',
          onEnter: () => node.classList.add('is-lit'),
          onLeaveBack: () => node.classList.remove('is-lit'),
        });
      });
    }, section);
    return () => ctx.revert();
  }, [reduce]);

  const openProject = (slug?: string) => {
    const idx = projects.findIndex((p) => p.slug === slug);
    if (idx < 0) return;
    // Scroll straight to the road (or the section if the list view is shown).
    if (useStore.getState().worldEnabled && document.getElementById('project-world')) {
      scrollIntoViewCentered('project-world', 1.4);
    } else scrollToId('projects');
    setTimeout(() => goToProject(idx), 900);
  };

  return (
    <section id="journey" className="section" aria-labelledby="journey-title">
      <style>{`
        .journey-node { transition: box-shadow .4s, background-color .4s, transform .4s; }
        .journey-node.is-lit { background: var(--node); box-shadow: 0 0 0 6px color-mix(in srgb, var(--node) 20%, transparent), 0 0 24px var(--node); transform: scale(1.15); }
      `}</style>
      <SectionHeading
        eyebrow="My journey"
        title={
          <span id="journey-title">
            From <span className="font-mono text-[0.8em] text-cyan">MOV AX</span> to <span className="text-gradient">AI apps</span>
          </span>
        }
        sub="A path from low-level fundamentals to full-stack and AI engineering."
      />

      <div ref={section} className="relative">
        {/* Spine */}
        <div className="absolute top-0 bottom-0 left-4 w-px bg-line md:left-1/2" aria-hidden />
        <div
          ref={line}
          className="absolute top-0 bottom-0 left-4 w-[2px] origin-top -translate-x-[0.5px] bg-gradient-to-b from-cyan via-violet to-emerald-400 shadow-[0_0_14px_var(--cyan)] md:left-1/2"
          aria-hidden
        />

        <ol className="space-y-10 md:space-y-14">
          {journey.map((item, i) => {
            const left = i % 2 === 0;
            const style = KIND_STYLE[item.kind];
            const clickable = item.kind === 'project';
            const Card = (
              <motion.div
                initial={reduce ? { opacity: 0 } : { opacity: 0, x: left ? -60 : 60, filter: 'blur(8px)' }}
                whileInView={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                viewport={{ once: true, margin: '-12% 0px' }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className={`glass glow-border shine p-5 md:p-6 ${item.kind === 'next' ? 'ring-1 ring-emerald-400/40' : ''}`}
                style={item.kind === 'next' ? { animation: 'next-pulse 2.4s ease-in-out infinite' } : undefined}
              >
                <div className="mb-2 flex items-center gap-3">
                  <span className="font-mono text-xs tracking-widest uppercase" style={{ color: style.color }}>
                    {item.date}
                  </span>
                  <span className="rounded-full border border-line px-2 py-0.5 text-[10px] tracking-wider text-muted uppercase">
                    {style.label}
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.text}</p>
                {clickable && (
                  <span className="mt-3 inline-block text-xs font-medium text-cyan">View on the project road →</span>
                )}
              </motion.div>
            );
            return (
              <li key={item.title} className="relative grid md:grid-cols-2 md:gap-16">
                <span
                  className="journey-node absolute top-6 left-4 z-10 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 bg-bg md:left-1/2"
                  style={{ borderColor: style.color, ['--node' as string]: style.color }}
                  aria-hidden
                />
                <div className={`pl-10 md:pl-0 ${left ? 'md:col-start-1 md:text-right' : 'md:col-start-2'}`}>
                  {clickable ? (
                    <button
                      onClick={() => openProject(item.project)}
                      className="w-full text-left md:[text-align:inherit]"
                      data-cursor="View"
                      aria-label={`${item.title}: show on the project road`}
                    >
                      {Card}
                    </button>
                  ) : (
                    Card
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      <style>{`@keyframes next-pulse { 0%,100% { box-shadow: 0 0 0 0 rgba(34,197,94,0.0), 0 20px 60px -30px rgba(0,0,0,.6); } 50% { box-shadow: 0 0 40px -6px rgba(34,197,94,0.55), 0 20px 60px -30px rgba(0,0,0,.6); } }`}</style>
    </section>
  );
}
