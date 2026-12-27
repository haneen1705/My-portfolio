"use client";

import { useEffect, useRef, type RefObject } from "react";

/*
 * Zeyphr's voice ring, drawn live: three ribbons of fine lines that bend
 * around a circle. Several rings can share one canvas and join into one.
 */

/** Centre and radius, as shares of the canvas width, height and short side. */
export type Spot = [x: number, y: number, r: number];

const RIBBONS = [
  { waves: [2, 3], bend: [0.15, 0.06], size: 0.9 },
  { waves: [3, 2], bend: [0.12, 0.08], size: 0.74 },
  { waves: [5, 2], bend: [0.06, 0.05], size: 0.9 },
];
const INKS = {
  light: ["66,58,214", "38,99,226", "112,104,238"],
  dark: ["150,150,255", "96,150,255", "196,176,255"],
};
const LINES = 13;
const STEPS = 110;

function ring(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  t: number,
  seed: number,
  alpha: number,
  energy: number,
  inks: string[],
) {
  c.lineWidth = Math.max(0.7, r / 190);
  RIBBONS.forEach(({ waves, bend, size }, j) => {
    c.strokeStyle = `rgba(${inks[j]},${0.62 * alpha})`;
    for (let i = 0; i < LINES; i++) {
      c.beginPath();
      for (let s = 0; s <= STEPS; s++) {
        const a = (s / STEPS) * Math.PI * 2;
        const wave =
          bend[0] * Math.sin(waves[0] * a + t * (0.5 + j * 0.13) + seed + i * 0.09) +
          bend[1] * Math.sin(waves[1] * a - t * 0.7 + seed * 2 - i * 0.18) +
          energy * 0.07 * Math.sin(7 * a + t * 5 + i * 0.2);
        const d = r * size * (1 + wave + i * 0.007);
        const px = x + d * Math.cos(a + j);
        const py = y + d * Math.sin(a + j);
        if (s) c.lineTo(px, py);
        else c.moveTo(px, py);
      }
      c.closePath();
      c.stroke();
    }
  });
}

const MIDDLE: Spot = [0.5, 0.5, 0.4];

export function ZeyphrRing({
  label,
  ink = "light",
  from,
  phoneFrom,
  to = MIDDLE,
  joined,
  speaking = false,
}: {
  label: string;
  ink?: keyof typeof INKS;
  /** Where separate rings start; leave out for a single ring. */
  from?: Spot[];
  phoneFrom?: Spot[];
  to?: Spot;
  /** 0 = apart, 1 = one ring. Read on every frame. */
  joined?: RefObject<number>;
  speaking?: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const loud = useRef(speaking);
  useEffect(() => {
    loud.current = speaking;
  }, [speaking]);

  useEffect(() => {
    const el = canvas.current;
    const c = el?.getContext("2d");
    if (!el || !c) return;
    const root = document.documentElement;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let seen = false;
    let energy = 0;
    let time = 1.2;
    let last = 0;

    const draw = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const dpr = Math.min(2, devicePixelRatio || 1);
      if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) {
        el.width = Math.round(w * dpr);
        el.height = Math.round(h * dpr);
      }
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h);
      const m = joined?.current ?? 1;
      const k = m * m * (3 - 2 * m);
      const short = Math.min(w, h);
      const starts = (w < 600 && phoneFrom) || from || [to];
      const mix = (a: number, b: number) => a + (b - a) * k;
      starts.forEach(([x, y, r], i) => {
        const alpha = i ? 1 - k : 1;
        if (alpha < 0.02) return;
        ring(c, mix(x, to[0]) * w, mix(y, to[1]) * h, mix(r, to[2]) * short, time, i * 1.7 * (1 - k), alpha, energy, INKS[ink]);
      });
    };
    const still = () => reduced.matches || root.dataset.motion === "off";
    const loop = (now: number) => {
      const step = Math.min(50, now - last) / 1000;
      last = now;
      time += step;
      energy += ((loud.current ? 1 : 0) - energy) * Math.min(1, step * 5);
      draw();
      frame = requestAnimationFrame(loop);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      if (!seen) return;
      if (still()) {
        energy = 0;
        draw();
      } else {
        last = performance.now();
        frame = requestAnimationFrame(loop);
      }
    };
    const view = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      update();
    });
    view.observe(el);
    const size = new ResizeObserver(draw);
    size.observe(el);
    const motion = new MutationObserver(update);
    motion.observe(root, { attributes: true, attributeFilter: ["data-motion"] });
    reduced.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      view.disconnect();
      size.disconnect();
      motion.disconnect();
      reduced.removeEventListener("change", update);
    };
  }, [ink, from, phoneFrom, to, joined]);

  return <canvas className="zy-ring" ref={canvas} role="img" aria-label={label} />;
}
