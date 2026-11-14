import { cn } from '../../lib/cn';

export function Wordmark({ className }: { className?: string }) {
  return (
    <a
      href="#main"
      aria-label="Morpho"
      className={cn(
        'group inline-flex items-baseline font-sans text-[39px] leading-none font-medium tracking-[-.04em]',
        className,
      )}
    >
      morpho
      <span className="ml-1 inline-block size-[7px] rounded-full bg-blue transition-transform duration-500 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-1" />
    </a>
  );
}
