import type { ComponentPropsWithoutRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { useMagnet } from '../../hooks/useMagnet';
import { cn } from '../../lib/cn';

export function ButtonLink({ children, className, ...props }: ComponentPropsWithoutRef<'a'>) {
  const magnetic = useMagnet<HTMLAnchorElement>();
  return (
    <a
      {...props}
      {...magnetic}
      className={cn(
        'magnetic group inline-flex min-h-[54px] items-center justify-center gap-6 rounded-md bg-ink px-[23px] py-[15px] text-sm leading-snug font-medium text-[#fbfcf6] transition-[background,box-shadow] duration-300 hover:bg-[#3c5848] hover:shadow-[0_9px_20px_-13px_#17272088]',
        className,
      )}
    >
      {children}
      <ArrowRight
        aria-hidden="true"
        size={17}
        className="transition-transform duration-300 group-hover:translate-x-1"
      />
    </a>
  );
}

export function DemoLink({ children, className, ...props }: ComponentPropsWithoutRef<'button'>) {
  const magnetic = useMagnet<HTMLButtonElement>();
  return (
    <button
      data-explore
      type="button"
      {...props}
      {...magnetic}
      className={cn(
        'magnetic group mt-[23px] flex min-h-11 items-center gap-6 border-b border-[#7e927b] py-2.5 text-[13px] text-[#38513a]',
        className,
      )}
    >
      {children}
      <ArrowRight
        aria-hidden="true"
        size={17}
        className="transition-transform duration-300 group-hover:translate-x-1"
      />
    </button>
  );
}
