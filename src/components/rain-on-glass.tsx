"use client";

import { useEffect, useRef } from "react";

/*
 * Raindrops landing on the "glass" in front of the hero photo.
 * Each drop refracts a blurred, upside-down patch of the photo behind it,
 * like real water on a window. Small drops bead and evaporate; large ones
 * slide down in stop-start runs, leave droplets behind and swallow drops
 * in their path.
 */

type Drop = {
  x: number;
  y: number;
  r: number;
  age: number;
  life: number;
  /** Seconds before a large drop starts to slide. */
  wait: number;
  vy: number;
  /** Distance slid since the last trail droplet. */
  trail: number;
  /** Drops born on impact show a splash; trail droplets don't. */
  impact: boolean;
  sliding: boolean;
};

/** Spray thrown out when a drop hits the glass. */
type Spray = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  age: number;
};

const TAU = Math.PI * 2;
/** How long a hit takes to splash and settle, in seconds. */
const SPLASH = 0.45;
/** Downscale of the refraction source: cheaper and naturally blurred. */
const BG_SCALE = 4;
/** How much wider than itself a drop "sees" through its lens. */
const LENS = 4.5;
const SPRITE = 96;
/** A light drizzle: one small drop every couple of seconds on a 1440×1000 hero. */
const BASE_RATE = 0.55;

const rand = (a: number, b: number) => a + Math.random() * (b - a);

