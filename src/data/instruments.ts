import { artwork } from '../lib/assets';
import type { MessageKey } from '../content/messages';

export type InstrumentKind = 'discovery' | 'engine' | 'agents' | 'monitor';
export type Instrument = {
  kind: InstrumentKind;
  title: MessageKey;
  description: MessageKey;
  name: string;
  plant: string;
  caption: MessageKey;
  step: number;
};
export const instruments: readonly Instrument[] = [
  {
    kind: 'discovery',
    title: 'discoveryTitle',
    description: 'discoveryDescription',
    name: 'Market Discovery',
    plant: artwork.fern,
    caption: 'sceneDiscoveryCaption',
    step: 0,
  },
  {
    kind: 'engine',
    title: 'engineTitle',
    description: 'engineDescription',
    name: 'Analytical Engine',
    plant: artwork.magnolia,
    caption: 'sceneEngineCaption',
    step: 1,
  },
  {
    kind: 'agents',
    title: 'agentFeatureTitle',
    description: 'agentsDescription',
    name: 'Agent Workspace',
    plant: artwork.flax,
    caption: 'sceneAgentCaption',
    step: 2,
  },
  {
    kind: 'monitor',
    title: 'monitorTitle',
    description: 'monitorDescription',
    name: 'Live Thesis Monitor',
    plant: artwork.branch,
    caption: 'sceneMonitorCaption',
    step: 3,
  },
];
