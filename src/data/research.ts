import research from './research.json';
import type { Language } from '../content/messages';

export type ResearchStep = {
  context: string;
  title: string;
  description: string;
  head: string;
  rows: string[][];
  note: string;
};

export function getResearchSteps(language: Language): readonly ResearchStep[] {
  return research[language];
}
