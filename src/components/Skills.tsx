import { motion } from 'framer-motion';
import { useMemo } from 'react';
import { skillGroups } from '../data/portfolio';
import { SkillSphere } from './SkillSphere';
import { Reveal, SectionHeading } from './ui/Reveal';
import { SkillIcon } from './ui/SkillIcon';

export function Skills() {
  const all = useMemo(() => skillGroups.flatMap((g) => g.skills), []);
  return (
    <section id="skills" className="section" aria-labelledby="skills-title">
      <SectionHeading
        eyebrow="Toolbox"
        title={
          <span id="skills-title">
            Skills & <span className="text-gradient">technologies</span>
          </span>
        }
        sub="From registers to REST APIs and AI agents: the stack I use to ship real products. Drag the sphere to spin it."
      />

      <div className="grid items-start gap-12 lg:grid-cols-2">
        <Reveal className="lg:sticky lg:top-28">
          <SkillSphere skills={all} />
        </Reveal>

        <div className="grid gap-4 sm:grid-cols-2">
          {skillGroups.map((g, gi) => (
            <Reveal key={g.title} delay={gi * 0.05} className={`glass glow-border p-5 ${g.skills.length > 6 ? 'sm:col-span-2' : ''}`}>
              <h3 className="mb-3 flex items-center justify-between font-display text-sm font-medium tracking-wide text-ink">
                {g.title}
                <span className="font-mono text-xs text-muted">{String(g.skills.length).padStart(2, '0')}</span>
              </h3>
              <ul className="flex flex-wrap gap-2">
                {g.skills.map((s, i) => (
                  <motion.li
                    key={s.name}
                    className="chip !py-1 !text-xs"
                    initial={{ opacity: 0, scale: 0.85 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 + i * 0.03 }}
                  >
                    <SkillIcon skill={s} size={16} />
                    {s.name}
                  </motion.li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
