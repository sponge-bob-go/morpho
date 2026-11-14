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
  useTilt(ref, 2);
  return (
    <div
      ref={ref}
      data-motion="instrument-panel"
      className={cn(
        'panel-glint relative z-10 w-full max-w-[470px] overflow-hidden rounded-[10px] bg-[#fcfcf5] text-[#26382c] shadow-[0_22px_45px_-25px_#2b3a2759]',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-4 border-b border-[#dbe1d3] px-4 py-[19px] text-xs text-[#283d2e] sm:px-[23px] sm:text-[13px]">
        <strong className="font-medium">{title}</strong>
        <span className="max-w-[115px] text-right text-[9px] leading-normal text-[#5c6c58] sm:max-w-[150px] sm:text-[10px]">
          {hint}
        </span>
      </div>
      {children}
    </div>
  );
}
