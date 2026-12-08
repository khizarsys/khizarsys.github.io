import { projects } from '../../data/portfolio';
import { scrollIntoViewCentered } from '../../hooks/useLenis';
import { useStore } from '../../store/useStore';

/**
 * Glass panel listing the projects. Clicking a name sends the cat walking
 * to that billboard. Fully keyboard accessible (buttons, arrow keys).
 */
export function ProjectList() {
  const goToProject = useStore((s) => s.goToProject);
  const openModal = useStore((s) => s.openModal);
  const target = useStore((s) => s.catTarget);
  const walking = useStore((s) => s.catWalking);
  const active = useStore((s) => s.activeBillboard);

  const onKey = (e: React.KeyboardEvent<HTMLUListElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('button[data-project]'));
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    const next = e.key === 'ArrowDown' ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
    items[next]?.focus();
  };

  return (
    <nav className="glass w-full p-3 sm:p-4 md:w-72" aria-label="Projects on the road">
      <p className="mb-2 px-2 font-mono text-[10px] tracking-[0.3em] text-muted uppercase">Project city road</p>
      <ul className="space-y-1" onKeyDown={onKey}>
        {projects.map((p, i) => {
          const isTarget = target === i;
          const here = active === i;
          return (
            <li key={p.slug}>
              <button
                data-project
                onClick={() => {
                  goToProject(i);
                  // Bring the road into view so the walk can be watched.
                  if (useStore.getState().worldEnabled) scrollIntoViewCentered('project-world');
                }}
                className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                  isTarget ? 'bg-white/8 text-ink' : 'text-muted hover:bg-white/5 hover:text-ink'
                }`}
                aria-current={isTarget ? 'true' : undefined}
              >
                <span
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border font-mono text-xs transition"
                  style={{
                    borderColor: isTarget ? p.accent : 'var(--line)',
                    color: isTarget ? p.accent : undefined,
                    boxShadow: isTarget ? `0 0 14px -2px ${p.accent}` : undefined,
                  }}
                >
                  0{i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block truncate font-display text-sm font-medium ${p.theme === 'terminal' && isTarget ? 'terminal-glow' : ''}`}>
                    {p.shortName}
                  </span>
                  <span className="block truncate text-[11px] text-muted">{p.category}</span>
                </span>
                {isTarget && walking && <span className="text-[10px] text-cyan">walking…</span>}
              </button>
              {here && !walking && (
                <button
                  onClick={() => openModal(i)}
                  className="mt-1 mb-1 ml-12 text-xs font-medium text-cyan underline-offset-4 hover:underline"
                >
                  Open project details →
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
