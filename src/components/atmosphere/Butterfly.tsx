import { forwardRef } from 'react';
import { artwork } from '../../lib/assets';
import { cn } from '../../lib/cn';

/**
 * The original Morpho illustration, split along the body into two wing layers.
 * Each wing rotates around the body axis in 3D, so the painting itself flaps —
 * no procedural model, no redrawn artwork.
 */
export const Butterfly = forwardRef<HTMLDivElement, { className?: string; label?: string }>(
  function Butterfly({ className, label }, ref) {
    return (
      <div
        ref={ref}
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        className={cn('butterfly', className)}
      >
        <img
          data-wing="left"
          className="wing-left"
          src={artwork.wingLeft}
          alt=""
          width={420}
          height={720}
          decoding="async"
        />
        <img
          data-wing="right"
          className="wing-right"
          src={artwork.wingRight}
          alt=""
          width={420}
          height={720}
          decoding="async"
        />
        <img className="wing-body" src={artwork.body} alt="" width={59} height={720} />
      </div>
    );
  },
);
