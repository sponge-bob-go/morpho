import type { ComponentPropsWithoutRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useMagnet } from '../../hooks/useMagnet';
import { cn } from '../../lib/cn';

/** Primary call to action: ink pill with a pollen orb that warms up under the cursor. */
export function ButtonLink({ children, className, ...props }: ComponentPropsWithoutRef<'a'>) {
  const magnetic = useMagnet<HTMLAnchorElement>();
  return (
    <a {...props} {...magnetic} className={cn('magnetic btn-primary', className)}>
      {children}
      <span className="btn-orb" aria-hidden="true">
        <ArrowUpRight size={18} />
      </span>
    </a>
  );
}

export function GlassLink({ children, className, ...props }: ComponentPropsWithoutRef<'a'>) {
  const magnetic = useMagnet<HTMLAnchorElement>();
  return (
    <a {...props} {...magnetic} className={cn('magnetic btn-glass', className)}>
      {children}
    </a>
  );
}

/** Secondary action inside feature cards. */
export function DemoLink({ children, className, ...props }: ComponentPropsWithoutRef<'button'>) {
  return (
    <button
      data-explore
      type="button"
      {...props}
      className={cn(
        'group mt-8 inline-flex min-h-11 items-center gap-3 rounded-full border border-current/20 py-2 pr-2 pl-5 text-[14px] font-medium transition-colors hover:border-current/45',
        className,
      )}
    >
      {children}
      <span
        aria-hidden="true"
        className="grid size-8 place-items-center rounded-full bg-current/10 transition-transform duration-500 ease-(--ease-morpho) group-hover:translate-x-0.5"
      >
        <span className="pollen-dot" />
      </span>
    </button>
  );
}
