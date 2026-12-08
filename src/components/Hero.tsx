import { motion } from 'framer-motion';
import { lazy, Suspense, useEffect, useState } from 'react';
import { HAS_RESUME, profile } from '../data/portfolio';
import { useDeviceTier } from '../hooks/useDeviceTier';
import { useInView } from '../hooks/useInView';
import { scrollToId } from '../hooks/useLenis';
import { useIsMobile, useReducedMotion } from '../hooks/useMediaQuery';
import { useStore } from '../store/useStore';
import { ArrowRight, DownloadIcon, GithubIcon, LinkedinIcon, MailIcon } from './ui/Icons';
import { MagneticButton } from './ui/MagneticButton';

const HeroScene = lazy(() => import('./HeroScene'));

/** Cycles through roles with a typing / deleting effect. */
function Typewriter({ words }: { words: string[] }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [text, setText] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const word = words[i % words.length];
    if (reduce) {
      setText(word);
      const t = setTimeout(() => setI((n) => n + 1), 2200);
      return () => clearTimeout(t);
    }
    let delay = deleting ? 38 : 75;
    if (!deleting && text === word) delay = 1600;
    if (deleting && text === '') delay = 300;
    const t = setTimeout(() => {
      if (!deleting && text === word) setDeleting(true);
      else if (deleting && text === '') {
        setDeleting(false);
        setI((n) => n + 1);
      } else setText(word.slice(0, text.length + (deleting ? -1 : 1)));
    }, delay);
    return () => clearTimeout(t);
  }, [text, deleting, i, words, reduce]);

  return (
    <span aria-live="polite" aria-atomic>
      <span className="text-gradient">{text}</span>
      <span className="caret" aria-hidden />
    </span>
  );
}

export function Hero() {
  const loaded = useStore((s) => s.loaded);
  const mobile = useIsMobile();
  const tier = useDeviceTier();
  const [ref, inView] = useInView<HTMLElement>({ rootMargin: '100px' });
  const letters = profile.name.split('');

  return (
    <section ref={ref} id="home" className="relative flex min-h-[100svh] items-center overflow-hidden" aria-label="Introduction">
      {/* 3D background */}
      <div className="absolute inset-0 -z-0" aria-hidden>
        {tier !== 'none' && (
          <Suspense fallback={null}>
            <HeroScene active={inView} mobile={mobile} lowTier={tier === 'low'} />
          </Suspense>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-bg to-transparent" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pt-28 pb-20 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={loaded ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="glass mb-7 inline-flex items-center gap-3 !rounded-full px-4 py-2 text-sm"
        >
          <span className="pulse-dot" aria-hidden />
          <span className="text-ink/90">Open to opportunities</span>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={loaded ? { opacity: 1 } : {}}
          transition={{ delay: 0.3 }}
          className="mb-3 font-mono text-sm tracking-[0.25em] text-muted uppercase"
        >
          Hi, I'm
        </motion.p>

        <h1
          className="glitch font-display text-[clamp(3rem,11vw,8.5rem)] leading-[0.92] font-bold tracking-tight"
          data-text={profile.name}
          aria-label={profile.name}
        >
          {letters.map((ch, i) => (
            <motion.span
              key={i}
              aria-hidden
              className="inline-block text-gradient"
              initial={{ opacity: 0, y: '0.6em', rotateX: -80, filter: 'blur(8px)' }}
              animate={loaded ? { opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)' } : {}}
              transition={{ delay: 0.4 + i * 0.045, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            >
              {ch === ' ' ? ' ' : ch}
            </motion.span>
          ))}
        </h1>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={loaded ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 1.1, duration: 0.8 }}
        >
          <p className="mt-6 min-h-[2.2em] font-display text-2xl font-medium sm:text-3xl md:text-4xl">
            <Typewriter words={profile.roles} />
          </p>
          <p className="mt-4 max-w-xl text-lg text-muted">{profile.tagline}</p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <MagneticButton
              href="#projects"
              onClick={(e) => {
                e.preventDefault();
                scrollToId('projects');
              }}
            >
              Explore My Work <ArrowRight size={16} />
            </MagneticButton>
            {HAS_RESUME && (
              <MagneticButton href={profile.resume} download variant="ghost">
                <DownloadIcon size={16} /> Download Resume
              </MagneticButton>
            )}
          </div>

          <div className="mt-10 flex items-center gap-3">
            <a className="icon-btn" href={profile.socials.github} target="_blank" rel="noreferrer" aria-label="GitHub profile">
              <GithubIcon size={19} />
            </a>
            <a className="icon-btn" href={profile.socials.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn profile">
              <LinkedinIcon size={18} />
            </a>
            <a className="icon-btn" href={`mailto:${profile.socials.email}`} aria-label="Send an email">
              <MailIcon size={19} />
            </a>
          </div>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={loaded ? { opacity: 1 } : {}}
        transition={{ delay: 1.8 }}
        onClick={() => scrollToId('about')}
        className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-xs tracking-[0.3em] text-muted uppercase"
        aria-label="Scroll to About section"
      >
        <span className="relative h-10 w-6 rounded-full border border-line">
          <motion.span
            className="absolute left-1/2 top-2 h-2 w-1 -translate-x-1/2 rounded-full bg-cyan"
            animate={{ y: [0, 14, 0], opacity: [1, 0.2, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        </span>
        Scroll
      </motion.button>
    </section>
  );
}
