"use client";

import { useEffect, useRef, useState } from "react";

/*
 * Page loader: the portrait of Haneen and her cat forms out of pixel dust,
 * like a disintegration played in reverse. Tiny particles fly in as separate
 * streams from different sides, merge into one whirl around the photo and
 * settle into place, then the
 * sharp photo fades in under them and the loader fades out to the site.
 *
 * It plays on every page load (about three seconds). An inline script in the
 * layout sets <html data-loader="run"> before first paint, so the overlay
 * covers the page immediately and never shows when JavaScript is off.
 */

const IMAGE_SRC = "/assets/loader-portrait.webp";
const BACKGROUND = "#191918";
const ACCENT = [169, 220, 7]; // --accent #a9dc07

// Size: the photo is fitted inside this share of the screen, never cropped.
const MAX_HEIGHT = 0.42;
const MAX_WIDTH = 0.78;
// Space kept under the photo for the line and the counter.
const CAPTION = 44;

// Particle size in CSS pixels once it has landed.
const PARTICLE = 3;

// Timeline, about 3 s in total.
const STAGGER = 550; // particles set off at random times within this window
const FLIGHT = 1600; // each particle's spiral from the edge to its place
const SHARPEN = 300; // sharp photo fades in over the settled dust
const HOLD = 150; // time the photo stays before the loader fades
const FADE = 450;
const MAX_WAIT = 8000; // never block the site longer than this for `load`

// Spiral: share of particles that make two full extra turns instead of one.
const DOUBLE_TURN = 0.35;

// Streams: the dust arrives as this many separate arms from different sides,
// each setting off a little after the last.
const STREAMS = 5;
const STREAM_WIDTH = 0.3; // angular spread of one stream, in radians
const STREAM_GAP = 90; // ms between one stream's start and the next

// One of these is shown at random under the counter on each visit.
export const LOADER_LINES = [
  "Gathering a little chaos…",
  "Adding a lot of intention…",
  "Herding pixels into place…",
  "Not yet, a little more detail…",
  "Convincing Pluto to sit still…",
  "Aligning everything to the grid (mostly)…",
  "Pouring another coffee…",
  "Sketching, erasing, sketching again…",
  "Choosing the perfect shade of lime…",
  "Moving one pixel to the left…",
  "Working fast, living slow…",
];

export const pixelLoaderBootScript = `document.documentElement.dataset.loader="run";`;

const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);
const easeOutQuint = (t: number) => 1 - Math.pow(1 - t, 5);
const TAU = Math.PI * 2;

