import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '../../lib/cn';

export function TextLink({ className, ...props }: ComponentPropsWithoutRef<'a'>) {
  return (
    <a
      className={cn(
        'link-underline relative inline-flex min-h-11 items-center py-1.5 text-sm',
        className,
      )}
      {...props}
    />
  );
}
