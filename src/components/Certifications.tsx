import { certifications, education } from '../data/portfolio';
import { AwardIcon, ExternalIcon } from './ui/Icons';
import { Reveal, SectionHeading } from './ui/Reveal';

/**
 * Certifications + education.
 * The grid auto-fits: one card stays a nicely sized feature card, and more
 * cards flow into columns automatically.
 */
export function Certifications() {
  const single = certifications.length === 1;
  return (
    <section id="certifications" className="section !pt-10" aria-labelledby="cert-title">
      <SectionHeading
        eyebrow="Credentials"
        title={
          <span id="cert-title">
            Certifications & <span className="text-gradient">education</span>
          </span>
        }
      />

      <div className={`grid gap-6 ${single ? 'md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]' : 'md:grid-cols-2 lg:grid-cols-3'}`}>
        {certifications.map((c, i) => {
          const aws = c.brand === 'aws';
          return (
            <Reveal key={c.title} delay={i * 0.08}>
              <article
                className="glass glow-border shine group relative h-full overflow-hidden p-7"
                style={aws ? { background: 'linear-gradient(135deg, rgba(35,47,62,0.75), rgba(255,153,0,0.08))' } : undefined}
              >
                {aws && (
                  <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-[#ff9900]/20 blur-3xl transition group-hover:bg-[#ff9900]/35" />
                )}
                <div className="flex items-start gap-5">
                  <div
                    className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border font-display text-lg font-bold"
                    style={
                      aws
                        ? { background: '#232f3e', borderColor: '#ff990066', color: '#ff9900', boxShadow: '0 0 30px -8px #ff9900' }
                        : undefined
                    }
                  >
                    {aws ? 'aws' : <AwardIcon size={26} />}
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] tracking-widest text-muted uppercase">Issued {c.issued}</p>
                    <h3 className="mt-1 font-display text-xl font-bold sm:text-2xl">{c.title}</h3>
                    <p className="mt-1 text-sm text-muted">{c.issuer}</p>
                  </div>
                </div>
                <a
                  href={c.link}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-7 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition hover:-translate-y-0.5"
                  style={aws ? { borderColor: '#ff990066', color: '#ffb547' } : undefined}
                >
                  Verify credential <ExternalIcon size={15} />
                </a>
              </article>
            </Reveal>
          );
        })}

        <Reveal delay={0.1}>
          <div className="glass glow-border h-full p-7">
            <p className="mb-5 font-mono text-[11px] tracking-widest text-muted uppercase">Education</p>
            <ol className="space-y-6">
              {education.map((e) => (
                <li key={e.degree} className="relative border-l border-line pl-5">
                  <span className="absolute top-1.5 -left-[5px] h-2.5 w-2.5 rounded-full bg-gradient-to-br from-cyan to-violet" />
                  <h3 className="font-display text-lg font-bold">{e.degree}</h3>
                  <p className="text-sm text-ink/80">{e.school}</p>
                  <p className="mt-0.5 font-mono text-xs text-cyan">{e.period}</p>
                  <p className="mt-2 text-sm text-muted">{e.focus}</p>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