export function PixelLoader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const lineRef = useRef<HTMLParagraphElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);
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
    let shown = -1;
    const setCount = (value: number) => {
      const n = Math.max(0, Math.min(100, Math.round(value)));
      if (n !== shown && countRef.current) {
        countRef.current.textContent = String(n);
        shown = n;
      }
    };
    if (lineRef.current) {
      lineRef.current.textContent =
        LOADER_LINES[Math.floor(Math.random() * LOADER_LINES.length)];
    }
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
        window.setTimeout(
          () => {
            html.dataset.loader = "done";
            setMounted(false);
          },
          reduced ? 250 : FADE,
        ),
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
      const oy = Math.round((vh - h - CAPTION) / 2);

      // The caption sits right under the photo, as wide as it.
      const meta = metaRef.current;
      if (meta) {
        meta.style.left = `${ox}px`;
        meta.style.top = `${oy + h + 16}px`;
        meta.style.width = `${w}px`;
        meta.classList.add("is-visible");
      }

      const drawPhoto = (alpha: number) => {
        ctx!.globalAlpha = alpha;
        ctx!.imageSmoothingEnabled = true;
        ctx!.imageSmoothingQuality = "high";
        ctx!.drawImage(img, ox, oy, w, h);
        ctx!.globalAlpha = 1;
      };

      if (reduced) {
        drawPhoto(1);
        setCount(100);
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

      // Particles live in flat typed arrays, in polar coordinates around the
      // photo's centre: start angle and radius, how far they turn, target
      // radius, delay, start colour (lime or grey) and final colour.
      const cx = ox + w / 2;
      const cy = oy + h / 2;
      const edge = Math.hypot(vw, vh) / 2;
      const max = cols * rows;
      const angle0 = new Float32Array(max);
      const radius0 = new Float32Array(max);
      const turn = new Float32Array(max);
      const radius1 = new Float32Array(max);
      const streamAngle = Array.from(
        { length: STREAMS },
        (_, i) => (i / STREAMS) * TAU + (Math.random() - 0.5) * 0.6,
      );
      const streamOrder = streamAngle
        .map((_, i) => i)
        .sort(() => Math.random() - 0.5);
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
          // Target, relative to the centre of the photo.
          const fx = ox + x * PARTICLE - cx;
          const fy = oy + y * PARTICLE - cy;
          const targetAngle = Math.atan2(fy, fx);
          radius1[count] = Math.hypot(fx, fy);
          // Start in one of the streams beyond the screen edge, strung out
          // along it like a comet's tail.
          const stream = (Math.random() * STREAMS) | 0;
          const spread = (Math.random() + Math.random() - 1) * STREAM_WIDTH;
          angle0[count] = streamAngle[stream] + spread;
          radius0[count] = edge * (0.55 + Math.random() * 0.7);
          // Always turn the same way (counter-clockwise on screen), so the
          // dust reads as one swirl, by a different amount per particle.
          let delta = (targetAngle - angle0[count]) % TAU;
          if (delta > 0) delta -= TAU;
          // Extra turns must be whole revolutions to end on the target.
          turn[count] = delta - TAU * (Math.random() < DOUBLE_TURN ? 2 : 1);
          delay[count] =
            streamOrder[stream] * STREAM_GAP +
            Math.random() * (STAGGER - STREAM_GAP * (STREAMS - 1));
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

      // Particles are written straight into a screen-sized pixel buffer,
      // then drawn in one call.
      const bw = Math.ceil(vw);
      const bh = Math.ceil(vh);
      const buffer = document.createElement("canvas");
      buffer.width = bw;
      buffer.height = bh;
      const bctx = buffer.getContext("2d")!;
      const frame = bctx.createImageData(bw, bh);
      const pixels = frame.data;

      const travelEnd = STAGGER + FLIGHT;
      const start = performance.now();

      function tick(now: number) {
        const t = now - start;
        pixels.fill(0);
        for (let k = 0; k < count; k++) {
          const p = (t - delay[k]) / FLIGHT;
          if (p <= 0) continue;
          const e = p >= 1 ? 1 : easeOutQuart(p);
          // Spiral in: a fast swirl around the photo, then a long settle. The
          // angle settles a little sooner than the radius so the silhouette
          // shows while the dust is still tightening.
          const a = angle0[k] + turn[k] * (p >= 1 ? 1 : easeOutQuint(p));
          const rad = radius0[k] + (radius1[k] - radius0[k]) * e;
          const px = Math.round(cx + Math.cos(a) * rad);
          const py = Math.round(cy + Math.sin(a) * rad);
          const alpha = Math.min(1, p * 3) * to[k * 4 + 3] * 255;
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

        // The sharp photo fades in as the dust fades out, so no square
        // particle edges are left sticking out of its soft outline.
        const s = (t - travelEnd) / SHARPEN;
        const sharp = Math.min(1, Math.max(0, s));
        if (sharp < 1) {
          ctx!.globalAlpha = 1 - sharp;
          ctx!.imageSmoothingEnabled = false;
          ctx!.drawImage(buffer, 0, 0);
          ctx!.globalAlpha = 1;
        }
        if (sharp > 0) drawPhoto(sharp);

        // The counter follows the animation and hits 100 with the sharp photo.
        const progress = Math.min(1, t / (travelEnd + SHARPEN));
        setCount(100 * (1 - Math.pow(1 - progress, 1.6)));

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
      <div ref={metaRef} className="pixel-loader__meta" aria-hidden="true">
        <p ref={lineRef} className="pixel-loader__line" />
        <p className="pixel-loader__count">
          <span ref={countRef}>0</span>
          <span className="pixel-loader__percent">%</span>
        </p>
      </div>
    </div>
  );
}
