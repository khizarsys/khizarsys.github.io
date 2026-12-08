import { useState } from 'react';
import { iconUrl, type Skill } from '../../data/portfolio';

/**
 * Skill icon with graceful fallback: shows the Devicon SVG when it exists,
 * otherwise a styled monogram chip (e.g. "8086 Assembly" -> "ASM").
 */
export function SkillIcon({ skill, size = 22 }: { skill: Skill; size?: number }) {
  const [failed, setFailed] = useState(false);
  const url = iconUrl(skill.icon);
  if (url && !failed) {
    return (
      <img
        src={url}
        alt=""
        width={size}
        height={size}
        loading="lazy"
        draggable={false}
        onError={() => setFailed(true)}
        className={skill.icon && ['github', 'nextjs', 'express', 'unity'].includes(skill.icon) ? 'dark:invert' : ''}
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      className="grid shrink-0 place-items-center rounded-md bg-gradient-to-br from-cyan/30 to-violet/30 font-mono font-bold text-ink"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      aria-hidden
    >
      {monogram(skill.name)}
    </span>
  );
}

export function monogram(name: string) {
  if (/assembly/i.test(name)) return 'ASM';
  if (/openai/i.test(name)) return 'AI';
  const words = name.replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
  return (words.length > 1 ? words[0][0] + words[1][0] : name.slice(0, 2)).toUpperCase();
}
