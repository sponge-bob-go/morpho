import { useLanguage } from '../../app/LanguageProvider';
import { tokens } from '../../data/tokens';
import type { TokenId } from '../../data/tokens';
import { cn } from '../../lib/cn';

function Strength({ value, label }: { value: number; label: string }) {
  return (
    <span className="flex items-end gap-[3px]" role="img" aria-label={`${label}: ${value}/4`}>
      {[1, 2, 3, 4].map((step) => (
        <i
          key={step}
          className={cn(
            'block w-[3px] rounded-full',
            step <= value ? 'bg-pollen shadow-[0_0_6px_#f4c36299]' : 'bg-white/12',
          )}
          style={{ height: 4 + step * 3 }}
        />
      ))}
    </span>
  );
}

export function TokenTable({
  selected,
  onSelect,
}: {
  selected: TokenId;
  onSelect: (id: TokenId) => void;
}) {
  const { t } = useLanguage();
  const metric = 'font-mono text-[12px] tabular-nums tracking-[-0.02em]';
  return (
    <table className="w-full border-collapse">
      <caption className="sr-only">
        {t('marketActivity')} — {t('demoData')}
      </caption>
      <thead>
        <tr className="text-left text-[10.5px] text-terminal-muted">
          <th scope="col" className="pt-4 pb-2 font-normal">
            {t('asset')}
          </th>
          <th scope="col" className="pt-4 pb-2 font-normal">
            {t('volume')}
          </th>
          <th scope="col" className="hidden pt-4 pb-2 font-normal xl:table-cell">
            24h
          </th>
          <th scope="col" className="pt-4 pb-2 text-right font-normal">
            <span className="hidden sm:inline">{t('signalStrength')}</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {tokens.map((token) => {
          const active = selected === token.id;
          return (
            <tr
              key={token.id}
              className={cn(
                'group border-t border-terminal-line transition-colors',
                active ? 'bg-white/[0.05]' : 'hover:bg-white/[0.03]',
              )}
            >
              <td className="relative py-1.5 pl-2">
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-2 left-0 w-[2px] rounded-full bg-pollen shadow-[0_0_10px_#f4c362]"
                  />
                )}
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="grid size-7 shrink-0 place-items-center rounded-full text-[11px] font-medium text-terminal transition-transform duration-300 group-hover:-translate-y-0.5"
                    style={{
                      background: token.hue,
                      boxShadow: active ? `0 0 16px ${token.hue}88` : undefined,
                    }}
                  >
                    {token.id[0]}
                  </span>
                  <button
                    type="button"
                    data-token={token.id}
                    aria-pressed={active}
                    onClick={() => onSelect(token.id)}
                    className="min-h-11 py-1 text-left text-[13px] leading-snug font-medium hover:text-pollen-soft"
                  >
                    {token.id}
                    <small className="block text-[10.5px] font-normal text-terminal-muted">
                      {token.name}
                    </small>
                  </button>
                </div>
              </td>
              <td className={metric}>{token.volume}</td>
              <td className="hidden w-[90px] xl:table-cell">
                <svg viewBox="0 0 64 20" className="h-5 w-16 overflow-visible" aria-hidden="true">
                  <path
                    d={token.spark}
                    fill="none"
                    stroke={token.hue}
                    strokeWidth={1.3}
                    strokeOpacity={active ? 1 : 0.6}
                  />
                </svg>
              </td>
              <td className="pr-2">
                <div className="flex justify-end">
                  <Strength value={token.strength} label={t('signalStrength')} />
                </div>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
