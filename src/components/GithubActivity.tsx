import { useEffect, useState } from 'react';
import { profile, projects } from '../data/portfolio';
import { GithubIcon } from './ui/Icons';
import { Reveal, SectionHeading } from './ui/Reveal';

interface GhUser {
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
  avatar_url?: string;
}

/** Shown when the API is rate-limited / offline. */
const FALLBACK: GhUser = { public_repos: 10, followers: 0, following: 0, created_at: '2024-01-01T00:00:00Z' };
const CACHE_KEY = 'kh-gh-user';

/**
 * Live GitHub stats from api.github.com (cached for 30 min in
 * sessionStorage) with a graceful fallback.
 */
export function GithubActivity() {
  const [user, setUser] = useState<GhUser | null>(null);
  const [live, setLive] = useState(true);

  useEffect(() => {
    try {
      const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) ?? 'null');
      if (cached && Date.now() - cached.t < 30 * 60 * 1000) {
        setUser(cached.data);
        return;
      }
    } catch {
      /* ignore */
    }
    const ctl = new AbortController();
    fetch(`https://api.github.com/users/${profile.githubUser}`, { signal: ctl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: GhUser) => {
        setUser(data);
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), data }));
      })
      .catch((e) => {
        if (e.name === 'AbortError') return;
        setUser(FALLBACK);
        setLive(false);
      });
    return () => ctl.abort();
  }, []);

  const since = user ? new Date(user.created_at).getFullYear() : '…';
  const items = [
    { label: 'Public repos', value: user ? `${user.public_repos}${live ? '' : '+'}` : '…' },
    { label: 'Followers', value: user ? (live ? user.followers : '-') : '…' },
    { label: 'Featured projects', value: projects.length },
    { label: 'On GitHub since', value: since },
  ];

  return (
    <section id="github" className="section !pt-10" aria-labelledby="gh-title">
      <SectionHeading
        eyebrow="Open source"
        title={
          <span id="gh-title">
            GitHub <span className="text-gradient">activity</span>
          </span>
        }
      />
      <Reveal>
        <div className="glass glow-border relative overflow-hidden p-6 sm:p-8">
          <div className="pointer-events-none absolute -bottom-24 -left-10 h-60 w-60 rounded-full bg-violet/20 blur-3xl" />
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="flex items-center gap-4">
              <span className="grid h-14 w-14 place-items-center rounded-2xl border border-line bg-white/5">
                <GithubIcon size={28} />
              </span>
              <div>
                <p className="font-display text-xl font-bold">@{profile.githubUser}</p>
                <p className="flex items-center gap-2 text-sm text-muted">
                  <span className={live ? 'pulse-dot !h-2 !w-2' : 'h-2 w-2 rounded-full bg-amber-400'} />
                  {live ? 'Live from the GitHub API' : 'GitHub API unavailable, showing cached values'}
                </p>
              </div>
            </div>
            <a className="btn btn-primary" href={profile.socials.github} target="_blank" rel="noreferrer">
              <GithubIcon size={16} /> View GitHub
            </a>
          </div>

          <dl className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            {items.map((it) => (
              <div key={it.label} className="rounded-2xl border border-line bg-white/[0.03] p-5">
                <dt className="text-xs text-muted">{it.label}</dt>
                <dd className="mt-1 font-display text-3xl font-bold text-gradient tabular-nums">{it.value}</dd>
              </div>
            ))}
          </dl>

          <ul className="mt-6 flex flex-wrap gap-2">
            {projects.map((p) =>
              p.links.github ? (
                <li key={p.slug}>
                  <a className="chip !text-xs" href={p.links.github} target="_blank" rel="noreferrer">
                    <span className="h-2 w-2 rounded-full" style={{ background: p.accent }} />
                    {p.links.github.split('/').pop()}
                  </a>
                </li>
              ) : null,
            )}
          </ul>
        </div>
      </Reveal>
    </section>
  );
}
