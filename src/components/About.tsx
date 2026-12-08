import { animate, motion, useInView, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { education, profile, stats } from '../data/portfolio';
import { ProfilePhoto } from './ProfilePhoto';
import { PinIcon } from './ui/Icons';
import { Reveal, SectionHeading } from './ui/Reveal';

/** Number that counts up the first time it scrolls into view. */
function Counter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (reduce) return setN(value);
    const ctl = animate(0, value, { duration: 1.6, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => ctl.stop();
  }, [inView, value, reduce]);
  return (
    <span ref={ref} className="tabular-nums">
      {n}
      {suffix}
    </span>
  );
}

/** About text revealed word by word. */
function WordReveal({ text }: { text: string }) {
  const words = text.split(' ');
  return (
    <motion.p
      className="text-lg leading-relaxed text-ink/85 md:text-xl"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ staggerChildren: 0.018 }}
    >
      {words.map((w, i) => (
        <motion.span
          key={i}
          className="inline-block"
          variants={{
            hidden: { opacity: 0.08, y: 6, filter: 'blur(4px)' },
            show: { opacity: 1, y: 0, filter: 'blur(0px)' },
          }}
          transition={{ duration: 0.5 }}
        >
          {w}&nbsp;
        </motion.span>
      ))}
    </motion.p>
  );
}

export function About() {
  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <SectionHeading
        eyebrow="About me"
        title={
          <span id="about-title">
            Engineer by training, <span className="text-gradient">builder by heart.</span>
          </span>
        }
      />

      <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <Reveal>
          <ProfilePhoto />
        </Reveal>

        <div>
          <WordReveal text={profile.about} />

          <Reveal delay={0.1} className="mt-6 flex flex-wrap items-center gap-3 text-sm text-muted">
            <span className="inline-flex items-center gap-2">
              <PinIcon size={16} className="text-cyan" /> {profile.location}
            </span>
            <span className="hidden h-1 w-1 rounded-full bg-muted sm:block" />
            <span>{education[0].school.split(',')[0]}</span>
          </Reveal>

          <Reveal delay={0.15} className="mt-8">
            <h3 className="mb-3 font-mono text-xs tracking-[0.25em] text-muted uppercase">Areas of interest</h3>
            <ul className="flex flex-wrap gap-2">
              {profile.interests.map((i) => (
                <li key={i} className="chip">
                  <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-cyan to-violet" />
                  {i}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.2} className="glass glow-border mt-8 flex items-start gap-3 p-4 text-sm">
            <span className="pulse-dot mt-1.5 shrink-0" aria-hidden />
            <p>
              <strong className="font-display text-ink">Open to:</strong>{' '}
              <span className="text-muted">{profile.openTo}.</span>
            </p>
          </Reveal>
        </div>
      </div>

      {/* Counters */}
      <ul className="mt-20 grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((s, i) => (
          <Reveal as="li" key={s.label} delay={i * 0.08} className="glass glow-border shine p-6 text-center">
            <div className="font-display text-4xl font-bold text-gradient md:text-5xl">
              <Counter value={s.value} suffix={s.suffix} />
            </div>
            <div className="mt-2 text-sm text-muted">{s.label}</div>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
