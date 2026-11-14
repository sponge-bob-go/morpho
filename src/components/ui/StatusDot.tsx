import { cn } from '../../lib/cn';

export function StatusDot({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn('inline-block size-1.5 shrink-0 rounded-full bg-olive', className)}
    />
  );
}
