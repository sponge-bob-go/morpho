import { useEffect, useRef, useState } from 'react';
import { atmosphere, motionQuery } from '../../lib/atmosphere';

type Mode = 'dark' | 'sky' | 'light';
type Region = { top: number; bottom: number; mode: Mode };
type Particle = {
  x: number;
  y: number;
  depth: number;
  size: number;
  drift: number;
  phase: number;
  life: number;
  trail: boolean;
};

// Pollen glows only in dark scenes; light paper and photographs stay clean.
const visibility: Record<Mode, number> = { dark: 0.85, sky: 0, light: 0 };

function sprite(stops: [number, string][]) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const context = canvas.getContext('2d')!;
  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
  stops.forEach(([offset, color]) => gradient.addColorStop(offset, color));
  context.fillStyle = gradient;
  context.fillRect(0, 0, 64, 64);
  return canvas;
}

/**
 * Glowing pollen drifting over the whole page. It is quiet while the page is still,
 * comes alive with scrolling, follows the butterfly's flight and is absorbed by
 * elements marked `[data-pollen-attractor]` — pollen turning into data.
 * Sections describe their background with `data-atmosphere` so the light adapts.
 */
export function PollenField() {
  const [enabled, setEnabled] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const media = window.matchMedia(motionQuery);
    const update = () => setEnabled(!media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!enabled || !canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const glow = sprite([
      [0, '#fffaf0'],
      [0.12, '#ffe6adee'],
      [0.32, '#f4c36255'],
      [1, '#f4c36200'],
    ]);
    const dust = sprite([
      [0, '#fffdf6'],
      [0.14, '#ffd98aee'],
      [0.3, '#e0a23a66'],
      [1, '#e0a23a00'],
    ]);

    let width = 0;
    let height = 0;
    let ratio = 1;
    let regions: Region[] = [];
    let attractors: HTMLElement[] = [];
    const particles: Particle[] = [];

    const spawn = (particle: Particle, anywhere: boolean) => {
      particle.x = Math.random() * width;
      particle.y = anywhere ? Math.random() * height : height + 10 + Math.random() * 40;
      particle.depth = 0.25 + Math.random() * 0.75;
      particle.size = 0.6 + Math.random() * 1.9;
      particle.drift = 0.08 + Math.random() * 0.22;
      particle.phase = Math.random() * Math.PI * 2;
      particle.life = 1;
      particle.trail = false;
    };

    const measure = () => {
      ratio = Math.min(window.devicePixelRatio || 1, 1.75);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      regions = [...document.querySelectorAll<HTMLElement>('[data-atmosphere]')].map((node) => {
        const rect = node.getBoundingClientRect();
        return {
          top: rect.top + window.scrollY,
          bottom: rect.bottom + window.scrollY,
          mode: node.dataset.atmosphere as Mode,
        };
      });
      attractors = [...document.querySelectorAll<HTMLElement>('[data-pollen-attractor]')];
      const target = width < 851 ? 12 : 30;
      while (particles.length < target) {
        const particle = {} as Particle;
        spawn(particle, true);
        particles.push(particle);
      }
      particles.length = Math.max(target, particles.filter((p) => p.trail).length);
    };

    const modeAt = (documentY: number): Mode => {
      // At night the whole page glows.
      if (document.documentElement.dataset.theme === 'black') return 'dark';
      for (const region of regions)
        if (documentY >= region.top && documentY < region.bottom) return region.mode;
      return 'light';
    };

    let frame = 0;
    let lastScroll = window.scrollY;
    let velocity = 0;
    let energy = 0;
    let lastTime = performance.now();
    let trailBudget = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const scroll = window.scrollY;
      const delta = scroll - lastScroll;
      lastScroll = scroll;
      velocity += (delta - velocity) * 0.2;
      const excitement = Math.min(1, Math.abs(velocity) / 22);
      energy += (excitement - energy) * (excitement > energy ? 0.25 : 0.03);

      const fly = atmosphere.butterfly;
      if (fly.visible && fly.speed > 120) {
        trailBudget += dt * Math.min(10, fly.speed / 60);
        while (trailBudget > 1) {
          trailBudget -= 1;
          const particle = {} as Particle;
          spawn(particle, true);
          Object.assign(particle, {
            x: fly.x + (Math.random() - 0.5) * 30,
            y: fly.y + (Math.random() - 0.5) * 20,
            depth: 0.9,
            life: 1,
            trail: true,
            size: 0.6 + Math.random() * 1.3,
          });
          if (particles.length < 60) particles.push(particle);
        }
      }

      const zones = attractors
        .map((node) => node.getBoundingClientRect())
        .filter((rect) => rect.bottom > 0 && rect.top < height);

      context.clearRect(0, 0, width, height);
      const time = now / 1000;
      for (let index = particles.length - 1; index >= 0; index--) {
        const particle = particles[index];
        particle.y -= delta * particle.depth * 0.55;
        particle.x += Math.sin(time * 0.5 + particle.phase) * 0.22 * particle.depth;
        particle.y -= particle.drift * (1 + energy * 4) * particle.depth;
        if (particle.trail) particle.life -= dt * 0.8;

        const pointer = atmosphere.pointer;
        if (pointer.active) {
          const dx = particle.x - pointer.x;
          const dy = particle.y - pointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance < 130 && distance > 0.1) {
            const force = (1 - distance / 130) * 1.6 * particle.depth;
            particle.x += (dx / distance) * force;
            particle.y += (dy / distance) * force;
          }
        }

        for (const zone of zones) {
          const cx = (zone.left + zone.right) / 2;
          const cy = (zone.top + zone.bottom) / 2;
          if (
            particle.x > zone.left - 90 &&
            particle.x < zone.right + 90 &&
            particle.y > zone.top - 90 &&
            particle.y < zone.bottom + 90
          ) {
            particle.x += (cx - particle.x) * 0.012;
            particle.y += (cy - particle.y) * 0.02;
            particle.life -= dt * 0.55;
          }
        }

        if (particle.life <= 0) {
          if (particle.trail) particles.splice(index, 1);
          else spawn(particle, false);
          continue;
        }
        if (particle.y < -30) particle.y = height + 20;
        else if (particle.y > height + 30) particle.y = -20;
        if (particle.x < -20) particle.x = width + 10;
        else if (particle.x > width + 20) particle.x = -10;

        const mode = modeAt(particle.y + scroll);
        const twinkle = 0.55 + 0.45 * Math.sin(time * 1.7 + particle.phase * 3);
        const alpha =
          visibility[mode] *
          Math.min(1, particle.life * 1.6) *
          twinkle *
          (0.38 + energy * 0.62 + (particle.trail ? 0.4 : 0));
        if (alpha < 0.02) continue;
        const radius = particle.size * (mode === 'dark' ? 9 : 7) * (1 + energy * 0.35);
        context.globalAlpha = Math.min(1, alpha);
        context.globalCompositeOperation = mode === 'dark' ? 'lighter' : 'source-over';
        context.drawImage(
          mode === 'dark' ? glow : dust,
          particle.x - radius,
          particle.y - radius,
          radius * 2,
          radius * 2,
        );
      }
      context.globalAlpha = 1;
      context.globalCompositeOperation = 'source-over';
      frame = requestAnimationFrame(tick);
    };

    const pointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      atmosphere.pointer.x = event.clientX;
      atmosphere.pointer.y = event.clientY;
      atmosphere.pointer.active = true;
    };
    const pointerLeave = () => {
      atmosphere.pointer.active = false;
    };
    let pending = 0;
    const schedule = () => {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener('resize', schedule);
    window.addEventListener('pointermove', pointerMove, { passive: true });
    document.addEventListener('pointerleave', pointerLeave);
    measure();
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(pending);
      observer.disconnect();
      window.removeEventListener('resize', schedule);
      window.removeEventListener('pointermove', pointerMove);
      document.removeEventListener('pointerleave', pointerLeave);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-pollen
      className="pointer-events-none fixed inset-0 z-30 size-full"
    />
  );
}
