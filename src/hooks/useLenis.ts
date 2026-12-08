import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let lenisInstance: Lenis | null = null;

/** Smooth-scroll to a section id (falls back to native scroll). */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenisInstance) lenisInstance.scrollTo(el, { offset: id === 'home' ? 0 : -72, duration: 1.4 });
  else el.scrollIntoView({ behavior: 'smooth' });
}

/**
 * Bring an element fully into view, centred vertically (below the navbar).
 * Does nothing if it is already completely visible.
 */
export function scrollIntoViewCentered(id: string, duration = 1.1) {
  const el = document.getElementById(id);
  if (!el) return;
  const nav = 72;
  const r = el.getBoundingClientRect();
  const vh = window.innerHeight;
  if (r.top >= nav - 4 && r.bottom <= vh + 4) return;
  const offset = r.height + nav >= vh ? -nav : -Math.max(nav, (vh - r.height) / 2 + nav / 2);
  if (lenisInstance) lenisInstance.scrollTo(el, { offset, duration });
  else window.scrollTo({ top: window.scrollY + r.top + offset, behavior: 'smooth' });
}

/** Pause/resume smooth scrolling (used while the modal is open). */
export function setScrollLocked(locked: boolean) {
  if (lenisInstance) {
    if (locked) lenisInstance.stop();
    else lenisInstance.start();
  }
  document.documentElement.style.overflow = locked ? 'hidden' : '';
}

/**
 * Lenis smooth scroll wired into GSAP's ticker so ScrollTrigger animations
 * stay in sync. Skipped entirely when the user prefers reduced motion.
 */
export function useLenis(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 1 });
    lenisInstance = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisInstance = null;
    };
  }, [enabled]);
}
