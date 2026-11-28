/*
 * Demonstration data for the workspace interface. Tokens are fictional, numbers are
 * illustrative, and nothing here is fetched from a market or an agent.
 */

export type Status = 'new' | 'investigating' | 'validating' | 'monitoring' | 'archived';
export type Priority = 0 | 1 | 2 | 3 | 4;
export type Verdict = 'supports' | 'contradicts' | 'open';
export type ViewId = 'inbox' | 'signals' | 'theses' | 'watchlist' | 'agents';

export type Item = {
  id: string;
  view: Exclude<ViewId, 'inbox'>;
  token: string;
  hue: string;
  title: string;
  status: Status;
  priority: Priority;
  labels: string[];
  owner: 'you' | 'agent';
  updated: string;
  unread?: boolean;
  metrics: { label: string; value: string; delta?: string; tone?: 'up' | 'down' }[];
  chart: number[];
  evidence: { text: string; verdict: Verdict; source: string }[];
  activity: { time: string; actor: string; text: string; kind: 'agent' | 'you' | 'system' }[];
};

export const statusMeta: Record<Status, { label: string; color: string }> = {
  new: { label: 'Новые', color: '#f4c362' },
  investigating: { label: 'Исследуются', color: '#8cc0ff' },
  validating: { label: 'Проверяются', color: '#c9a3ff' },
  monitoring: { label: 'Под наблюдением', color: '#7fd08a' },
  archived: { label: 'В архиве', color: '#5d6862' },
};

export const statusOrder: Status[] = [
  'new',
  'investigating',
  'validating',
  'monitoring',
  'archived',
];

export const priorityLabel = ['Без приоритета', 'Низкий', 'Средний', 'Высокий', 'Срочно'];

export const views: { id: ViewId; label: string; shortcut: string }[] = [
  { id: 'inbox', label: 'Входящие', shortcut: 'G I' },
  { id: 'signals', label: 'Сигналы', shortcut: 'G S' },
  { id: 'theses', label: 'Гипотезы', shortcut: 'G T' },
  { id: 'watchlist', label: 'Watchlist', shortcut: 'G W' },
  { id: 'agents', label: 'Запуски агента', shortcut: 'G A' },
];

const series = (seed: number, trend: number) =>
  Array.from({ length: 32 }, (_, index) => {
    const wave = Math.sin(index * 0.55 + seed) * 6 + Math.sin(index * 1.7 + seed * 2) * 3;
    return Math.max(4, 30 + index * trend + wave);
  });

