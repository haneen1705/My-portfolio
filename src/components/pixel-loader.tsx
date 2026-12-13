"use client";

import { useEffect, useRef, useState } from "react";

/*
 * Page loader: the portrait of Haneen and her cat forms out of drifting pixel
 * dust, like a disintegration played in reverse. Tiny particles blow in from
 * the right and settle left to right into the photo, then the sharp photo
 * fades in under them and the loader fades out to the site.
 *
 * It plays on every page load (about four seconds). An inline script in the
 * layout sets <html data-loader="run"> before first paint, so the overlay
 * covers the page immediately and never shows when JavaScript is off.
 */

const IMAGE_SRC = "/assets/loader-portrait.webp";
const BACKGROUND = "#191918";
const ACCENT = [169, 220, 7]; // --accent #a9dc07

// Size: the photo is fitted inside this share of the screen, never cropped.
const MAX_HEIGHT = 0.6;
const MAX_WIDTH = 0.82;

// Particle size in CSS pixels once it has landed.
const PARTICLE = 3;

// Timeline, about 4 s in total.
const SWEEP = 1700; // time for the assembly front to cross the photo
const FLIGHT = 1300; // each particle's flight from dust to its place
const SHARPEN = 450; // sharp photo fades in over the settled dust
const HOLD = 300; // time the photo stays before the loader fades
const FADE = 600;
const MAX_WAIT = 8000; // never block the site longer than this for `load`

// Room around the photo that the dust drifts through.
const DRIFT_X = 420;
const DRIFT_Y = 130;

export const pixelLoaderBootScript = `document.documentElement.dataset.loader="run";`;

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

