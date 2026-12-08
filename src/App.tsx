import { About } from './components/About';
import { Certifications } from './components/Certifications';
import { Contact } from './components/Contact';
import { Cursor } from './components/Cursor';
import { Footer } from './components/Footer';
import { GithubActivity } from './components/GithubActivity';
import { Hero } from './components/Hero';
import { Journey } from './components/Journey';
import { Loader } from './components/Loader';
import { Navbar } from './components/Navbar';
import { Projects } from './components/Projects';
import { ScrollProgress } from './components/ScrollProgress';
import { Skills } from './components/Skills';
import { Toaster } from './components/ui/Toaster';
import { useAmbientSound } from './hooks/useAmbientSound';
import { useLenis } from './hooks/useLenis';
import { useReducedMotion } from './hooks/useMediaQuery';
import { useStore } from './store/useStore';

export default function App() {
  const reduce = useReducedMotion();
  const sound = useStore((s) => s.sound);
  useLenis(!reduce);
  useAmbientSound(sound);

  return (
    <>
      <a
        href="#main"
        className="fixed top-2 left-2 z-[300] -translate-y-20 rounded-lg bg-cyan px-4 py-2 text-sm font-medium text-[#04121a] focus:translate-y-0"
      >
        Skip to content
      </a>
      <Loader />
      <ScrollProgress />
      <Cursor />
      <Navbar />
      <main id="main">
        <Hero />
        <About />
        <Skills />
        <Journey />
        <Projects />
        <Certifications />
        <GithubActivity />
        <Contact />
      </main>
      <Footer />
      <Toaster />
      <div className="grain" aria-hidden />
    </>
  );
}