export const items: Item[] = [
  {
    id: 'SIG-142',
    view: 'signals',
    token: 'FERN',
    hue: '#f4c362',
    title: 'Объём растёт быстрее ликвидности',
    status: 'new',
    priority: 4,
    labels: ['объём', 'ликвидность'],
    owner: 'agent',
    updated: '2 мин',
    unread: true,
    metrics: [
      { label: 'Объём / 24ч', value: '$1.28M', delta: '+86.4%', tone: 'up' },
      { label: 'Ликвидность', value: '$284.6K', delta: '+12.1%', tone: 'up' },
      { label: 'Кошельки', value: '1 942', delta: '+31%', tone: 'up' },
      { label: 'Топ-10 держат', value: '38%', delta: '+4 п.п.', tone: 'down' },
    ],
    chart: series(1, 2.1),
    evidence: [
      {
        text: 'Рост числа активных кошельков',
        verdict: 'supports',
        source: 'morpho.wallet_activity',
      },
      {
        text: 'Глубина ликвидности отстаёт от объёма',
        verdict: 'contradicts',
        source: 'morpho.analyze_token',
      },
      { text: 'Независимость покупателей не установлена', verdict: 'open', source: 'агент' },
    ],
    activity: [
      { time: '10:24', actor: 'Morpho', text: 'обнаружил всплеск объёма', kind: 'system' },
      {
        time: '10:26',
        actor: 'Агент',
        text: 'вызвал morpho.analyze_token и morpho.wallet_activity',
        kind: 'agent',
      },
      {
        time: '10:31',
        actor: 'Агент',
        text: 'предложил проверить переводы между кошельками',
        kind: 'agent',
      },
    ],
  },
  {
    id: 'SIG-141',
    view: 'signals',
    token: 'MOSS',
    hue: '#9fd29a',
    title: 'Активность сосредоточена в небольшой группе кошельков',
    status: 'investigating',
    priority: 3,
    labels: ['кошельки'],
    owner: 'you',
    updated: '18 мин',
    unread: true,
    metrics: [
      { label: 'Объём / 24ч', value: '$842.5K', delta: '+12.8%', tone: 'up' },
      { label: 'Ликвидность', value: '$196.2K', delta: '+3.4%', tone: 'up' },
      { label: 'Кошельки', value: '611', delta: '−8%', tone: 'down' },
      { label: 'Топ-10 держат', value: '57%', delta: '+9 п.п.', tone: 'down' },
    ],
    chart: series(2.4, 0.9),
    evidence: [
      {
        text: '12 кошельков дают 64% объёма',
        verdict: 'contradicts',
        source: 'morpho.wallet_activity',
      },
      { text: 'Связь между кошельками не проверена', verdict: 'open', source: 'агент' },
    ],
    activity: [
      { time: '09:58', actor: 'Вы', text: 'взяли сигнал в работу', kind: 'you' },
      { time: '10:04', actor: 'Агент', text: 'собрал граф переводов за 48 часов', kind: 'agent' },
    ],
  },
  {
    id: 'SIG-139',
    view: 'signals',
    token: 'GROVE',
    hue: '#8cc0ff',
    title: 'Ликвидность выросла, объём остался прежним',
    status: 'validating',
    priority: 2,
    labels: ['ликвидность'],
    owner: 'agent',
    updated: '1 ч',
    metrics: [
      { label: 'Объём / 24ч', value: '$624.8K', delta: '+8.2%', tone: 'up' },
      { label: 'Ликвидность', value: '$152.8K', delta: '+41%', tone: 'up' },
      { label: 'Кошельки', value: '873', delta: '+2%', tone: 'up' },
      { label: 'Топ-10 держат', value: '29%', delta: '−1 п.п.', tone: 'up' },
    ],
    chart: series(4, 0.4),
    evidence: [
      {
        text: 'Источник ликвидности — один пул',
        verdict: 'contradicts',
        source: 'morpho.analyze_token',
      },
      { text: 'Рынок стал глубже', verdict: 'supports', source: 'morpho.analyze_token' },
    ],
    activity: [{ time: '09:12', actor: 'Агент', text: 'перевёл сигнал в проверку', kind: 'agent' }],
  },
  {
    id: 'SIG-137',
    view: 'signals',
    token: 'LICHEN',
    hue: '#d8b4fe',
    title: 'Новая пара с быстрым притоком держателей',
    status: 'new',
    priority: 2,
    labels: ['новые пары'],
    owner: 'agent',
    updated: '2 ч',
    metrics: [
      { label: 'Объём / 24ч', value: '$212.4K', delta: '+240%', tone: 'up' },
      { label: 'Ликвидность', value: '$61.0K', delta: 'новая', tone: 'up' },
      { label: 'Кошельки', value: '402', delta: '+402', tone: 'up' },
      { label: 'Топ-10 держат', value: '71%', tone: 'down' },
    ],
    chart: series(5.5, 1.6),
    evidence: [
      {
        text: 'Высокая концентрация у первых держателей',
        verdict: 'contradicts',
        source: 'morpho.wallet_activity',
      },
    ],
    activity: [{ time: '08:40', actor: 'Morpho', text: 'добавил новую пару', kind: 'system' }],
  },
  {
    id: 'SIG-131',
    view: 'signals',
    token: 'SPORE',
    hue: '#f0a37a',
    title: 'Объём вернулся к среднему после всплеска',
    status: 'monitoring',
    priority: 1,
    labels: ['объём'],
    owner: 'you',
    updated: 'вчера',
    metrics: [
      { label: 'Объём / 24ч', value: '$380.1K', delta: '−42%', tone: 'down' },
      { label: 'Ликвидность', value: '$120.4K', delta: '+1%', tone: 'up' },
      { label: 'Кошельки', value: '1 120', delta: '−6%', tone: 'down' },
      { label: 'Топ-10 держат', value: '33%', tone: 'up' },
    ],
    chart: series(7, -0.5),
    evidence: [
      {
        text: 'Всплеск не сопровождался ростом держателей',
        verdict: 'contradicts',
        source: 'morpho.wallet_activity',
      },
    ],
    activity: [{ time: 'вчера', actor: 'Вы', text: 'перевели в наблюдение', kind: 'you' }],
  },
  {
    id: 'THS-24',
    view: 'theses',
    token: 'FERN',
    hue: '#f4c362',
    title: 'Рост объёма FERN отражает новый спрос',
    status: 'validating',
    priority: 3,
    labels: ['гипотеза', 'спрос'],
    owner: 'you',
    updated: '5 мин',
    unread: true,
    metrics: [
      { label: 'Подтверждения', value: '1', tone: 'up' },
      { label: 'Противоречия', value: '1', tone: 'down' },
      { label: 'Открытые вопросы', value: '1' },
      { label: 'Факторов', value: '4' },
    ],
    chart: series(1, 2.1),
    evidence: [
      { text: 'Рост активности', verdict: 'supports', source: 'morpho.analyze_token' },
      { text: 'Глубина ликвидности', verdict: 'contradicts', source: 'morpho.analyze_token' },
      { text: 'Независимые подтверждения', verdict: 'open', source: 'агент' },
    ],
    activity: [
      { time: '10:24', actor: 'Вы', text: 'зафиксировали гипотезу', kind: 'you' },
      {
        time: '11:08',
        actor: 'Агент',
        text: 'добавил наблюдение: ликвидность растёт медленнее объёма',
        kind: 'agent',
      },
      { time: '11:42', actor: 'Агент', text: 'предложил вернуться к гипотезе', kind: 'agent' },
    ],
  },
  {
    id: 'THS-21',
    view: 'theses',
    token: 'GROVE',
    hue: '#8cc0ff',
    title: 'Глубина рынка GROVE устойчива',
    status: 'monitoring',
    priority: 2,
    labels: ['гипотеза', 'ликвидность'],
    owner: 'agent',
    updated: '3 ч',
    metrics: [
      { label: 'Подтверждения', value: '2', tone: 'up' },
      { label: 'Противоречия', value: '1', tone: 'down' },
      { label: 'Открытые вопросы', value: '0' },
      { label: 'Факторов', value: '3' },
    ],
    chart: series(4, 0.4),
    evidence: [
      { text: 'Пул пополняется регулярно', verdict: 'supports', source: 'morpho.analyze_token' },
    ],
    activity: [{ time: '08:00', actor: 'Агент', text: 'обновил наблюдение', kind: 'agent' }],
  },
  {
    id: 'RUN-88',
    view: 'agents',
    token: 'FERN',
    hue: '#f4c362',
    title: 'Проверить независимость покупателей FERN',
    status: 'investigating',
    priority: 3,
    labels: ['агент', 'MCP'],
    owner: 'agent',
    updated: 'сейчас',
    metrics: [
      { label: 'Вызовы инструментов', value: '3' },
      { label: 'Источники', value: '5' },
      { label: 'Длительность', value: '41 с' },
      { label: 'Покрытие', value: 'частичное' },
    ],
    chart: series(1, 2.1),
    evidence: [
      {
        text: 'Переводы между кошельками собраны',
        verdict: 'supports',
        source: 'morpho.wallet_activity',
      },
    ],
    activity: [
      { time: '11:50', actor: 'Агент', text: 'запущен из гипотезы THS-24', kind: 'agent' },
    ],
  },
];

