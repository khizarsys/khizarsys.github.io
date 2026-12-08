import { AnimatePresence, motion } from 'framer-motion';
import { Component, lazy, Suspense, useEffect, type ReactNode } from 'react';
import { useDeviceTier } from '../../hooks/useDeviceTier';
import { useInView } from '../../hooks/useInView';
import { useIsMobile } from '../../hooks/useMediaQuery';
import { useStore } from '../../store/useStore';
import { CubeIcon, GridIcon } from '../ui/Icons';
import { Reveal, SectionHeading } from '../ui/Reveal';
import { ProjectCards } from './ProjectCards';
import { ProjectList } from './ProjectList';
import { ProjectModal } from './ProjectModal';

const ProjectWorld = lazy(() => import('./ProjectWorld'));

/** If WebGL crashes for any reason, fall back to the list view. */
class WorldBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function WorldLoading() {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="flex items-center gap-3 font-mono text-xs tracking-widest text-muted uppercase">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-cyan border-t-transparent" />
        Building the city…
      </div>
    </div>
  );
}

/**
 * PROJECT CITY ROAD: the signature section.
 * Desktop: 3D night road with billboards + the cat mascot.
 * Mobile / low-end: a lighter scene, with a toggle to a 3D-tilt card list.
 * No WebGL: list view only.
 */
export function Projects() {
  const tier = useDeviceTier();
  const mobile = useIsMobile();
  const listView = useStore((s) => s.listView);
  const setListView = useStore((s) => s.setListView);
  const setWorldEnabled = useStore((s) => s.setWorldEnabled);
  const walking = useStore((s) => s.catWalking);
  const target = useStore((s) => s.catTarget);
  const setCursorLabel = useStore((s) => s.setCursorLabel);

  // Mount the canvas once it is near the viewport, pause it when off-screen.
  const [mountRef, nearView] = useInView<HTMLDivElement>({ rootMargin: '600px', once: true });
  const [activeRef, inView] = useInView<HTMLDivElement>({ rootMargin: '50px' });

  const webgl = tier !== 'none';
  const show3D = webgl && !listView;

  useEffect(() => {
    if (tier === 'none') setListView(true);
  }, [tier, setListView]);

  useEffect(() => {
    setWorldEnabled(show3D);
  }, [show3D, setWorldEnabled]);

  return (
    <section id="projects" className="relative py-24 md:py-32" aria-labelledby="projects-title">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Selected work"
          title={
            <span id="projects-title">
              Project <span className="text-gradient">City Road</span>
            </span>
          }
          sub="Pick a project and follow Byte, my developer cat, down the neon road. Click a billboard to open the full case study."
        />

        <Reveal className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">
            {show3D ? (walking ? 'Byte is on the way…' : target >= 0 ? 'Click the billboard to open it.' : 'Choose a project to start walking.') : 'All projects at a glance.'}
          </p>
          {webgl && (
            <div className="glass flex !rounded-full p-1" role="group" aria-label="Projects view">
              <button
                onClick={() => setListView(false)}
                className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  !listView ? 'bg-cyan text-[#04121a]' : 'text-muted hover:text-ink'
                }`}
                aria-pressed={!listView}
              >
                <CubeIcon size={14} /> 3D road
              </button>
              <button
                onClick={() => setListView(true)}
                className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  listView ? 'bg-cyan text-[#04121a]' : 'text-muted hover:text-ink'
                }`}
                aria-pressed={listView}
              >
                <GridIcon size={14} /> List view
              </button>
            </div>
          )}
        </Reveal>
      </div>

      <AnimatePresence mode="wait">
        {show3D ? (
          <motion.div
            key="world"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mx-auto max-w-[1400px] px-3 sm:px-6"
          >
            <div
              ref={(el) => {
                mountRef.current = el;
                activeRef.current = el;
              }}
              id="project-world"
              onPointerLeave={() => setCursorLabel(null)}
              className="glass glow-border relative h-[72svh] min-h-[460px] overflow-hidden !rounded-3xl md:h-[80vh]"
            >
              {nearView && (
                <WorldBoundary onError={() => setListView(true)}>
                  <Suspense fallback={<WorldLoading />}>
                    <ProjectWorld active={inView} lowTier={tier === 'low'} mobile={mobile} />
                  </Suspense>
                </WorldBoundary>
              )}
              {/* Overlay list (desktop) */}
              <div className="pointer-events-none absolute inset-x-3 top-3 hidden md:block">
                <div className="pointer-events-auto inline-block">
                  <ProjectList />
                </div>
              </div>
              <div className="pointer-events-none absolute right-4 bottom-4 hidden font-mono text-[10px] tracking-widest text-white/50 uppercase md:block">
                click a name or billboard
              </div>
            </div>
            {/* List below the scene on mobile */}
            <div className="mt-4 md:hidden">
              <ProjectList />
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mx-auto max-w-6xl px-5 sm:px-8"
          >
            <ProjectCards />
          </motion.div>
        )}
      </AnimatePresence>

      <ProjectModal />
    </section>
  );
}
