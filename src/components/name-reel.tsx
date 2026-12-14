"use client";
import { useEffect, useRef } from "react";

const NAME = "HANEEN AL-METWALLY";
const VIDEO = "/assets/footer/name-reel";
const POSTER = `${VIDEO}-poster.jpg`;

/**
 * Footer signature: Haneen's name set edge to edge as a mask. The footer's
 * background film plays under a dark wash, and the letters cut through that
 * wash so the same film shows through them, lined up exactly.
 *
 * Canvas is used for the clipping so the effect is identical in every browser
 * (CSS can't clip video to live text). Reduced motion and the site's Pause
 * motion switch show a still frame.
 */
export function NameReel() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current!;
    const canvas = nameRef.current!;
    const video = videoRef.current!;
    const ctx = canvas.getContext("2d")!;
    // The whole footer's backdrop (rendered by the page, inside <footer>).
    const film = wrap
      .closest("footer")
      ?.querySelector<HTMLCanvasElement>(".footer-film");
    const fctx = film?.getContext("2d");
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const poster = new Image();
    poster.src = POSTER;

    let lines: string[] = [NAME];
    let font = "";
    let fontSize = 0;
    let lineGap = 0;
    let ascent = 0;
    let frame = 0;
    let lastDraw = 0;
    let visible = false;

    const motionOn = () =>
      !reducedMotion.matches &&
      document.documentElement.dataset.motion !== "off";

    function source(): CanvasImageSource | null {
      if (video.readyState >= 2) return video;
      if (poster.complete && poster.naturalWidth) return poster;
      return null;
    }

    function cover(
      c: CanvasRenderingContext2D,
      src: CanvasImageSource,
      w: number,
      h: number,
    ) {
      const sw = src instanceof HTMLVideoElement ? src.videoWidth : (src as HTMLImageElement).naturalWidth;
      const sh = src instanceof HTMLVideoElement ? src.videoHeight : (src as HTMLImageElement).naturalHeight;
      if (!sw || !sh) return;
      const s = Math.max(w / sw, h / sh);
      c.drawImage(src, (w - sw * s) / 2, (h - sh * s) / 2, sw * s, sh * s);
    }

    function layout() {
      const family =
        getComputedStyle(document.documentElement)
          .getPropertyValue("--font-display")
          .trim() || "sans-serif";
      const width = wrap.clientWidth;
      // One line on wide screens; stacked on phones so the name stays big.
      lines = width < 640 ? ["HANEEN", "AL-METWALLY"] : [NAME];
      ctx.font = `100px ${family}`;
      const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
      const m = ctx.measureText("H");
      fontSize = (100 * width) / widest;
      ascent = (m.actualBoundingBoxAscent / 100) * fontSize;
      const descent = (Math.max(m.actualBoundingBoxDescent, 0) / 100) * fontSize;
      lineGap = ascent * 0.16;
      font = `${fontSize}px ${family}`;
      const height = Math.ceil(lines.length * (ascent + descent) + (lines.length - 1) * lineGap);

      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (film) {
        // Capped at the film's own width; it is already soft footage.
        const box = film.getBoundingClientRect();
        film.width = Math.min(960, Math.round(box.width));
        film.height = Math.max(90, Math.round((film.width * box.height) / Math.max(box.width, 1)));
      }
      draw(true);
    }

    function draw(force = false) {
      const src = source();
      const w = wrap.clientWidth;
      const h = canvas.height / Math.min(devicePixelRatio || 1, 2);
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, w, h);
      ctx.font = font;
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "#3a352e"; // shows until the film loads
      lines.forEach((l, i) => {
        const x = (w - ctx.measureText(l).width) / 2;
        ctx.fillText(l, x, ascent + i * (ascent + lineGap));
      });
      if (!src) return;
      if (film && fctx) cover(fctx, src, film.width, film.height);
      ctx.globalCompositeOperation = "source-in";
      if (film && fctx) {
        // The letters are a window onto the footer's own film: copy exactly
        // the patch of it that sits behind the name, so the type reads as a
        // cut-out in the dark wash rather than a second video.
        const f = film.getBoundingClientRect();
        const n = canvas.getBoundingClientRect();
        const k = film.width / Math.max(f.width, 1);
        ctx.drawImage(
          film,
          (n.left - f.left) * k,
          (n.top - f.top) * k,
          w * k,
          h * k,
          0,
          0,
          w,
          h,
        );
      } else {
        cover(ctx, src, w, h);
      }
      // Lift the film inside the letters with a lime-white haze, so the name
      // stays readable when dark figures pass behind it.
      ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle = "rgba(214, 240, 150, 0.24)";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";
    }

    function tick(now: number) {
      frame = requestAnimationFrame(tick);
      if (now - lastDraw < 1000 / 30) return; // the film is 24 fps
      lastDraw = now;
      draw();
    }

    function sync() {
      const run = visible && !document.hidden && motionOn();
      if (run) {
        video.play().catch(() => {});
        if (!frame) frame = requestAnimationFrame(tick);
      } else {
        video.pause();
        cancelAnimationFrame(frame);
        frame = 0;
        draw(true);
      }
    }

    poster.onload = () => draw(true);
    video.addEventListener("loadeddata", () => draw(true));
    const ro = new ResizeObserver(layout);
    ro.observe(wrap);
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        // Only fetch the film once the footer is close.
        if (visible && video.preload === "none") {
          video.preload = "auto";
          video.load();
        }
        sync();
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(wrap);
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-motion"],
    });
    reducedMotion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    document.fonts?.ready.then(layout);
    layout();

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      reducedMotion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <div className="name-reel" ref={wrapRef}>
      <p className="visually-hidden">Haneen Al-Metwally</p>
      <canvas className="name-reel-name" ref={nameRef} aria-hidden="true" />
      <video
        ref={videoRef}
        className="name-reel-video"
        muted
        loop
        playsInline
        preload="none"
        poster={POSTER}
        aria-hidden="true"
        tabIndex={-1}
      >
        <source src={`${VIDEO}.mp4`} type="video/mp4" />
        <source src={`${VIDEO}.webm`} type="video/webm" />
      </video>
    </div>
  );
}