export const watchlist = [
  { token: 'FERN', hue: '#f4c362', change: '+86.4%' },
  { token: 'MOSS', hue: '#9fd29a', change: '+12.8%' },
  { token: 'GROVE', hue: '#8cc0ff', change: '+8.2%' },
  { token: 'LICHEN', hue: '#d8b4fe', change: '+240%' },
];

export type Message =
  | { role: 'user'; text: string; context?: string[] }
  | { role: 'agent'; text: string; tools?: { name: string; detail: string }[] };

export const initialConversation: Message[] = [
  {
    role: 'user',
    text: 'Рост объёма FERN поддерживается новыми участниками рынка?',
    context: ['SIG-142', 'FERN'],
  },
  {
    role: 'agent',
    tools: [
      { name: 'morpho.analyze_token', detail: 'FERN · 24ч · объём, ликвидность' },
      { name: 'morpho.wallet_activity', detail: '1 942 кошелька · 48ч' },
      { name: 'news.context', detail: '3 упоминания' },
    ],
    text: 'Активных кошельков стало больше на 31%, но 38% предложения у десяти адресов, и ликвидность растёт в семь раз медленнее объёма. Новый спрос возможен, но пока не доказан. Следующий шаг — проверить переводы между крупнейшими кошельками.',
  },
];
