'use client';

import { useEffect, useRef } from 'react';

type Point = [x: number, y: number];
type Ribbon = { path: Point[]; night: string; day: string; width: number; twist: number; speed: number };

/* المسارات كنسبة من الشاشة: تنزل من اليسار، تلتف في الوسط، ثم تصعد يميناً. */
const RIBBONS: Ribbon[] = [
  { path: [[-0.15, 0.1], [0.2, 0.33], [0.55, 0.57], [0.86, 0.4], [0.9, -0.15]],
    night: '43, 196, 219', day: '0, 172, 204', width: 0.13, twist: 2.3, speed: 1 },
  { path: [[-0.15, 0.46], [0.22, 0.5], [0.58, 0.66], [0.93, 0.42], [1.06, -0.15]],
    night: '255, 118, 84', day: '244, 112, 74', width: 0.12, twist: 2.9, speed: -0.8 },
];
const STRANDS = 40;
const STEPS = 56;
const SPARKS = 34;
const FRAME_MS = 1000 / 30;

/** نقطة على منحنى أملس يمر بكل نقاط المسار (Catmull-Rom). */
function along(path: Point[], p: number): Point {
  const at = p * (path.length - 1);
  const i = Math.min(Math.floor(at), path.length - 2);
  const f = at - i;
  const [a, b, c, d] = [path[Math.max(i - 1, 0)]!, path[i]!, path[i + 1]!, path[Math.min(i + 2, path.length - 1)]!];
  const axis = (k: 0 | 1) =>
    0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f
      + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f);
  return [axis(0), axis(1)];
}

function paint(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, night: boolean) {
  ctx.clearRect(0, 0, w, h);
  // ليلاً تتجمع الألوان كالضوء، ونهاراً تتراكب كحبر شفاف لأن الضوء لا يظهر على الأبيض.
  ctx.globalCompositeOperation = night ? 'lighter' : 'source-over';
  const size = Math.min(Math.max(w, h * 0.6), h);

  RIBBONS.forEach((ribbon, r) => {
    const path = ribbon.path.map(([x, y], i): Point => [
      (x + 0.035 * Math.sin(t * 0.31 + i * 1.7 + r * 2)) * w,
      (y + 0.055 * Math.sin(t * 0.43 + i * 1.3 + r * 2.6)) * h,
    ]);
    const spine = Array.from({ length: STEPS + 1 }, (_, i) => along(path, i / STEPS));
    const normals = spine.map((_, i): Point => {
      const [ax, ay] = spine[Math.max(i - 1, 0)]!;
      const [bx, by] = spine[Math.min(i + 1, STEPS)]!;
      const len = Math.hypot(bx - ax, by - ay) || 1;
      return [(ay - by) / len, (bx - ax) / len];
    });
    const spot = (i: number, u: number): Point => {
      const p = i / STEPS;
      const fold = Math.sin(p * Math.PI * ribbon.twist + t * 0.35 * ribbon.speed + u * 0.9 + r);
      const reach = ribbon.width * size * (0.35 + 0.65 * fold) * u
        + 0.02 * size * Math.sin(p * 7 + t * 0.5 + u * 2.4);
      const [x, y] = spine[i]!;
      const [nx, ny] = normals[i]!;
      return [x + nx * reach, y + ny * reach];
    };

    const color = night ? ribbon.night : ribbon.day;
    for (let s = 0; s <= STRANDS; s++) {
      const u = (s / STRANDS) * 2 - 1;
      const edge = Math.abs(u) ** 10;
      ctx.beginPath();
      for (let i = 0; i <= STEPS; i++) ctx.lineTo(...spot(i, u));
      ctx.lineWidth = edge > 0.5 ? 1.4 : (ribbon.width * size * 7) / STRANDS;
      ctx.strokeStyle = `rgba(${color}, ${(night ? 0.036 : 0.026) + edge * (night ? 0.3 : 0.24)})`;
      ctx.stroke();
    }

    if (r === 0) {
      ctx.fillStyle = night ? '#d8fbff' : '#ffffff';
      for (let k = 0; k < SPARKS; k++) {
        const p = (k * 0.618 + t * 0.006) % 1;
        const [x, y] = spot(Math.floor(p * STEPS), Math.sin(k * 7.3) * 1.15);
        const next = spot(Math.min(Math.floor(p * STEPS) + 1, STEPS), Math.sin(k * 7.3) * 1.15);
        const f = (p * STEPS) % 1;
        ctx.globalAlpha = 0.15 + 0.5 * Math.sin(t * 0.9 + k * 2.1) ** 2;
        ctx.beginPath();
        ctx.arc(x + (next[0] - x) * f, y + (next[1] - y) * f, 0.6 + (k % 3) * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  });
}

/** شريطان حريريان بسماوي قازان وبرتقاليه يتموّجان خلف الزجاج. */
export function SilkRibbons() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let last = -FRAME_MS;

    const draw = (now: number) => paint(ctx, el.width, el.height, still.matches ? 0 : now / 1000,
      document.documentElement.dataset.theme === 'dark');
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - last < FRAME_MS - 4) return;
      last = now;
      draw(now);
    };
    // من يطلب تقليل الحركة يرى الشريطين ثابتين.
    const start = () => {
      cancelAnimationFrame(frame);
      if (still.matches) draw(0);
      else frame = requestAnimationFrame(loop);
    };
    const resize = () => {
      const scale = Math.min(devicePixelRatio, 1.5, 1400 / el.clientWidth);
      const [w, h] = [Math.round(el.clientWidth * scale), Math.round(el.clientHeight * scale)];
      if (w === el.width && h === el.height) return;
      el.width = w;
      el.height = h;
      start();
    };

    resize();
    const size = new ResizeObserver(resize);
    size.observe(el);
    const theme = new MutationObserver(() => still.matches && draw(0));
    theme.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    still.addEventListener('change', start);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      theme.disconnect();
      still.removeEventListener('change', start);
    };
  }, []);

  return <canvas ref={canvas} className="site-backdrop-silk absolute inset-0 h-full w-full" />;
}
