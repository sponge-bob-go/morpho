import examples from './token-examples.json';
import type { Language, MessageKey } from '../content/messages';

export type TokenId = keyof typeof examples;
export type DemoToken = {
  id: TokenId;
  name: string;
  volume: string;
  liquidity: string;
  observation: MessageKey;
  avatarClass: string;
};
export const tokens: readonly DemoToken[] = [
  {
    id: 'FERN',
    name: 'Fern protocol',
    volume: '$1.28M',
    liquidity: '$284.6K',
    observation: 'volumeGrowth',
    avatarClass: 'bg-[#384d3d] text-[#c5dfbd]',
  },
  {
    id: 'MOSS',
    name: 'Moss network',
    volume: '$842.5K',
    liquidity: '$196.2K',
    observation: 'walletActivity',
    avatarClass: 'bg-[#4b3d32] text-[#ddbea6]',
  },
  {
    id: 'GROVE',
    name: 'Grove collective',
    volume: '$624.8K',
    liquidity: '$152.8K',
    observation: 'liquidityChange',
    avatarClass: 'bg-[#30464a] text-[#b3cdd7]',
  },
];
export function getTokenExample(id: TokenId, language: Language) {
  const example = examples[id];
  return { question: example[language][0], answer: example[language][1], points: example.points };
}
