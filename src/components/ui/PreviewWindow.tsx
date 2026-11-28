import { useRef } from 'react';
import type { ReactNode } from 'react';
import { useTilt } from '../../hooks/useTilt';
import { cn } from '../../lib/cn';

export function PreviewWindow({
  title,
  hint,
  children,
  className,
}: {
  title: string;
  hint: string;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useTilt(ref, 3);
  return (
    <div
      ref={ref}
      data-motion="instrument-panel"
      className={cn(
        'panel-glint relative z-10 w-full max-w-[470px] overflow-hidden rounded-[20px] bg-[#fbf8f0]/95 text-[#24352a] shadow-[0_1px_0_#ffffff_inset,0_40px_80px_-40px_#1d2b2399,0_12px_24px_-16px_#1d2b2344] ring-1 ring-black/5 backdrop-blur',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-4 border-b border-black/[0.06] px-4 py-3.5 text-[13px] sm:px-5">
        <span className="flex items-center gap-3">
          <span className="flex gap-1.5" aria-hidden="true">
            <i className="size-2 rounded-full bg-black/10" />
            <i className="size-2 rounded-full bg-black/10" />
            <i className="size-2 rounded-full bg-black/10" />
          </span>
          <strong className="font-medium">{title}</strong>
        </span>
        <span className="max-w-[140px] text-right text-[10.5px] leading-snug text-black/45">
          {hint}
        </span>
      </div>
      {children}
    </div>
  );
}
