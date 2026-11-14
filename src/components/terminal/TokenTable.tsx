import { useLanguage } from '../../app/LanguageProvider';
import { tokens } from '../../data/tokens';
import type { TokenId } from '../../data/tokens';
import { cn } from '../../lib/cn';

export function TokenTable({
  selected,
  onSelect,
}: {
  selected: TokenId;
  onSelect: (id: TokenId) => void;
}) {
  const { t } = useLanguage();
  const metricClass = 'text-left font-normal text-[12px] tabular-nums';
  return (
    <table className="w-full border-collapse">
      <caption className="sr-only">
        {t('marketActivity')} — {t('demoData')}
      </caption>
      <thead>
        <tr className="border-b border-[#344238] text-left text-[9px] font-normal text-terminal-muted lg:text-[10px]">
          <th scope="col" className="pt-[18px] pb-2 font-normal">
            {t('asset')}
          </th>
          <th scope="col" className="pt-[18px] pb-2 font-normal">
            {t('volume')}
          </th>
          <th scope="col" className="pt-[18px] pb-2 font-normal sm:hidden lg:table-cell">
            {t('liquidity')}
          </th>
        </tr>
      </thead>
      <tbody>
        {tokens.map((token) => (
          <tr
            key={token.id}
            className={cn(
              'group border-b border-[#344238] transition-colors hover:bg-[#283d30]',
              selected === token.id && 'bg-[#2e4134]',
            )}
          >
            <td className="py-2.5 pl-[5px]">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={cn(
                    'grid size-[27px] shrink-0 place-items-center rounded-full text-xs transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:-rotate-6',
                    token.avatarClass,
                  )}
                >
                  {token.id[0]}
                </span>
                <button
                  type="button"
                  data-token={token.id}
                  aria-pressed={selected === token.id}
                  onClick={() => onSelect(token.id)}
                  className="min-h-11 py-1 text-left text-xs leading-snug font-medium hover:text-[#d1e6c3]"
                >
                  {token.id}
                  <small className="block text-[9px] font-normal text-[#a6b6a4]">
                    {token.name}
                  </small>
                </button>
              </div>
            </td>
            <td className={metricClass}>{token.volume}</td>
            <td className={cn(metricClass, 'sm:hidden lg:table-cell')}>{token.liquidity}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
