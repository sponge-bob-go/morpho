/*
 * Procedural botany for the workspace. Every shape is grown from data with a seeded
 * random generator, so the same signal always grows the same plant.
 *
 * Meadow encoding (one plant per signal):
 *   stem height  ← volume growth          roots depth  ← liquidity relative to volume
 *   leaf count   ← new wallets            leaf droop   ← concentration in top-10 wallets
 *   flower       ← stage of the research  sway         ← volatility
 * A tall plant with shallow roots leans: volume without depth.
 */
import type { Item, Status, Verdict, Vitals } from './data';

export function seeded(text: string) {
  let seed = 2166136261;
  for (const char of text) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Point = { x: number; y: number };
const round = (value: number) => Math.round(value * 10) / 10;

function cubic(p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point & { angle: number } {
  const u = 1 - t;
  const x = u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x;
  const y = u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y;
  const dx = 3 * u * u * (p1.x - p0.x) + 6 * u * t * (p2.x - p1.x) + 3 * t * t * (p3.x - p2.x);
  const dy = 3 * u * u * (p1.y - p0.y) + 6 * u * t * (p2.y - p1.y) + 3 * t * t * (p3.y - p2.y);
  return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI };
}

/** An almond leaf pointing along +x, with its length and width. */
export function leafPath(length: number, width: number) {
  const l = round(length);
  const w = round(width);
  return `M0 0C${round(l * 0.25)} ${-w} ${round(l * 0.7)} ${-w} ${l} 0C${round(l * 0.7)} ${w} ${round(l * 0.25)} ${w} 0 0Z`;
}

export type Leaf = {
  x: number;
  y: number;
  angle: number;
  length: number;
  width: number;
  delay: number;
};
export type Root = { d: string; width: number };
export type Petal = { angle: number; length: number; width: number };

export type Plant = {
  width: number;
  ground: number;
  height: number;
  stem: string;
  stemWidth: number;
  stemLength: number;
  tip: Point & { angle: number };
  leaves: Leaf[];
  roots: Root[];
  petals: Petal[];
  stage: Status;
  sway: { amplitude: number; duration: number; delay: number };
  /** 0 = fresh green, 1 = dry. */
  dryness: number;
};

export const plantBox = { width: 124, ground: 250, height: 390 };

export function growPlant(item: Item & { vitals: Vitals }): Plant {
  const random = seeded(item.id);
  const { volume, roots, wallets, concentration, volatility } = item.vitals;
  const { width, ground } = plantBox;
  const baseX = width / 2;
  const stemHeight = 70 + 160 * volume;
  const instability = Math.max(0, volume - roots);
  const direction = random() > 0.5 ? 1 : -1;
  const lean = direction * (6 + instability * 46) + (random() - 0.5) * 8;

  const p0 = { x: baseX, y: ground };
  const p1 = { x: baseX + lean * 0.05, y: ground - stemHeight * 0.35 };
  const p2 = { x: baseX + lean * 0.75 + (random() - 0.5) * 10, y: ground - stemHeight * 0.72 };
  const p3 = { x: baseX + lean, y: ground - stemHeight };
  const stem = `M${round(p0.x)} ${p0.y}C${round(p1.x)} ${round(p1.y)} ${round(p2.x)} ${round(p2.y)} ${round(p3.x)} ${round(p3.y)}`;
  const tip = cubic(p0, p1, p2, p3, 1);

  // Leaves: alternate sides up the stem; concentration bends them down.
  const count = 2 + Math.round(wallets * 6);
  const leaves: Leaf[] = Array.from({ length: count }, (_, index) => {
    const t = 0.16 + (index / Math.max(1, count - 1)) * 0.66 + (random() - 0.5) * 0.04;
    const point = cubic(p0, p1, p2, p3, t);
    // 0° points right. Lift raises a leaf above the horizontal; concentration pulls it down.
    const lift = 48 - concentration * 95 + (random() - 0.5) * 14;
    const left = index % 2 === 0;
    const size = (1 - t * 0.45) * (14 + random() * 9) * (0.85 + volume * 0.3);
    return {
      x: point.x,
      y: point.y,
      angle: left ? 180 + lift : -lift,
      length: size * 1.55,
      width: size * 0.42,
      delay: t,
    };
  });

  // Roots: a small recursive branching under the ground line.
  const rootLength = 14 + roots * 50;
  const rootList: Root[] = [];
  const branch = (x: number, y: number, angle: number, length: number, depth: number) => {
    const radians = (angle * Math.PI) / 180;
    const ex = x + Math.cos(radians) * length;
    const ey = y + Math.sin(radians) * length;
    const bend = (random() - 0.5) * length * 0.5;
    rootList.push({
      d: `M${round(x)} ${round(y)}Q${round((x + ex) / 2 + bend)} ${round((y + ey) / 2)} ${round(ex)} ${round(ey)}`,
      width: Math.max(0.5, 2.2 - depth * 0.55) * (0.7 + roots * 0.5),
    });
    if (depth >= 3) return;
    const children = depth === 0 ? 3 : 2;
    for (let child = 0; child < children; child++) {
      const spread = depth === 0 ? (child - 1) * 38 : (child === 0 ? -1 : 1) * (22 + random() * 18);
      branch(
        ex,
        ey,
        angle + spread + (random() - 0.5) * 12,
        length * (0.62 + random() * 0.12),
        depth + 1,
      );
    }
  };
  branch(baseX, ground, 90, rootLength, 0);

  // Flower: the stage of the research opens the bloom.
  const petalCount = { new: 0, investigating: 3, validating: 5, monitoring: 7, archived: 0 }[
    item.status
  ];
  const petalSize = 11 + volume * 8;
  const petals: Petal[] = Array.from({ length: petalCount }, (_, index) => ({
    angle: (360 / petalCount) * index + random() * 10,
    length: petalSize * (item.status === 'investigating' ? 0.85 : 1),
    width: petalSize * 0.48,
  }));

  return {
    width,
    ground,
    height: plantBox.height,
    stem,
    stemWidth: 1.4 + roots * 1.6,
    stemLength: stemHeight * 1.08,
    tip,
    leaves,
    roots: rootList,
    petals,
    stage: item.status,
    sway: {
      amplitude: 0.6 + volatility * 2.6 + instability * 1.5,
      duration: 6.5 - volatility * 2.5,
      delay: -random() * 4,
    },
    dryness: Math.min(1, Math.max(0, (concentration - 0.3) / 0.45)),
  };
}

/* ---------- Thesis vine ---------- */

export type VineLeaf = {
  x: number;
  y: number;
  angle: number;
  length: number;
  width: number;
  verdict: Verdict;
  index: number;
};

export type Vine = {
  width: number;
  height: number;
  stem: string;
  tendril: string;
  stemLength: number;
  leaves: VineLeaf[];
  ticks: { x: number; label: string }[];
  balance: number;
};

export function growVine(
  id: string,
  timeline: NonNullable<Item['timeline']>,
  width = 640,
  height = 230,
): Vine {
  const random = seeded(id);
  const middle = height / 2 - 6;
  const start = 26;
  const end = width - 70;
  const wave = (x: number) =>
    middle + Math.sin((x - start) / 58) * 9 + Math.sin((x - start) / 23) * 2.5;

  const samples: Point[] = [];
  for (let x = start; x <= end; x += 8) samples.push({ x, y: wave(x) });
  // Catmull-Rom through the samples gives a calm, organic stem.
  let stem = `M${samples[0].x} ${round(samples[0].y)}`;
  for (let index = 0; index < samples.length - 1; index++) {
    const a = samples[index - 1] ?? samples[index];
    const b = samples[index];
    const c = samples[index + 1];
    const d = samples[index + 2] ?? c;
    stem += `C${round(b.x + (c.x - a.x) / 6)} ${round(b.y + (c.y - a.y) / 6)} ${round(c.x - (d.x - b.x) / 6)} ${round(c.y - (d.y - b.y) / 6)} ${c.x} ${round(c.y)}`;
  }

  const balance = timeline.reduce(
    (sum, entry) =>
      sum +
      (entry.verdict === 'supports'
        ? entry.weight
        : entry.verdict === 'contradicts'
          ? -entry.weight
          : 0),
    0,
  );
  // The growing tip curls up when the evidence supports the thesis, down when it does not.
  const tipY = wave(end);
  // Even a balanced thesis keeps growing: a small upward curl, stronger with the evidence.
  const lean = Math.max(-1, Math.min(1, balance / 1.2));
  const curl = Math.abs(lean) < 0.15 ? 0.45 : Math.sign(lean) * (0.55 + Math.abs(lean) * 0.45);
  const tendril = `M${end} ${round(tipY)}C${end + 22} ${round(tipY)} ${end + 40} ${round(tipY - curl * 34)} ${end + 30} ${round(tipY - curl * 46)}C${end + 22} ${round(tipY - curl * 56)} ${end + 12} ${round(tipY - curl * 44)} ${end + 20} ${round(tipY - curl * 36)}`;

  const leaves = timeline.map((entry, index) => {
    const x = start + 30 + (index / Math.max(1, timeline.length - 1)) * (end - start - 60);
    const y = wave(x);
    const up = entry.verdict === 'supports';
    const length = 32 + entry.weight * 44;
    return {
      x,
      y,
      angle: (up ? -62 : 62) + (random() - 0.5) * 18,
      length,
      width: length * 0.36,
      verdict: entry.verdict,
      index,
    };
  });

  return {
    width,
    height,
    stem,
    tendril,
    stemLength: end - start + 40,
    leaves,
    ticks: leaves.map((leaf, index) => ({ x: leaf.x, label: timeline[index].day })),
    balance,
  };
}
