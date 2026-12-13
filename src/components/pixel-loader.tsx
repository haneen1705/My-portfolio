"use client";

import { useEffect, useRef, useState } from "react";

/*
 * Full-screen page loader: the portrait of Haneen and her cat is broken into
 * colour blocks, each row is pixel-sorted by brightness, and the blocks slide
 * back into place before the mosaic sharpens into the real photo.
 *
 * It plays on every page load (about two seconds). An inline script in the
 * layout sets <html data-loader="run"> before first paint, so the overlay
 * covers the page immediately and never shows when JavaScript is off.
 */

const IMAGE_SRC = "/assets/loader-portrait.webp";
const BACKGROUND = "#191918";
const ACCENT = [169, 220, 7]; // --accent #a9dc07
// Where to keep the photo when it is cropped to fill the screen (0-1).
const FOCUS_X = 0.56; // between the cat and Haneen, leaning to her face
const FOCUS_Y = 0.2; // keep heads in view, crop the skirt first

// Timeline, about 2 s in total: sort 0-1.33 s, sharpen to 1.6 s, fade to 2 s.
const SORT_DURATION = 950; // blocks travel from sorted to real position
const ROW_STAGGER = 280; // extra delay spread across rows
const JITTER = 100;
const SHARPEN_STEP = 90; // ms per sharpening step
const SHARPEN_DIVISORS = [2, 4, 8]; // block size / divisor, then the full photo
const HOLD = 60; // time the sharp photo stays before the fade
const FADE = 350;
const MAX_WAIT = 6000; // never block the site longer than this for `load`

export const pixelLoaderBootScript = `document.documentElement.dataset.loader="run";`;

type Block = {
  x: number; // final column
  fromX: number; // sorted column
  y: number;
  delay: number;
  r: number;
  g: number;
  b: number;
  grey: number;
  sr: number; // start colour: lime for light blocks, grey for dark ones
  sg: number;
  sb: number;
};

const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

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
    if (!ctx) return finishNow();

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

    function finishNow() {
      html.dataset.loader = "done";
      setMounted(false);
    }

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

      // Full-screen "cover" fit: fills the screen edge to edge, cropping
      // around the focus point.
      const scale = Math.max(vw / img.naturalWidth, vh / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      const ox = Math.min(0, Math.max(vw - w, vw / 2 - w * FOCUS_X));
      const oy = (vh - h) * FOCUS_Y;

      if (reduced) {
        ctx!.drawImage(img, ox, oy, w, h);
        pageLoaded.then(() => timers.push(window.setTimeout(fadeOut, 400)));
        return;
      }

      // Block size: ~72 blocks across wide screens, ~36 across phones.
      const size = vw / (vw < 640 ? 36 : 72);
      const cols = Math.ceil(w / size);
      const rows = Math.ceil(h / size);

      const sample = document.createElement("canvas");
      sample.width = cols;
      sample.height = rows;
      const sctx = sample.getContext("2d", { willReadFrequently: true })!;
      sctx.drawImage(img, 0, 0, cols, rows);
      const data = sctx.getImageData(0, 0, cols, rows).data;

      const blocks: Block[] = [];
      for (let y = 0; y < rows; y++) {
        const row: Block[] = [];
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4;
          const a = data[i + 3];
          if (a < 60) continue;
          // Only blocks that land on screen.
          const px = ox + x * size;
          const py = oy + y * size;
          if (px + size < 0 || px > vw || py + size < 0 || py > vh) continue;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const grey = 0.299 * r + 0.587 * g + 0.114 * b;
          const lime = grey > 150;
          const shade = 0.55 + (0.45 * grey) / 255;
          row.push({
            x,
            fromX: x,
            y,
            delay: 0,
            r,
            g,
            b,
            grey,
            sr: lime ? ACCENT[0] * shade : grey,
            sg: lime ? ACCENT[1] * shade : grey,
            sb: lime ? ACCENT[2] * shade : grey,
          });
        }
        // Pixel sort: the row's visible slots, refilled darkest to lightest.
        const slots = row.map((block) => block.x);
        const sorted = [...row].sort((p, q) => p.grey - q.grey);
        sorted.forEach((block, k) => (block.fromX = slots[k]));
        // Bottom rows settle first, sweeping up to the face.
        const rowDelay = ((rows - y) / rows) * ROW_STAGGER;
        for (const block of row) {
          block.delay = rowDelay + Math.random() * JITTER;
          blocks.push(block);
        }
      }

      const sortEnd = SORT_DURATION + ROW_STAGGER + JITTER;
      const pixelated = document.createElement("canvas");
      const pctx = pixelated.getContext("2d")!;

      const start = performance.now();

      function drawBlocks(now: number) {
        const t = now - start;
        ctx!.clearRect(0, 0, vw, vh);
        const gap = size > 8 ? 1 : 0;
        for (const block of blocks) {
          const p = Math.min(Math.max((t - block.delay) / SORT_DURATION, 0), 1);
          const e = easeInOut(p);
          const col = block.fromX + (block.x - block.fromX) * e;
          // Colour blooms from lime and greys into the real photo.
          const r = Math.round(block.sr + (block.r - block.sr) * e);
          const g = Math.round(block.sg + (block.g - block.sg) * e);
          const b = Math.round(block.sb + (block.b - block.sb) * e);
          ctx!.fillStyle = `rgb(${r},${g},${b})`;
          ctx!.fillRect(
            ox + col * size,
            oy + block.y * size,
            size - gap * (1 - e),
            size - gap * (1 - e),
          );
        }
        if (t < sortEnd) raf = requestAnimationFrame(drawBlocks);
        else sharpen(0);
      }

      function sharpen(step: number) {
        if (cancelled) return;
        ctx!.clearRect(0, 0, vw, vh);
        if (step < SHARPEN_DIVISORS.length) {
          const c = cols * SHARPEN_DIVISORS[step];
          const r = Math.ceil((h / w) * c);
          pixelated.width = c;
          pixelated.height = r;
          pctx.clearRect(0, 0, c, r);
          pctx.drawImage(img, 0, 0, c, r);
          ctx!.imageSmoothingEnabled = false;
          ctx!.drawImage(pixelated, 0, 0, c, r, ox, oy, w, (r / c) * w);
          timers.push(window.setTimeout(() => sharpen(step + 1), SHARPEN_STEP));
          return;
        }
        ctx!.imageSmoothingEnabled = true;
        ctx!.imageSmoothingQuality = "high";
        ctx!.drawImage(img, ox, oy, w, h);
        pageLoaded.then(() => timers.push(window.setTimeout(fadeOut, HOLD)));
      }

      raf = requestAnimationFrame(drawBlocks);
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
      <canvas ref={canvasRef} className="pixel-loader__canvas" aria-hidden="true" />
      <span className="visually-hidden">Loading Haneen&apos;s portfolio</span>
    </div>
  );
}
