import { cn } from '../../lib/cn';

export function Wordmark({ className, href = '#main' }: { className?: string; href?: string }) {
  return (
    <a
      href={href}
      aria-label="Morpho"
      className={cn(
        'group inline-flex items-baseline font-sans leading-none font-[550] tracking-[-0.055em]',
        className,
      )}
    >
      morpho
      <span className="ml-[0.08em] inline-block size-[0.2em] rounded-full bg-pollen shadow-[0_0_12px_2px_#f4c36288] transition-transform duration-500 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-1" />
    </a>
  );
}
