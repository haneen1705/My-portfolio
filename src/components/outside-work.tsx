"use client";

import { useEffect, useRef } from "react";
import "./outside-work.css";

/* "Outside of work": an endless strip of photo cards, like the hero strip on
   faizur.com/work. It drifts left on its own; scrolling the page pushes it
   faster, in the direction you scroll, and it eases back to its drift.
   It can be dragged or swiped by hand and flung; it carries on in the
   direction it was thrown. Hover slows it down. Reduced motion / Pause motion: the strip stands
   still and can be scrolled sideways by hand. */

const PHOTOS = [
  { src: "/assets/life/life-01.webp", alt: "Hugging a fluffy orange cat" },
  { src: "/assets/life/life-02.webp", alt: "An iced coffee in hand at the mall" },
  { src: "/assets/life/life-03.webp", alt: "Birthday sushi cake with an orange cat beside me" },
  { src: "/assets/life/life-04.webp", alt: "Kayaking at sunset" },
  { src: "/assets/life/life-05.webp", alt: "Posing with a donut float on the beach" },
  { src: "/assets/life/life-06.webp", alt: "A toasted marshmallow coffee" },
  { src: "/assets/life/life-07.webp", alt: "Umbrellas over the courtyard of a mosque" },
  { src: "/assets/life/life-08.webp", alt: "Holding a street cat" },
  { src: "/assets/life/life-09.webp", alt: "Petting a pony" },
  { src: "/assets/life/life-10.webp", alt: "A selfie under a cloudy sky from a car window" },
  { src: "/assets/life/life-11.webp", alt: "At the boxing gym with my coach" },
  { src: "/assets/life/life-12.webp", alt: "Next to an ostrich at the zoo" },
  { src: "/assets/life/life-13.webp", alt: "A quiet city street at night" },
];

const DRIFT = 70; // px per second when nothing else is happening

export function OutsideWork() {
  const stripRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const strip = stripRef.current;
    const track = trackRef.current;
    if (!strip || !track) return;
    const root = document.documentElement;
    const reducedMq = matchMedia("(prefers-reduced-motion: reduce)");
    const still = () => reducedMq.matches || root.dataset.motion === "off";

    let x = 0;
    let boost = 0; // extra px/s from page scroll, decays back to 0
    let dir = 1; // 1 = drift left, -1 = drift right
    let hover = false;
    let drag: { id: number; px: number; t: number; v: number } | null = null;
    let visible = false;
    let raf = 0;
    let last = 0;
    let lastY = window.scrollY;

    const half = () => track.scrollWidth / 2; // the photos appear twice

    const frame = (t: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
      last = t;
      if (!drag) {
        const speed = (DRIFT * dir + boost) * (hover ? 0.35 : 1);
        boost *= Math.pow(0.08, dt); // eases out over about a second
        x -= speed * dt;
      }
      const w = half();
      if (w > 0) {
        x %= w;
        if (x > 0) x -= w;
      }
      track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      loop();
    };
    const loop = () => {
      if (!raf && visible && !still() && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const halt = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    };
    const sync = () => {
      if (still()) {
        halt();
        track.style.transform = "";
        strip.dataset.still = "";
      } else {
        delete strip.dataset.still;
        loop();
      }
    };

    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      if (!visible || still()) return;
      if (dy) dir = dy > 0 ? 1 : -1;
      boost = Math.max(-900, Math.min(900, boost + dy * 6));
    };

    // Drag / swipe by hand. Vertical swipes still scroll the page
    // (touch-action: pan-y), sideways ones move the strip.
    const onDown = (e: PointerEvent) => {
      if (still() || (e.pointerType === "mouse" && e.button !== 0)) return;
      drag = { id: e.pointerId, px: e.clientX, t: performance.now(), v: 0 };
      boost = 0;
      strip.setPointerCapture(e.pointerId);
      strip.dataset.dragging = "";
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const now = performance.now();
      const dx = e.clientX - drag.px;
      const dt = Math.max(1, now - drag.t) / 1000;
      drag.v = drag.v * 0.6 + (dx / dt) * 0.4; // smoothed px/s, + = rightwards
      drag.px = e.clientX;
      drag.t = now;
      x += dx;
      loop();
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const recent = performance.now() - drag.t < 80;
      const v = recent ? drag.v : 0;
      if (Math.abs(v) > 30) {
        dir = v > 0 ? -1 : 1;
        boost = Math.max(-2400, Math.min(2400, -v)) - DRIFT * dir;
      }
      drag = null;
      delete strip.dataset.dragging;
    };
    // Trackpad sideways swipes move it too.
    const onWheel = (e: WheelEvent) => {
      if (still() || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      x -= e.deltaX;
      dir = e.deltaX > 0 ? 1 : -1;
      loop();
    };
    strip.addEventListener("pointerdown", onDown);
    strip.addEventListener("pointermove", onMove);
    strip.addEventListener("pointerup", onUp);
    strip.addEventListener("pointercancel", onUp);
    strip.addEventListener("wheel", onWheel, { passive: false });

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) loop();
      else halt();
    });
    io.observe(strip);
    const onEnter = () => (hover = true);
    const onLeave = () => (hover = false);
    strip.addEventListener("pointerenter", onEnter);
    strip.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", sync);
    reducedMq.addEventListener("change", sync);
    const mo = new MutationObserver(sync);
    mo.observe(root, { attributes: true, attributeFilter: ["data-motion"] });
    sync();

    return () => {
      halt();
      io.disconnect();
      mo.disconnect();
      strip.removeEventListener("pointerdown", onDown);
      strip.removeEventListener("pointermove", onMove);
      strip.removeEventListener("pointerup", onUp);
      strip.removeEventListener("pointercancel", onUp);
      strip.removeEventListener("wheel", onWheel);
      strip.removeEventListener("pointerenter", onEnter);
      strip.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", sync);
      reducedMq.removeEventListener("change", sync);
    };
  }, []);

  return (
    <section className="life" aria-labelledby="life-title">
      <div className="life-head">
        <h2 id="life-title">
          <span className="section-label">[/outside work]</span>
          when i&rsquo;m not designing
        </h2>
        <p className="life-lede">
          Cats, coffee, sunsets on the water and the odd boxing session.
        </p>
      </div>
      <div ref={stripRef} className="life-strip">
        <div ref={trackRef} className="life-track">
          {[0, 1].map((copy) =>
            PHOTOS.map((p, i) => (
              <figure
                key={`${copy}-${p.src}`}
                className="life-card"
                aria-hidden={copy === 1 ? true : undefined}
                style={{ "--tilt": `${[-3, 2, -1.5, 3, -2.5, 1.5][i % 6]}deg` } as React.CSSProperties}
              >
                <img
                  src={p.src}
                  alt={copy === 1 ? "" : p.alt}
                  width={600}
                  height={800}
                  loading="lazy"
                  draggable={false}
                />
              </figure>
            )),
          )}
        </div>
      </div>
    </section>
  );
}
