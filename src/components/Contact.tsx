import { lazy, Suspense, useState, type FormEvent } from 'react';
import { profile } from '../data/portfolio';
import { useDeviceTier } from '../hooks/useDeviceTier';
import { useInView } from '../hooks/useInView';
import { useStore } from '../store/useStore';
import { CopyIcon, GithubIcon, LinkedinIcon, MailIcon } from './ui/Icons';
import { Reveal } from './ui/Reveal';

const Laptop3D = lazy(() => import('./Laptop3D'));

type Field = 'name' | 'email' | 'message';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(v: Record<Field, string>) {
  const e: Partial<Record<Field, string>> = {};
  if (v.name.trim().length < 2) e.name = 'Please enter your name.';
  if (!EMAIL_RE.test(v.email.trim())) e.email = 'Please enter a valid email address.';
  if (v.message.trim().length < 10) e.message = 'Message should be at least 10 characters.';
  return e;
}

/**
 * Sends the form with EmailJS or Formspree (keys from .env). With no keys
 * configured it opens the visitor's mail app via a prefilled mailto: link.
 */
async function sendMessage(v: Record<Field, string>): Promise<'sent' | 'mailto'> {
  const env = import.meta.env;
  if (env.VITE_EMAILJS_SERVICE_ID && env.VITE_EMAILJS_TEMPLATE_ID && env.VITE_EMAILJS_PUBLIC_KEY) {
    const emailjs = (await import('@emailjs/browser')).default;
    await emailjs.send(
      env.VITE_EMAILJS_SERVICE_ID,
      env.VITE_EMAILJS_TEMPLATE_ID,
      { from_name: v.name, from_email: v.email, reply_to: v.email, message: v.message, to_email: profile.socials.email },
      { publicKey: env.VITE_EMAILJS_PUBLIC_KEY },
    );
    return 'sent';
  }
  if (env.VITE_FORMSPREE_ID) {
    const r = await fetch(`https://formspree.io/f/${env.VITE_FORMSPREE_ID}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(v),
    });
    if (!r.ok) throw new Error('Formspree error');
    return 'sent';
  }
  const subject = encodeURIComponent(`Portfolio contact from ${v.name}`);
  const body = encodeURIComponent(`${v.message}\n\n${v.name}\n${v.email}`);
  window.location.href = `mailto:${profile.socials.email}?subject=${subject}&body=${body}`;
  return 'mailto';
}

export function Contact() {
  const toast = useStore((s) => s.toast);
  const tier = useDeviceTier();
  const [values, setValues] = useState<Record<Field, string>>({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [status, setStatus] = useState<'idle' | 'sending'>('idle');
  const [laptopRef, laptopInView] = useInView<HTMLDivElement>({ rootMargin: '200px' });
  const [mountRef, mounted] = useInView<HTMLDivElement>({ rootMargin: '500px', once: true });

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.socials.email);
      toast('Email copied to clipboard');
    } catch {
      toast(profile.socials.email, 'info');
    }
  };

  const update = (f: Field, val: string) => {
    const next = { ...values, [f]: val };
    setValues(next);
    if (touched[f]) setErrors(validate(next));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    setTouched({ name: true, email: true, message: true });
    if (Object.keys(errs).length) {
      toast('Please fix the highlighted fields', 'error');
      return;
    }
    setStatus('sending');
    try {
      const result = await sendMessage(values);
      if (result === 'sent') {
        toast("Message sent! I'll get back to you soon.");
        setValues({ name: '', email: '', message: '' });
        setTouched({});
      } else toast('Opening your email app…', 'info');
    } catch {
      toast('Could not send right now. Please email me directly.', 'error');
    } finally {
      setStatus('idle');
    }
  };

  const fieldCls = (f: Field) =>
    `w-full rounded-xl border bg-white/[0.03] px-4 py-3 text-ink placeholder:text-muted/60 outline-none transition focus:bg-white/[0.06] focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--cyan)_25%,transparent)] ${
      touched[f] && errors[f] ? 'border-red-400/70' : 'border-line focus:border-cyan'
    }`;

  return (
    <section id="contact" className="section" aria-labelledby="contact-title">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div>
          <Reveal>
            <span className="eyebrow">Contact</span>
            <h2 id="contact-title" className="section-title">
              <span className="text-gradient">Let's connect and build something meaningful</span>
            </h2>
            <p className="mt-5 max-w-lg text-lg text-muted">
              Have a role, an internship, or an idea worth building? My inbox is always open.
            </p>
          </Reveal>

          <Reveal delay={0.1} className="mt-8">
            <button
              onClick={copyEmail}
              className="glass glow-border group flex w-full max-w-md items-center gap-4 p-4 text-left"
              data-cursor="Copy"
              aria-label={`Copy email address ${profile.socials.email}`}
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-cyan/25 to-violet/25 text-cyan">
                <MailIcon size={20} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-muted">Click to copy</span>
                <span className="block truncate font-display font-medium">{profile.socials.email}</span>
              </span>
              <CopyIcon size={18} className="text-muted transition group-hover:text-cyan" />
            </button>
            <div className="mt-5 flex gap-3">
              <a className="icon-btn" href={profile.socials.github} target="_blank" rel="noreferrer" aria-label="GitHub">
                <GithubIcon size={19} />
              </a>
              <a className="icon-btn" href={profile.socials.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <LinkedinIcon size={18} />
              </a>
            </div>
          </Reveal>

          {tier !== 'none' && (
            <div
              ref={(el) => {
                laptopRef.current = el;
                mountRef.current = el;
              }}
              className="relative mt-6 hidden h-72 sm:block"
              aria-hidden
            >
              {mounted && (
                <Suspense fallback={null}>
                  <Laptop3D active={laptopInView} />
                </Suspense>
              )}
            </div>
          )}
        </div>

        <Reveal delay={0.15}>
          <form onSubmit={submit} noValidate className="glass glow-border space-y-5 p-6 sm:p-8" aria-label="Contact form">
            {(
              [
                ['name', 'Name', 'text', 'Your name', 'name'],
                ['email', 'Email', 'email', 'you@example.com', 'email'],
              ] as const
            ).map(([f, label, type, ph, ac]) => (
              <div key={f}>
                <label htmlFor={`c-${f}`} className="mb-2 block text-sm font-medium">
                  {label}
                </label>
                <input
                  id={`c-${f}`}
                  type={type}
                  autoComplete={ac}
                  placeholder={ph}
                  value={values[f]}
                  onChange={(e) => update(f, e.target.value)}
                  onBlur={() => {
                    setTouched((t) => ({ ...t, [f]: true }));
                    setErrors(validate(values));
                  }}
                  aria-invalid={!!(touched[f] && errors[f])}
                  aria-describedby={`c-${f}-err`}
                  className={fieldCls(f)}
                />
                <p id={`c-${f}-err`} className="mt-1.5 min-h-[1rem] text-xs text-red-400">
                  {touched[f] && errors[f]}
                </p>
              </div>
            ))}
            <div>
              <label htmlFor="c-message" className="mb-2 block text-sm font-medium">
                Message
              </label>
              <textarea
                id="c-message"
                rows={5}
                placeholder="Tell me about your project or role…"
                value={values.message}
                onChange={(e) => update('message', e.target.value)}
                onBlur={() => {
                  setTouched((t) => ({ ...t, message: true }));
                  setErrors(validate(values));
                }}
                aria-invalid={!!(touched.message && errors.message)}
                aria-describedby="c-message-err"
                className={`${fieldCls('message')} resize-none`}
                data-lenis-prevent
              />
              <p id="c-message-err" className="mt-1.5 min-h-[1rem] text-xs text-red-400">
                {touched.message && errors.message}
              </p>
            </div>
            <button type="submit" className="btn btn-primary w-full" disabled={status === 'sending'}>
              {status === 'sending' ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#04121a] border-t-transparent" /> Sending…
                </>
              ) : (
                <>Send message</>
              )}
            </button>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
