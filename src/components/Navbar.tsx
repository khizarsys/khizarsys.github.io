import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { HAS_RESUME, navLinks, profile } from '../data/portfolio';
import { scrollToId } from '../hooks/useLenis';
import { useStore } from '../store/useStore';
import { DownloadIcon, MoonIcon, SoundIcon, SunIcon } from './ui/Icons';

/**
 * Glass navbar. Hides while scrolling down, reappears when scrolling up.
 * Highlights the section currently in view. Animated full-screen mobile menu.
 */
export function Navbar() {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('home');
  const theme = useStore((s) => s.theme);
  const toggleTheme = useStore((s) => s.toggleTheme);
  const sound = useStore((s) => s.sound);
  const toggleSound = useStore((s) => s.toggleSound);
  const modalOpen = useStore((s) => s.modalProject !== null);

  // Hide on scroll down / show on scroll up
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 160);
        last = y;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Active section tracking
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    navLinks.forEach((l) => {
      const el = document.getElementById(l.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  // Lock page scroll while the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    setTimeout(() => scrollToId(id), open ? 250 : 0);
  };

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6"
        animate={{ y: (hidden && !open) || modalOpen ? '-120%' : '0%' }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        <nav
          className={`mx-auto flex max-w-6xl items-center justify-between rounded-2xl px-4 py-2.5 transition-all duration-500 ${
            scrolled || open ? 'glass' : 'border border-transparent'
          }`}
          aria-label="Main"
        >
          <button
            onClick={() => go('home')}
            className="group flex items-center gap-2 font-display text-lg font-bold"
            aria-label={`${profile.name}, back to top`}
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl border border-cyan/40 bg-gradient-to-br from-cyan/20 to-violet/20 text-sm transition group-hover:shadow-[0_0_20px_-4px_var(--cyan)]">
              {profile.initials}
            </span>
            <span className="hidden text-ink/90 sm:inline">{profile.firstName}</span>
          </button>

          <ul className="hidden items-center gap-1 lg:flex">
            {navLinks.map((l) => (
              <li key={l.id}>
                <button
                  onClick={() => go(l.id)}
                  className={`relative rounded-full px-4 py-2 text-sm transition ${
                    active === l.id ? 'text-ink' : 'text-muted hover:text-ink'
                  }`}
                  aria-current={active === l.id ? 'true' : undefined}
                >
                  {active === l.id && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 -z-10 rounded-full border border-line bg-white/5"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  {l.label}
                </button>
              </li>
            ))}
            {HAS_RESUME && (
              <li>
                <a href={profile.resume} download className="rounded-full px-4 py-2 text-sm text-muted transition hover:text-ink">
                  Resume
                </a>
              </li>
            )}
          </ul>

          <div className="flex items-center gap-2">
            <button
              className="icon-btn !h-9 !w-9"
              onClick={toggleSound}
              aria-label={sound ? 'Turn ambient sound off' : 'Turn ambient sound on'}
              aria-pressed={sound}
            >
              <SoundIcon size={17} on={sound} />
            </button>
            <button
              className="icon-btn !h-9 !w-9"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {theme === 'dark' ? <SunIcon size={17} /> : <MoonIcon size={17} />}
            </button>
            {HAS_RESUME && (
              <a href={profile.resume} download className="btn btn-primary hidden !px-4 !py-2 md:inline-flex lg:hidden">
                <DownloadIcon size={15} /> Resume
              </a>
            )}
            {/* Burger */}
            <button
              className="icon-btn !h-9 !w-9 lg:hidden"
              onClick={() => setOpen((o) => !o)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              <span className="relative block h-3 w-4">
                <span
                  className={`absolute left-0 h-[1.5px] w-4 bg-current transition-all duration-300 ${open ? 'top-1.5 rotate-45' : 'top-0'}`}
                />
                <span
                  className={`absolute left-0 top-1.5 h-[1.5px] w-4 bg-current transition-opacity ${open ? 'opacity-0' : ''}`}
                />
                <span
                  className={`absolute left-0 h-[1.5px] w-4 bg-current transition-all duration-300 ${open ? 'top-1.5 -rotate-45' : 'top-3'}`}
                />
              </span>
            </button>
          </div>
        </nav>
      </motion.header>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 z-40 flex flex-col justify-center bg-bg/95 px-8 backdrop-blur-xl lg:hidden"
            initial={{ clipPath: 'circle(0% at 100% 0%)' }}
            animate={{ clipPath: 'circle(150% at 100% 0%)' }}
            exit={{ clipPath: 'circle(0% at 100% 0%)' }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          >
            <ul className="space-y-2">
              {navLinks.map((l, i) => (
                <motion.li
                  key={l.id}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 + i * 0.06 }}
                >
                  <button
                    onClick={() => go(l.id)}
                    className="font-display text-4xl font-bold text-ink/90 transition hover:text-cyan"
                  >
                    <span className="mr-3 font-mono text-sm text-cyan">0{i + 1}</span>
                    {l.label}
                  </button>
                </motion.li>
              ))}
              {HAS_RESUME && (
                <motion.li initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
                  <a href={profile.resume} download className="btn btn-primary mt-6">
                    <DownloadIcon size={16} /> Download Resume
                  </a>
                </motion.li>
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
