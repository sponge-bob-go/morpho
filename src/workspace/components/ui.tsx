import type { ReactNode } from 'react';
import { Sparkles } from 'lucide-react';
import type { Priority, Status, Verdict } from '../data';
import { statusMeta } from '../data';
import { cn } from '../../lib/cn';

/** Linear-style status glyph: an empty ring fills up as the research moves forward. */
export function StatusIcon({ status, size = 14 }: { status: Status; size?: number }) {
  const color = statusMeta[status].color;
  const fill = { new: 0, investigating: 0.5, validating: 0.75, monitoring: 1, archived: 0 }[status];
  const r = 5;
  const circumference = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" aria-hidden="true" className="shrink-0">
      <circle
        cx={7}
        cy={7}
        r={6}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeDasharray={status === 'new' ? '2 2' : undefined}
      />
      {fill > 0 && fill < 1 && (
        <circle
          cx={7}
          cy={7}
          r={r / 2}
          fill="none"
          stroke={color}
          strokeWidth={r}
          strokeDasharray={`${(circumference / 2) * fill} ${circumference}`}
          transform="rotate(-90 7 7)"
        />
      )}
      {fill === 1 && (
        <>
          <circle cx={7} cy={7} r={6} fill={color} />
          <path
            d="M4.4 7.2 6.2 9l3.4-3.6"
            fill="none"
            stroke="#0a0e0c"
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      {status === 'archived' && (
        <path d="M5 5l4 4M9 5 5 9" stroke={color} strokeWidth={1.4} strokeLinecap="round" />
      )}
    </svg>
  );
}

export function PriorityIcon({ priority }: { priority: Priority }) {
  if (priority === 4)
    return (
      <span
        aria-hidden="true"
        className="grid size-[14px] shrink-0 place-items-center rounded-[3px] bg-[#ef8a7a] text-[10px] leading-none font-bold text-app"
      >
        !
      </span>
    );
  return (
    <svg width={14} height={14} viewBox="0 0 14 14" aria-hidden="true" className="shrink-0">
      {[0, 1, 2].map((bar) => (
        <rect
          key={bar}
          x={2 + bar * 4}
          y={10 - bar * 3}
          width={2.6}
          height={2 + bar * 3}
          rx={0.8}
          fill={priority === 0 ? '#ffffff26' : bar < priority ? '#c8d0c9' : '#ffffff26'}
        />
      ))}
    </svg>
  );
}

export function TokenMark({
  token,
  hue,
  size = 'sm',
}: {
  token: string;
  hue: string;
  size?: 'sm' | 'lg';
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid shrink-0 place-items-center rounded-full font-semibold text-app',
        size === 'sm' ? 'size-[16px] text-[9px]' : 'size-9 text-[14px]',
      )}
      style={{ background: hue, boxShadow: size === 'lg' ? `0 0 24px -4px ${hue}` : undefined }}
    >
      {token[0]}
    </span>
  );
}

export function Owner({ owner }: { owner: 'you' | 'agent' }) {
  return owner === 'agent' ? (
    <span
      title="Агент"
      className="grid size-[18px] shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#f4c362,#8cc0ff)] text-app"
    >
      <Sparkles size={10} aria-hidden="true" />
      <span className="sr-only">Агент</span>
    </span>
  ) : (
    <span
      title="Вы"
      className="grid size-[18px] shrink-0 place-items-center rounded-full bg-[#2b3a32] text-[9px] font-semibold text-app-ink"
    >
      В<span className="sr-only">ы</span>
    </span>
  );
}

export function VerdictIcon({ verdict }: { verdict: Verdict }) {
  const map = {
    supports: { color: '#7fd08a', path: 'M4 7.3 6 9.2l4-4.4', label: 'Поддерживает' },
    contradicts: { color: '#ef8a7a', path: 'M5 5l4 4M9 5 5 9', label: 'Противоречит' },
    open: { color: '#f4c362', path: 'M7 4.5v3.2M7 9.6v.1', label: 'Открытый вопрос' },
  }[verdict];
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 14 14"
      role="img"
      aria-label={map.label}
      className="shrink-0"
    >
      <circle cx={7} cy={7} r={6.2} fill={`${map.color}1f`} stroke={`${map.color}66`} />
      <path d={map.path} fill="none" stroke={map.color} strokeWidth={1.5} strokeLinecap="round" />
    </svg>
  );
}

export function Kbd({ children }: { children: string }) {
  return <kbd className="kbd">{children}</kbd>;
}

export function Label({ children }: { children: string }) {
  return (
    <span className="inline-flex h-[20px] items-center gap-1.5 rounded-full border border-app-line px-2 text-[11px] text-app-muted">
      <span className="size-1.5 rounded-full bg-app-muted/60" aria-hidden="true" />
      {children}
    </span>
  );
}

export function IconButton({
  label,
  shortcut,
  active,
  onClick,
  children,
}: {
  label: string;
  shortcut?: string;
  active?: boolean;
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      title={shortcut ? `${label} · ${shortcut}` : label}
      onClick={onClick}
      className={cn(
        'no-drag grid size-7 place-items-center rounded-md text-app-muted transition-colors hover:bg-app-hover hover:text-app-ink',
        active && 'text-app-ink',
      )}
    >
      {children}
    </button>
  );
}
