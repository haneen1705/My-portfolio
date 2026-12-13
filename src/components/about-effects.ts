/* Effects for the About hero: the band's letter scramble and the pixel swap
   between portraits. Plain DOM/canvas, no React state per frame. */

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/*+";
const rnd = () => CHARS[Math.floor(Math.random() * CHARS.length)];

/* Letter scramble: a one-letter wave of random glyphs runs left to right;
   behind it letters settle on the new word, ahead of it the old word holds. */
export function scrambleText(
  write: (s: string) => void,
  from: string,
  to: string,
  { tick = 40, step = 0.35 } = {},
): () => void {
  const slots = [...to].map((ch, n) => ({
    ch,
    at: ch === " " ? 0 : 1 + Math.round(n * step),
    tail: from[n] && from[n] !== " " ? from[n] : rnd(),
  }));
  let f = 0;
  const id = window.setInterval(() => {
    let out = "";
    let settled = 0;
    for (const s of slots) {
      if (f >= s.at) {
        out += s.ch;
        settled++;
      } else if (s.at - f <= 1) out += rnd();
      else out += s.tail;
    }
    write(out);
    f++;
    if (settled === slots.length) window.clearInterval(id);
  }, tick);
  return () => window.clearInterval(id);
}

/* Where an object-fit: contain, bottom-centred image actually paints inside
   its box. */
function contentRect(img: HTMLImageElement, box: DOMRect) {
  const r = img.getBoundingClientRect();
  const s = Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight);
  const w = img.naturalWidth * s;
  const h = img.naturalHeight * s;
  return {
    x: r.left - box.left + (r.width - w) / 2,
    y: r.top - box.top + (r.height - h),
    w,
    h,
  };
}

function sheet(img: HTMLImageElement, box: DOMRect, dpr: number, W: number, H: number) {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const q = contentRect(img, box);
  c.getContext("2d")!.drawImage(img, q.x * dpr, q.y * dpr, q.w * dpr, q.h * dpr);
  return c;
}

/* The same shape filled with the page colour, so the running word never
   shows through a portrait that is half swapped. */
function silhouette(src: HTMLCanvasElement, color: string) {
  const c = document.createElement("canvas");
  c.width = src.width;
  c.height = src.height;
  const x = c.getContext("2d")!;
  x.drawImage(src, 0, 0);
  x.globalCompositeOperation = "source-in";
  x.fillStyle = color;
  x.fillRect(0, 0, c.width, c.height);
  return c;
}

function alphaGrid(src: HTMLCanvasElement, cols: number, rows: number) {
  const m = document.createElement("canvas");
  m.width = cols;
  m.height = rows;
  const x = m.getContext("2d", { willReadFrequently: true })!;
  x.drawImage(src, 0, 0, cols, rows);
  return x.getImageData(0, 0, cols, rows).data;
}

const DUR = 950;
const CELL_MS = 200;
const FADE_TAIL = 0.25;

/* Pixel swap: the box is cut into ~24px squares; each square, at its own
   moment, trades the old portrait for the new one. Moments are random noise
   smoothed with the neighbours, so the change grows in clusters, on an eased
   clock (slow start, fast middle, slow end). The last quarter also fades
   whatever is left of the old portrait. Calls onDone when the canvas holds
   the finished new portrait. Returns a cancel function. */
export function pixelSwap(
  canvas: HTMLCanvasElement,
  a: HTMLImageElement,
  b: HTMLImageElement,
  bg: string,
  onDone: () => void,
): () => void {
  const box = canvas.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = Math.max(1, Math.round(box.width * dpr));
  const H = Math.max(1, Math.round(box.height * dpr));
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  const srcA = sheet(a, box, dpr, W, H);
  const srcB = sheet(b, box, dpr, W, H);
  const cols = Math.max(12, Math.round(box.width / 24));
  const rows = Math.max(12, Math.round(box.height / 24));
  const alA = alphaGrid(srcA, cols, rows);
  const alB = alphaGrid(srcB, cols, rows);
  const noise = Float32Array.from({ length: cols * rows }, Math.random);
  const bw = W / cols;
  const bh = H / rows;
  const cells: { x: number; y: number; t0: number }[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const n = r * cols + c;
      if (alA[n * 4 + 3] < 8 && alB[n * 4 + 3] < 8) continue;
      let acc = noise[n] * 2;
      let w = 2;
      if (c > 0) (acc += noise[n - 1]), w++;
      if (c < cols - 1) (acc += noise[n + 1]), w++;
      if (r > 0) (acc += noise[n - cols]), w++;
      if (r < rows - 1) (acc += noise[n + cols]), w++;
      cells.push({ x: c * bw, y: r * bh, t0: acc / w });
    }
  }
  let lo = 1;
  let hi = 0;
  for (const k of cells) {
    lo = Math.min(lo, k.t0);
    hi = Math.max(hi, k.t0);
  }
  for (const k of cells) k.t0 = ((k.t0 - lo) / (hi - lo || 1)) * (DUR - CELL_MS);
  cells.sort((p, q) => p.t0 - q.t0);

  const remA = document.createElement("canvas");
  remA.width = W;
  remA.height = H;
  const rA = remA.getContext("2d")!;
  rA.drawImage(srcA, 0, 0);
  const remB = document.createElement("canvas");
  remB.width = W;
  remB.height = H;
  const rB = remB.getContext("2d")!;
  const bdOld = silhouette(srcA, bg);
  const bgB = silhouette(srcB, bg);
  const bdNew = document.createElement("canvas");
  bdNew.width = W;
  bdNew.height = H;
  const nB = bdNew.getContext("2d")!;

  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(srcA, 0, 0);

  let sw = 0;
  let land = 0;
  let raf = 0;
  const t00 = performance.now();
  const frame = (ts: number) => {
    const lin = Math.min(1, (ts - t00) / DUR);
    const e = lin < 0.5 ? 4 * lin ** 3 : 1 - (-2 * lin + 2) ** 3 / 2;
    const t = e * DUR;
    const fadeFrom = DUR * (1 - FADE_TAIL);
    const fadeOut = t < fadeFrom ? 1 : Math.max(0, 1 - (t - fadeFrom) / (DUR - fadeFrom));
    while (sw < cells.length && cells[sw].t0 <= t) {
      const k = cells[sw++];
      rA.clearRect(k.x - 0.5, k.y - 0.5, bw + 1, bh + 1);
      nB.drawImage(bgB, k.x, k.y, bw, bh, k.x, k.y, bw, bh);
    }
    while (land < cells.length && cells[land].t0 + CELL_MS <= t) {
      const k = cells[land++];
      rB.drawImage(srcB, k.x, k.y, bw, bh, k.x, k.y, bw, bh);
    }
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = fadeOut;
    ctx.drawImage(bdOld, 0, 0);
    ctx.drawImage(remA, 0, 0);
    ctx.globalAlpha = 1;
    ctx.drawImage(bdNew, 0, 0);
    ctx.drawImage(remB, 0, 0);
    for (let n = land; n < sw; n++) {
      const k = cells[n];
      const p = Math.min(1, (t - k.t0) / CELL_MS);
      ctx.globalAlpha = (1 - p) * fadeOut;
      ctx.drawImage(srcA, k.x, k.y, bw, bh, k.x, k.y, bw, bh);
      ctx.globalAlpha = p;
      ctx.drawImage(srcB, k.x, k.y, bw, bh, k.x, k.y, bw, bh);
    }
    ctx.globalAlpha = 1;
    if (land >= cells.length || lin >= 1) {
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(srcB, 0, 0);
      onDone();
      return;
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
