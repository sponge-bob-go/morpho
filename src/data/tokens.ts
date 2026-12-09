import examples from './token-examples.json';
import type { Language, MessageKey } from '../content/messages';

export type TokenId = keyof typeof examples;
export type DemoToken = {
  id: TokenId;
  name: string;
  volume: string;
  liquidity: string;
  change: string;
  /** Illustrative signal strength from 1 to 4. */
  strength: number;
  observation: MessageKey;
  /** Small sparkline in a 64×20 box. */
  spark: string;
  hue: string;
};

export const tokens: readonly DemoToken[] = [
  {
    id: 'FERN',
    name: 'Fern protocol',
    volume: '$1.28M',
    liquidity: '$284.6K',
    change: '+86.4%',
    strength: 4,
    observation: 'volumeGrowth',
    spark: 'M0 17 8 15 16 16 24 12 32 13 40 8 48 9 56 4 64 2',
    hue: '#f4c362',
  },
  {
    id: 'MOSS',
    name: 'Moss network',
    volume: '$842.5K',
    liquidity: '$196.2K',
    change: '+12.8%',
    strength: 3,
    observation: 'walletActivity',
    spark: 'M0 14 8 13 16 8 24 9 32 3 40 5 48 12 56 9 64 8',
    hue: '#9fd29a',
  },
  {
    id: 'GROVE',
    name: 'Grove collective',
    volume: '$624.8K',
    liquidity: '$152.8K',
    change: '+8.2%',
    strength: 2,
    observation: 'liquidityChange',
    spark: 'M0 12 8 11 16 13 24 10 32 12 40 9 48 10 56 8 64 7',
    hue: '#8cc0ff',
  },
];

export function getToken(id: TokenId) {
  return tokens.find((token) => token.id === id)!;
}

export function getTokenExample(id: TokenId, language: Language) {
  const example = examples[id];
  return { question: example[language][0], answer: example[language][1], points: example.points };
}
