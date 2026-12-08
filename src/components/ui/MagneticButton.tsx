import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { useMagnetic } from '../../hooks/useMagnetic';
import { useIsTouch, useReducedMotion } from '../../hooks/useMediaQuery';

/** Anchor-styled button with a magnetic hover pull. */
export function MagneticButton({
  children,
  variant = 'primary',
  className = '',
  ...rest
}: { children: ReactNode; variant?: 'primary' | 'ghost' } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const touch = useIsTouch();
  const reduce = useReducedMotion();
  const ref = useMagnetic<HTMLAnchorElement>(0.3, !touch && !reduce);
  return (
    <a
      ref={ref}
      className={`btn ${variant === 'primary' ? 'btn-primary' : 'btn-ghost'} ${className}`}
      style={{ transition: 'transform 0.35s cubic-bezier(.2,.8,.2,1), box-shadow .3s, border-color .3s' }}
      {...rest}
    >
      {children}
    </a>
  );
}