export function RainOnGlass() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const hero = canvas?.closest(".hero");
    if (!canvas || !ctx || !hero) return;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let drops: Drop[] = [];
    let spray: Spray[] = [];
    let width = 0;
    let height = 0;
    let dpr = 1;
    /** Drop sizes and slide speeds shrink on small screens. */
    let unit = 1;
    let spawnDebt = 0;
    let frame = 0;
    let last = 0;
    let visible = true;
    let bg: HTMLCanvasElement | null = null;
    const sprite = makeSprite();

    function makeSprite() {
      // Rim shading, inner glow and highlight, drawn once and scaled per drop.
      const c = document.createElement("canvas");
      c.width = c.height = SPRITE;
      const s = c.getContext("2d")!;
      const m = SPRITE / 2;
      const r = m - 1;
      let g = s.createRadialGradient(m - r * 0.2, m - r * 0.25, r * 0.15, m, m, r);
      g.addColorStop(0, "rgba(255,255,255,0.10)");
      g.addColorStop(0.7, "rgba(255,255,255,0)");
      g.addColorStop(0.86, "rgba(0,0,0,0.25)");
      g.addColorStop(1, "rgba(0,0,0,0.65)");
      s.fillStyle = g;
      s.beginPath();
      s.arc(m, m, r, 0, TAU);
      s.fill();
      // Light caught along the lower edge.
      g = s.createLinearGradient(0, m + r * 0.4, 0, m + r);
      g.addColorStop(0, "rgba(255,255,255,0)");
      g.addColorStop(1, "rgba(255,255,255,0.28)");
      s.fillStyle = g;
      s.beginPath();
      s.arc(m, m, r * 0.86, 0.15 * Math.PI, 0.85 * Math.PI);
      s.arc(m, m + r * 0.08, r * 0.7, 0.85 * Math.PI, 0.15 * Math.PI, true);
      s.fill();
      // A thin bright edge, so drops still read over the dark parts of the photo.
      s.strokeStyle = "rgba(255,255,255,0.22)";
      s.lineWidth = SPRITE * 0.025;
      s.beginPath();
      s.arc(m, m, r * 0.95, 0, TAU);
      s.stroke();
      // Specular highlight.
      s.fillStyle = "rgba(255,255,255,0.9)";
      s.beginPath();
      s.ellipse(m - r * 0.32, m - r * 0.42, r * 0.22, r * 0.13, -0.5, 0, TAU);
      s.fill();
      return c;
    }

    function findPhoto() {
      const img = hero!.querySelector<HTMLImageElement>(".hero-media img");
      return img && img.complete && img.naturalWidth ? img : null;
    }

    function buildBackground() {
      // A small, blurred copy of the photo laid out like object-fit: cover.
      const img = findPhoto();
      if (!img || !width) return;
      const c = document.createElement("canvas");
      c.width = Math.ceil(width / BG_SCALE);
      c.height = Math.ceil(height / BG_SCALE);
      const b = c.getContext("2d")!;
      const scale = Math.max(c.width / img.naturalWidth, c.height / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      b.filter = "blur(1px) brightness(1.6) contrast(1.1) saturate(1.3)";
      b.drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h);
      bg = c;
    }

    function resize() {
      const box = canvas!.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const wasEmpty = !width;
      width = box.width;
      height = box.height;
      dpr = Math.min(devicePixelRatio || 1, 2);
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      unit = Math.min(1, Math.max(0.6, width / 1200));
      drops = drops.filter((d) => d.x < width && d.y < height);
      buildBackground();
      if (wasEmpty) seed();
      if (!running()) draw(0);
    }

    function makeDrop(x: number, y: number, r: number, impact: boolean): Drop {
      return {
        x,
        y,
        r,
        age: 0,
        life: impact ? rand(18, 34) : rand(4, 9),
        wait: rand(0.4, 3),
        vy: 0,
        trail: 0,
        impact,
        sliding: false,
      };
    }

    function dropSize() {
      // Small droplets, with the odd heavier one that runs down the glass.
      const p = Math.random();
      const r = p < 0.65 ? rand(4.5, 8) : p < 0.9 ? rand(8, 13) : rand(15, 22);
      return r * unit;
    }

    function land() {
      const d = makeDrop(rand(0, width), rand(0, height * 0.95), dropSize(), true);
      drops.push(d);
      // The hit sprays a crown of droplets outward across the glass.
      const power = Math.min(1.6, d.r / (8 * unit));
      const n = Math.round(rand(8, 14) * (0.6 + power * 0.5));
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + rand(-0.3, 0.3);
        const speed = rand(140, 460) * unit * (0.6 + power * 0.5);
        spray.push({
          x: d.x + Math.cos(a) * d.r * 0.6,
          y: d.y + Math.sin(a) * d.r * 0.6,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          r: rand(0.8, 2.2) * unit * (0.7 + power * 0.3),
          age: 0,
        });
      }
    }

    function stepSpray(dt: number) {
      const drag = Math.exp(-9 * dt);
      const next: Spray[] = [];
      for (const p of spray) {
        p.age += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= drag;
        p.vy = p.vy * drag + 90 * unit * dt;
        if (p.age < SPLASH) next.push(p);
        else if (Math.random() < 0.65 && p.x > 0 && p.x < width && p.y < height) {
          // Settles on the glass as a tiny bead.
          const bead = makeDrop(p.x, p.y, p.r * 1.1, false);
          bead.age = 0.25;
          drops.push(bead);
        }
      }
      spray = next;
    }

    function drawSpray() {
      const c = ctx!;
      c.lineCap = "round";
      for (const p of spray) {
        const t = p.age / SPLASH;
        // A streak behind each droplet while it flies, shrinking as it slows.
        c.globalAlpha = 0.75 * (1 - t * 0.6);
        c.strokeStyle = "rgba(225,235,250,0.9)";
        c.lineWidth = p.r * 1.4;
        c.beginPath();
        c.moveTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035);
        c.lineTo(p.x, p.y);
        c.stroke();
        c.globalAlpha = 1 - t * 0.4;
        c.drawImage(sprite, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      }
      c.globalAlpha = 1;
    }

    function seed() {
      // Start with glass that's already a little wet.
      const n = Math.round(Math.min(26, (width * height) / 55000));
      for (let i = 0; i < n; i++) {
        const d = makeDrop(rand(0, width), rand(0, height), dropSize() * 0.8, false);
        d.life = rand(10, 30);
        d.age = rand(0, d.life * 0.6);
        d.wait = rand(2, 8);
        drops.push(d);
      }
    }

    function step(dt: number) {
      stepSpray(dt);
      spawnDebt += BASE_RATE * Math.min(1.2, Math.max(0.6, (width * height) / 1440000)) * dt;
      while (spawnDebt >= 1 && drops.length < 160) {
        land();
        spawnDebt -= 1;
      }

      const next: Drop[] = [];
      for (const d of drops) {
        d.age += dt;
        if (!d.sliding && d.impact && d.r > 13 * unit && d.age > d.wait) d.sliding = true;
        if (d.sliding) {
          // Stop-start: water catches on the glass, then lets go.
          if (Math.random() < dt * 1.6) d.vy *= 0.15;
          d.vy = Math.min(d.vy + 260 * unit * dt, (60 + d.r * 14) * unit);
          const dy = d.vy * dt;
          d.y += dy;
          d.x += rand(-0.25, 0.25) * dy * 0.15;
          d.trail += dy;
          d.age = Math.min(d.age, d.life - 1.5);
          if (d.trail > rand(7, 16) * unit) {
            d.trail = 0;
            next.push(makeDrop(d.x + rand(-1, 1), d.y - d.r * 1.1, d.r * rand(0.22, 0.36), false));
            d.r *= 0.985;
            if (d.r < 9 * unit) d.sliding = false;
          }
        }
        if (d.age < d.life && d.y - d.r < height) next.push(d);
      }

      // Running drops swallow the drops in their path.
      for (const a of next) {
        if (!a.sliding || a.r === 0) continue;
        for (const b of next) {
          if (b === a || b.r === 0) continue;
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const reach = a.r + b.r * 0.6;
          if (dx * dx + dy * dy < reach * reach) {
            a.r = Math.min(Math.sqrt(a.r * a.r + b.r * b.r), 22 * unit);
            b.r = 0;
          }
        }
      }
      drops = next.filter((d) => d.r > 0);
    }

    function draw(_dt: number) {
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, width, height);
      if (!bg) buildBackground();
      for (const d of drops) drawDrop(d);
      drawSpray();
    }

    function drawDrop(d: Drop) {
      const c = ctx!;
      // Grow in on impact, shrink away as it evaporates.
      const grow = d.impact ? Math.min(1, d.age / 0.04) : Math.min(1, d.age / 0.25);
      const fade = Math.min(1, (d.life - d.age) / 1.4);
      const r = d.r * (0.4 + 0.6 * grow) * (0.55 + 0.45 * fade);
      const alpha = Math.min(1, grow * 1.5) * fade;
      if (r < 0.4 || alpha <= 0) return;
      let rx = r * (d.sliding ? 0.92 : 1);
      let ry = r * (d.sliding ? 1.12 : 0.96);

      if (d.impact && d.age < SPLASH) {
        const p = d.age / SPLASH;
        // Shock ring racing out from the hit.
        c.globalAlpha = (1 - p) * 0.6;
        c.strokeStyle = "#fff";
        c.lineWidth = 1.4 * (1 - p) + 0.4;
        c.beginPath();
        c.ellipse(d.x, d.y, rx * (1.2 + p * 3.5), ry * (1.2 + p * 3.5), 0, 0, TAU);
        c.stroke();
        // The drop flattens on impact, then wobbles back into a bead.
        const wobble = Math.exp(-d.age * 9) * Math.cos(d.age * 38);
        rx *= 1 + 0.5 * wobble;
        ry *= 1 - 0.35 * wobble;
      }

      c.globalAlpha = alpha * 0.4;
      c.fillStyle = "#000";
      c.beginPath();
      c.ellipse(d.x, d.y + r * 0.22, rx, ry, 0, 0, TAU);
      c.fill();

      c.globalAlpha = alpha;
      c.save();
      c.beginPath();
      c.ellipse(d.x, d.y, rx, ry, 0, 0, TAU);
      c.clip();
      if (bg) {
        // The drop is a lens: it shows a wider patch of the city, flipped.
        const s = (r * LENS) / BG_SCALE;
        const sx = Math.min(Math.max(d.x / BG_SCALE - s, 0), bg.width - 2 * s);
        const sy = Math.min(Math.max(d.y / BG_SCALE - s, 0), bg.height - 2 * s);
        c.translate(d.x, d.y);
        c.scale(1, -1);
        if (sx >= 0 && sy >= 0) c.drawImage(bg, sx, sy, 2 * s, 2 * s, -rx, -ry, 2 * rx, 2 * ry);
      } else {
        c.fillStyle = "rgba(190,200,220,0.18)";
        c.fill();
      }
      c.restore();
      c.drawImage(sprite, d.x - rx, d.y - ry, 2 * rx, 2 * ry);
      c.globalAlpha = 1;
    }

    function running() {
      return (
        visible &&
        !document.hidden &&
        !reducedMotion.matches &&
        document.documentElement.dataset.motion !== "off"
      );
    }

    function tick(now: number) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      step(dt);
      draw(dt);
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      if (reducedMotion.matches) {
        // A still, rain-beaded window instead of moving drops.
        cancelAnimationFrame(frame);
        frame = 0;
        drops = drops.filter((d) => !d.sliding);
        spray = [];
        for (const d of drops) d.age = Math.min(d.age, d.life * 0.5);
        draw(0);
        return;
      }
      if (running() && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      } else if (!running() && frame) {
        // Pausing freezes the drops where they are.
        cancelAnimationFrame(frame);
        frame = 0;
      }
    }

    const photo = hero.querySelector<HTMLImageElement>(".hero-media img");
    const onPhoto = () => {
      buildBackground();
      if (!running()) draw(0);
    };
    photo?.addEventListener("load", onPhoto);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    visibilityObserver.observe(canvas);
    const motionObserver = new MutationObserver(sync);
    motionObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-motion"],
    });
    reducedMotion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    resize();
    sync();

    return () => {
      cancelAnimationFrame(frame);
      photo?.removeEventListener("load", onPhoto);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      motionObserver.disconnect();
      reducedMotion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-rain" aria-hidden="true" />;
}
