import { profile } from '../data/portfolio';
import { scrollToId } from '../hooks/useLenis';
import { ArrowUp, GithubIcon, LinkedinIcon, MailIcon } from './ui/Icons';

export function Footer() {
  return (
    <footer className="relative border-t border-line">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan to-transparent opacity-60" />
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-5 py-10 sm:flex-row sm:px-8">
        <div className="text-center sm:text-left">
          <p className="font-display font-bold">© {new Date().getFullYear()} {profile.name}</p>
          <p className="mt-1 text-sm text-muted">Built with React & Three.js</p>
        </div>
        <div className="flex items-center gap-3">
          <a className="icon-btn" href={profile.socials.github} target="_blank" rel="noreferrer" aria-label="GitHub">
            <GithubIcon size={18} />
          </a>
          <a className="icon-btn" href={profile.socials.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
            <LinkedinIcon size={17} />
          </a>
          <a className="icon-btn" href={`mailto:${profile.socials.email}`} aria-label="Email">
            <MailIcon size={18} />
          </a>
          <button className="icon-btn ml-2 !border-cyan/50" onClick={() => scrollToId('home')} aria-label="Back to top">
            <ArrowUp size={18} />
          </button>
        </div>
      </div>
    </footer>
  );
}
