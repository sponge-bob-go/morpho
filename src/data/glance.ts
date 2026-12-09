import type { Language } from '../content/messages';
import { artwork } from '../lib/assets';

export type GlanceCard =
  | { kind: 'fact'; tone: 'dark' | 'light'; figure: string; text: string; note?: string }
  | { kind: 'image'; image: string; caption: string; surface: string };

/** Facts about the product itself — no invented market figures. */
export function getGlance(language: Language): GlanceCard[] {
  const ru = language === 'ru';
  return [
    {
      kind: 'fact',
      tone: 'dark',
      figure: '4',
      text: ru ? 'этапа исследования' : 'research stages',
      note: ru
        ? 'найти, исследовать, проверить, наблюдать'
        : 'discover, analyse, validate, monitor',
    },
    {
      kind: 'image',
      image: artwork.fern,
      caption: 'Market Discovery',
      surface: 'var(--color-sage)',
    },
    {
      kind: 'fact',
      tone: 'light',
      figure: '3',
      text: ru ? 'источника за каждым выводом агента' : 'sources behind every agent answer',
      note: ru ? 'расчёты, новости, графики' : 'calculations, news, charts',
    },
    {
      kind: 'image',
      image: artwork.paintedValley,
      caption: ru ? 'Долина сигналов' : 'The signal valley',
      surface: '#a9b6ac',
    },
    {
      kind: 'fact',
      tone: 'dark',
      figure: 'MCP',
      text: ru ? 'агент работает с инструментами Morpho' : 'the agent uses Morpho tools',
      note: ru ? 'и показывает каждый вызов' : 'and shows every call',
    },
    {
      kind: 'image',
      image: artwork.magnolia,
      caption: 'Analytical Engine',
      surface: 'var(--color-blush)',
    },
    {
      kind: 'fact',
      tone: 'light',
      figure: '0',
      text: ru ? 'обещаний доходности' : 'promises of returns',
      note: ru ? 'демо-данные помечены честно' : 'demo data is labelled',
    },
    {
      kind: 'image',
      image: artwork.flax,
      caption: 'Agent Workspace',
      surface: 'var(--color-moss)',
    },
  ];
}
