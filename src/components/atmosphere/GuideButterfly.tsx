import { useEffect, useRef } from 'react';
import { useLanguage } from '../../app/LanguageProvider';
import { atmosphere, motionQuery } from '../../lib/atmosphere';
import { ScrollTrigger } from '../../lib/animation';
import { Butterfly } from './Butterfly';

type Anchor = { x: number; y: number; key: number; scale: number; side: number };

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const smooth = (value: number) => value * value * (3 - 2 * value);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * One butterfly guides the reader through the whole page. Sections place invisible
 * `[data-butterfly-anchor]` marks; while scrolling, the butterfly rests at the mark
 * closest to the centre of the screen and flies to the next one in between. Long
 * flights leave the screen at the side instead of crossing the content.
 */
export function GuideButterfly() {
  const { t } = useLanguage();
  const root = useRef<HTMLDivElement>(null);
  const wings = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = root.current;
    const butterfly = wings.current;
    const main = element?.parentElement;
    if (!element || !butterfly || !main) return;
    if (window.matchMedia(motionQuery).matches) return;

    const left = butterfly.querySelector<HTMLElement>('[data-wing="left"]')!;
    const right = butterfly.querySelector<HTMLElement>('[data-wing="right"]')!;
    let anchors: Anchor[] = [];
    let size = 260;
    let height = size * (720 / 840);
    let mainTop = 0;

    const measure = () => {
      const viewport = window.innerHeight;
      const mobile = window.innerWidth < 851;
      size = mobile ? 150 : window.innerWidth < 1100 ? 210 : 260;
      height = size * (720 / 840);
      element.style.setProperty('--size', `${size}px`);
      mainTop = main.getBoundingClientRect().top + window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - viewport;
      anchors = [...document.querySelectorAll<HTMLElement>('[data-butterfly-anchor]')]
        .filter((node) => node.offsetParent !== null)
        .map((node) => {
          const rect = node.getBoundingClientRect();
          const y = rect.top + rect.height / 2 + window.scrollY - mainTop;
          const focus = Number(node.dataset.focus ?? 0.5);
          return {
            x: rect.left + rect.width / 2,
            y,
            key: clamp(y + mainTop - viewport * focus, 0, maxScroll),
            scale: Number((mobile && node.dataset.scaleMobile) || node.dataset.scale || 1),
            side: Number(node.dataset.side ?? 1),
          };
        })
        .sort((a, b) => a.y - b.y);
      anchors.forEach((anchor, index) => {
        if (index > 0) anchor.key = Math.max(anchor.key, anchors[index - 1].key + 1);
      });
    };

    const state = { x: 0, y: 0, scale: 1, roll: -10, phase: 0, energy: 0, ready: false };
    const pointer = { x: 0, y: 0 };
    let frame = 0;
    let last = performance.now();

    const target = (scroll: number, time: number) => {
      if (!anchors.length) return null;
      let index = anchors.findIndex((anchor) => anchor.key > scroll) - 1;
      if (index === -2) index = anchors.length - 1;
      if (index < 0) index = 0;
      const from = anchors[index];
      const to = anchors[Math.min(index + 1, anchors.length - 1)];
      const raw = from === to ? 0 : clamp((scroll - from.key) / (to.key - from.key));
      const travel = smooth(clamp((raw - 0.18) / 0.64));
      const flight = Math.sin(Math.PI * travel);
      let x = mix(from.x, to.x, travel);
      let y = mix(from.y, to.y, travel) - flight * 70;
      const long = Math.abs(to.y - from.y) > window.innerHeight * 1.4;
      if (long) {
        const away = to.side > 0 ? window.innerWidth + size : -size;
        x = mix(x, away, smooth(clamp(flight * 1.9 - 0.35)));
      } else {
        x += to.side * flight * 90;
      }
      // Hover in place while resting.
      x += Math.cos(time * 0.0009) * 6;
      y += Math.sin(time * 0.0013) * 8;
      // The hero butterfly leans gently towards the cursor.
      if (index === 0 && travel < 0.05 && pointer.x) {
        x += clamp((pointer.x - x) * 0.05, -36, 36);
        y += clamp((pointer.y + window.scrollY - mainTop - y) * 0.05, -26, 26);
      }
      return { x, y, scale: mix(from.scale, to.scale, travel) * (1 - flight * 0.18) };
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const goal = target(window.scrollY, now);
      if (goal) {
        if (!state.ready) {
          Object.assign(state, goal, { ready: true });
          // On the intro the butterfly arrives from beyond the left edge of the sky.
          if (document.documentElement.classList.contains('intro')) {
            state.x = -size;
            state.y = goal.y + window.innerHeight * 0.35;
          }
          element.dataset.flying = 'true';
        }
        const follow = 1 - Math.exp(-dt * 3.2);
        const previousX = state.x;
        const previousY = state.y;
        state.x += (goal.x - state.x) * follow;
        state.y += (goal.y - state.y) * follow;
        state.scale += (goal.scale - state.scale) * follow;
        const vx = (state.x - previousX) / Math.max(dt, 0.001);
        const vy = (state.y - previousY) / Math.max(dt, 0.001);
        const speed = Math.hypot(vx, vy);
        state.energy += (clamp(speed / 900) - state.energy) * (1 - Math.exp(-dt * 4));
        state.roll += (clamp(vx * 0.03, -28, 28) - 10 - state.roll) * (1 - Math.exp(-dt * 5));

        // Slow, breathing wing beats at rest; fast, wide beats in flight.
        state.phase += dt * Math.PI * 2 * mix(0.45, 6.5, state.energy);
        const beat = 0.5 - 0.5 * Math.cos(state.phase);
        const angle = 6 + beat * mix(26, 68, state.energy);
        left.style.transform = `rotateY(${angle}deg)`;
        right.style.transform = `rotateY(${-angle}deg)`;
        butterfly.style.setProperty('--pitch', `${mix(16, 34, state.energy)}deg`);
        element.style.setProperty('--glow', `${mix(0.45, 0.95, state.energy)}`);
        element.style.transform = `translate3d(${state.x - size / 2}px, ${state.y - height / 2}px, 0) rotate(${state.roll}deg) scale(${state.scale})`;

        const screenY = state.y + mainTop - window.scrollY;
        atmosphere.butterfly.x = state.x;
        atmosphere.butterfly.y = screenY;
        atmosphere.butterfly.speed = speed;
        atmosphere.butterfly.visible = screenY > -100 && screenY < window.innerHeight + 100;
      }
      frame = requestAnimationFrame(tick);
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    };
    let pending = 0;
    const schedule = () => {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener('resize', schedule);
    window.addEventListener('pointermove', move, { passive: true });
    ScrollTrigger.addEventListener('refresh', schedule);
    document.fonts?.ready.then(schedule);
    measure();
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(pending);
      observer.disconnect();
      window.removeEventListener('resize', schedule);
      window.removeEventListener('pointermove', move);
      ScrollTrigger.removeEventListener('refresh', schedule);
      atmosphere.butterfly.visible = false;
      element.removeAttribute('data-flying');
      element.style.removeProperty('transform');
    };
  }, []);

  return (
    <div ref={root} className="guide" data-guide>
      <div className="guide-glow" aria-hidden="true" />
      <div className="guide-tilt">
        <Butterfly ref={wings} label={t('butterflyAlt')} />
      </div>
    </div>
  );
}