export function PixelLoader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mounted, setMounted] = useState(true);

  useEffect(() => {
    const html = document.documentElement;
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (html.dataset.loader !== "run" || !root || !canvas) {
      setMounted(false);
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      html.dataset.loader = "done";
      setMounted(false);
      return;
    }

    let raf = 0;
    let cancelled = false;
    const timers: number[] = [];
    const reduced =
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      html.dataset.motion === "off";

    const pageLoaded = new Promise<void>((resolve) => {
      if (document.readyState === "complete") resolve();
      else window.addEventListener("load", () => resolve(), { once: true });
      timers.push(window.setTimeout(resolve, MAX_WAIT));
    });

    function fadeOut() {
      if (cancelled) return;
      root!.classList.add("is-leaving");
      // Unlock the page as the fade starts so it feels instant.
      html.dataset.loader = "leaving";
      timers.push(
        window.setTimeout(() => {
          html.dataset.loader = "done";
          setMounted(false);
        }, reduced ? 250 : FADE),
      );
    }

    const img = new Image();
    img.decoding = "async";
    img.src = IMAGE_SRC;
    img
      .decode()
      .catch(() => undefined)
      .then(() => {
        if (cancelled) return;
        if (!img.naturalWidth) return pageLoaded.then(fadeOut);
        run();
      });

    function run() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      canvas!.width = Math.round(vw * dpr);
      canvas!.height = Math.round(vh * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      // "Contain" inside a share of the screen, centred.
      const scale = Math.min(
        (vh * MAX_HEIGHT) / img.naturalHeight,
        (vw * MAX_WIDTH) / img.naturalWidth,
      );
      const w = Math.round(img.naturalWidth * scale);
      const h = Math.round(img.naturalHeight * scale);
      const ox = Math.round((vw - w) / 2);
      const oy = Math.round((vh - h) / 2);

      const drawPhoto = (alpha: number) => {
        ctx!.globalAlpha = alpha;
        ctx!.imageSmoothingEnabled = true;
        ctx!.imageSmoothingQuality = "high";
        ctx!.drawImage(img, ox, oy, w, h);
        ctx!.globalAlpha = 1;
      };

      if (reduced) {
        drawPhoto(1);
        pageLoaded.then(() => timers.push(window.setTimeout(fadeOut, 600)));
        return;
      }

      const cols = Math.ceil(w / PARTICLE);
      const rows = Math.ceil(h / PARTICLE);
      const sample = document.createElement("canvas");
      sample.width = cols;
      sample.height = rows;
      const sctx = sample.getContext("2d", { willReadFrequently: true })!;
      sctx.drawImage(img, 0, 0, cols, rows);
      const data = sctx.getImageData(0, 0, cols, rows).data;

      // Particles live in flat typed arrays: target, drift offset, delay,
      // start colour (lime or grey) and final colour.
      const max = cols * rows;
      const tx = new Float32Array(max);
      const ty = new Float32Array(max);
      const dx = new Float32Array(max);
      const dy = new Float32Array(max);
      const delay = new Float32Array(max);
      const from = new Float32Array(max * 3);
      const to = new Float32Array(max * 4);
      let count = 0;

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4;
          const a = data[i + 3];
          if (a < 70) continue;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const grey = 0.299 * r + 0.587 * g + 0.114 * b;
          tx[count] = x * PARTICLE;
          ty[count] = y * PARTICLE;
          // Dust blows in from the right and a little above, like wind.
          const spread = 0.35 + Math.random() * 0.65;
          dx[count] = (80 + Math.random() * 300) * spread;
          dy[count] = (-110 + Math.random() * 140) * spread;
          // The front sweeps left to right, ragged at the edge.
          delay[count] =
            (x / cols) * SWEEP * 0.85 + Math.random() * SWEEP * 0.3;
          const lime = grey > 150;
          const shade = 0.55 + (0.45 * grey) / 255;
          from[count * 3] = lime ? ACCENT[0] * shade : grey;
          from[count * 3 + 1] = lime ? ACCENT[1] * shade : grey;
          from[count * 3 + 2] = lime ? ACCENT[2] * shade : grey;
          to[count * 4] = r;
          to[count * 4 + 1] = g;
          to[count * 4 + 2] = b;
          to[count * 4 + 3] = a / 255;
          count++;
        }
      }

      // Particles are written straight into a pixel buffer covering the photo
      // and the area the dust drifts through, then drawn in one call.
      const bx = Math.max(0, ox);
      const by = Math.max(0, oy - DRIFT_Y);
      const bw = Math.min(vw - bx, w + DRIFT_X);
      const bh = Math.min(vh - by, h + DRIFT_Y * 2);
      const buffer = document.createElement("canvas");
      buffer.width = bw;
      buffer.height = bh;
      const bctx = buffer.getContext("2d")!;
      const frame = bctx.createImageData(bw, bh);
      const pixels = frame.data;

      const travelEnd = SWEEP * 1.15 + FLIGHT;
      const start = performance.now();

      function tick(now: number) {
        const t = now - start;
        pixels.fill(0);
        for (let k = 0; k < count; k++) {
          const p = (t - delay[k]) / FLIGHT;
          if (p <= 0) continue;
          const e = p >= 1 ? 1 : easeOutCubic(p);
          const inv = 1 - e;
          // A little sway on the way in so the dust doesn't fly in lines.
          const px = (ox - bx + tx[k] + dx[k] * inv) | 0;
          const py =
            (oy - by + ty[k] + dy[k] * inv + Math.sin(p * 6 + k) * 6 * inv) |
            0;
          const alpha = Math.min(1, p * 1.6) * to[k * 4 + 3] * 255;
          // Colour lags behind position so the lime and grey stay visible.
          const c = p >= 1 ? 1 : p * p;
          const r = from[k * 3] + (to[k * 4] - from[k * 3]) * c;
          const g = from[k * 3 + 1] + (to[k * 4 + 1] - from[k * 3 + 1]) * c;
          const b = from[k * 3 + 2] + (to[k * 4 + 2] - from[k * 3 + 2]) * c;
          // Specks are 1 px in flight and grow to full size as they land.
          const size = e > 0.85 ? PARTICLE : e > 0.4 ? 2 : 1;
          for (let yy = 0; yy < size; yy++) {
            const row = py + yy;
            if (row < 0 || row >= bh) continue;
            for (let xx = 0; xx < size; xx++) {
              const col = px + xx;
              if (col < 0 || col >= bw) continue;
              const o = (row * bw + col) * 4;
              pixels[o] = r;
              pixels[o + 1] = g;
              pixels[o + 2] = b;
              pixels[o + 3] = alpha;
            }
          }
        }
        bctx.putImageData(frame, 0, 0);
        ctx!.clearRect(0, 0, vw, vh);
        ctx!.imageSmoothingEnabled = false;
        ctx!.drawImage(buffer, bx, by);

        // The sharp photo fades in over the settled dust.
        const s = (t - travelEnd) / SHARPEN;
        if (s > 0) drawPhoto(Math.min(1, s));

        if (s < 1) raf = requestAnimationFrame(tick);
        else
          pageLoaded.then(() => timers.push(window.setTimeout(fadeOut, HOLD)));
      }

      raf = requestAnimationFrame(tick);
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
    };
  }, []);

  if (!mounted) return null;

  return (
    <div
      ref={rootRef}
      className="pixel-loader"
      role="status"
      aria-live="polite"
      style={{ background: BACKGROUND }}
    >
      <canvas
        ref={canvasRef}
        className="pixel-loader__canvas"
        aria-hidden="true"
      />
      <span className="visually-hidden">Loading Haneen&apos;s portfolio</span>
    </div>
  );
}
