import type { ReactNode } from 'react';
import type { Priority, Status, Verdict } from '../data';
import { artwork } from '../../lib/assets';
import { cn } from '../../lib/cn';

const statusColor: Record<Status, string> = {
  new: 'var(--ws-new)',
  investigating: 'var(--ws-accent)',
  validating: 'var(--ws-violet)',
  monitoring: 'var(--ws-up)',
  archived: 'var(--ws-ink-3)',
};

/** A ring that fills as the research moves forward: empty, half, three quarters, done. */
export function StatusIcon({ status, size = 14 }: { status: Status; size?: number }) {
  const color = statusColor[status];
  const fill = { new: 0, investigating: 0.5, validating: 0.75, monitoring: 1, archived: 0 }[status];
  const circumference = 2 * Math.PI * 2.5;
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" aria-hidden="true" className="shrink-0">
      <circle
        cx={7}
        cy={7}
        r={5.75}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeDasharray={status === 'new' ? '1.6 1.9' : undefined}
      />
      {fill > 0 && fill < 1 && (
        <circle
          cx={7}
          cy={7}
          r={2.5}
          fill="none"
          stroke={color}
          strokeWidth={5}
          strokeDasharray={`${circumference * fill} ${circumference}`}
          transform="rotate(-90 7 7)"
        />
      )}
      {fill === 1 && (
        <>
          <circle cx={7} cy={7} r={6.5} fill={color} />
          <path
            d="M4.4 7.1 6.2 8.9l3.4-3.6"
            fill="none"
            stroke="var(--ws-sheet)"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
    </svg>
  );
}

export function PriorityIcon({ priority }: { priority: Priority }) {
  if (priority === 4)
    return (
      <svg width={14} height={14} viewBox="0 0 14 14" aria-hidden="true" className="shrink-0">
        <rect x={1} y={1} width={12} height={12} rx={3} fill="var(--ws-down)" />
        <path
          d="M7 4v3.6M7 9.6v.2"
          stroke="var(--ws-sheet)"
          strokeWidth={1.6}
          strokeLinecap="round"
        />
      </svg>
    );
  return (
    <svg width={14} height={14} viewBox="0 0 14 14" aria-hidden="true" className="shrink-0">
      {[0, 1, 2].map((bar) => (
        <rect
          key={bar}
          x={1.5 + bar * 4}
          y={9 - bar * 3}
          width={3}
          height={3 + bar * 3}
          rx={1}
          fill={bar < priority ? 'var(--ws-ink-2)' : 'var(--ws-line-strong)'}
        />
      ))}
    </svg>
  );
}

/** Token mark: a tinted tile with the initial, like a project icon. */
export function TokenMark({
  token,
  hue,
  size = 20,
}: {
  token: string;
  hue: string;
  size?: number;
}) {
  return (
    <span
      aria-hidden="true"
      className="grid shrink-0 place-items-center font-semibold"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.3,
        fontSize: size * 0.5,
        background: `color-mix(in oklab, ${hue} 26%, var(--ws-sheet))`,
        color: `color-mix(in oklab, ${hue} 62%, var(--ws-ink))`,
        boxShadow: `inset 0 0 0 1px color-mix(in oklab, ${hue} 30%, transparent)`,
      }}
    >
      {token[0]}
    </span>
  );
}

/** The real Morpho butterfly, small, as the app icon. */
export function ButterflyMark({ size = 22 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="relative inline-flex shrink-0"
      style={{ width: size * 1.17, height: size }}
    >
      <img src={artwork.wingLeft} alt="" className="h-full w-1/2 object-contain" />
      <img src={artwork.wingRight} alt="" className="h-full w-1/2 object-contain" />
    </span>
  );
}

export function Owner({ owner }: { owner: 'you' | 'agent' }) {
  return owner === 'agent' ? (
    <span
      title="Агент"
      className="grid size-5 shrink-0 place-items-center rounded-full bg-ws-sunken ring-1 ring-ws-line-strong"
    >
      <ButterflyMark size={9} />
      <span className="sr-only">Агент</span>
    </span>
  ) : (
    <span
      title="Вы"
      className="grid size-5 shrink-0 place-items-center rounded-full bg-ws-ink text-[9.5px] font-semibold text-ws-sheet"
    >
      В<span className="sr-only">ы</span>
    </span>
  );
}

export function VerdictIcon({ verdict }: { verdict: Verdict }) {
  const map = {
    supports: { color: 'var(--ws-up)', path: 'M4.3 7.2 6.1 9l3.6-3.8', label: 'Поддерживает' },
    contradicts: { color: 'var(--ws-down)', path: 'M5 5l4 4M9 5 5 9', label: 'Противоречит' },
    open: { color: 'var(--ws-new)', path: 'M7 4.4v3.3M7 9.7v.1', label: 'Открытый вопрос' },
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
      <circle cx={7} cy={7} r={6.25} fill="none" stroke={map.color} strokeWidth={1.3} />
      <path d={map.path} fill="none" stroke={map.color} strokeWidth={1.5} strokeLinecap="round" />
    </svg>
  );
}

export function Sparkline({
  values,
  width = 52,
  height = 18,
}: {
  values: number[];
  width?: number;
  height?: number;
}) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const up = values[values.length - 1] >= values[0];
  const d = values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * width;
      const y = height - 2 - ((value - min) / (max - min || 1)) * (height - 4);
      return `${index ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d={d}
        fill="none"
        stroke={up ? 'var(--ws-up)' : 'var(--ws-down)'}
        strokeWidth={1.25}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Keycap({ children }: { children: string }) {
  return <kbd className="keycap">{children}</kbd>;
}

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex h-[22px] items-center rounded-md bg-ws-sunken px-2 text-[12px] text-ws-ink-2">
      {children}
    </span>
  );
}

export function ToolButton({
  label,
  shortcut,
  active,
  onClick,
  children,
  className,
}: {
  label: string;
  shortcut?: string;
  active?: boolean;
  onClick?: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      title={shortcut ? `${label} (${shortcut})` : label}
      onClick={onClick}
      className={cn(
        'no-drag grid size-8 place-items-center rounded-lg text-ws-ink-2 transition-colors hover:bg-ws-hover hover:text-ws-ink',
        active && 'text-ws-ink',
        className,
      )}
    >
      {children}
    </button>
  );
}
