"use client";

import { useEffect, useRef, useState } from "react";
import { TESTIMONIALS } from "@/data/testimonials";
import "./testimonials.css";

/* "Words from the people": a centre-focused carousel like Haneen's reference
   video. The card in the middle opens wide with the quote and the person's
   portrait; the others stand as narrow portrait slips on either side, smaller
   the further out they are. It moves on by itself every few seconds (paused
   on hover, focus, Pause motion or reduced motion), and can be dragged,
   swiped, stepped with the arrows or the keyboard, or jumped by clicking a
   side slip. */

const AUTOPLAY_MS = 5500;

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter((w) => w && !w.endsWith(".")) // skip titles like "Eng."
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

export function Testimonials() {
  const n = TESTIMONIALS.length;
  const [active, setActive] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const hold = useRef(false);

  const go = (i: number) => setActive(((i % n) + n) % n);

  // Autoplay while on screen and not held.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || n < 2) return;
    const root = document.documentElement;
    const reducedMq = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let timer = 0;
    const can = () =>
      visible && !hold.current && !document.hidden && !reducedMq.matches && root.dataset.motion !== "off";
    const schedule = () => {
      clearTimeout(timer);
      if (can()) timer = window.setTimeout(() => setActive((a) => (a + 1) % n), AUTOPLAY_MS);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      schedule();
    }, { threshold: 0.4 });
    io.observe(section);
    const onHold = () => {
      hold.current = true;
      schedule();
    };
    const onRelease = () => {
      hold.current = false;
      schedule();
    };
    section.addEventListener("pointerenter", onHold);
    section.addEventListener("pointerleave", onRelease);
    section.addEventListener("focusin", onHold);
    section.addEventListener("focusout", onRelease);
    document.addEventListener("visibilitychange", schedule);
    const mo = new MutationObserver(schedule);
    mo.observe(root, { attributes: true, attributeFilter: ["data-motion"] });
    schedule();
    return () => {
      clearTimeout(timer);
      io.disconnect();
      mo.disconnect();
      section.removeEventListener("pointerenter", onHold);
      section.removeEventListener("pointerleave", onRelease);
      section.removeEventListener("focusin", onHold);
      section.removeEventListener("focusout", onRelease);
      document.removeEventListener("visibilitychange", schedule);
    };
    // re-arm after every change so each card gets the full time
  }, [active, n]);

  // Drag / swipe sideways to step.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || n < 2) return;
    let start: { id: number; x: number; y: number } | null = null;
    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      start = { id: e.pointerId, x: e.clientX, y: e.clientY };
    };
    const up = (e: PointerEvent) => {
      if (!start || e.pointerId !== start.id) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      start = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
        setActive((a) => (((a + (dx < 0 ? 1 : -1)) % n) + n) % n);
      }
    };
    stage.addEventListener("pointerdown", down);
    stage.addEventListener("pointerup", up);
    stage.addEventListener("pointercancel", () => (start = null));
    return () => {
      stage.removeEventListener("pointerdown", down);
      stage.removeEventListener("pointerup", up);
    };
  }, [n]);

  if (n === 0) return null;

  return (
    <section
      ref={sectionRef}
      className="words"
      aria-labelledby="words-title"
      aria-roledescription="carousel"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(active + 1);
        else if (e.key === "ArrowLeft") go(active - 1);
      }}
    >
      <div className="words-head">
        <h2 id="words-title">
          <span className="section-label">[/testimonials]</span>
          words from the people
        </h2>
        {n > 1 && (
          <div className="words-controls">
            <button type="button" className="skill-btn ghost" aria-label="Previous testimonial" onClick={() => go(active - 1)}>
              <span aria-hidden="true">←</span>
            </button>
            <button type="button" className="skill-btn" aria-label="Next testimonial" onClick={() => go(active + 1)}>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        )}
      </div>

      <div ref={stageRef} className="words-stage">
        {TESTIMONIALS.map((t, i) => {
          // signed distance from the active card, wrapped round the ring
          let d = i - active;
          if (d > n / 2) d -= n;
          if (d < -n / 2) d += n;
          const far = Math.abs(d);
          const isActive = d === 0;
          return (
            <article
              key={t.name}
              className={`words-card${isActive ? " is-active" : ""}`}
              data-d={d}
              style={{ "--d": d, "--far": far } as React.CSSProperties}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}: ${t.name}`}
              aria-hidden={isActive ? undefined : true}
              onClick={isActive ? undefined : () => go(i)}
            >
              <div className="words-body">
                <blockquote>
                  {t.quote.map((para, k) => (
                    <p key={k}>
                      {k === 0 && "“"}
                      {para}
                      {k === t.quote.length - 1 && "”"}
                    </p>
                  ))}
                </blockquote>
                <div className="words-who">
                  <p className="words-name">{t.name}</p>
                  <p className="words-title">{t.title}</p>
                  {t.relation && <p className="words-rel">{t.relation}</p>}
                </div>
              </div>
              <div className="words-face" aria-hidden="true">
                {t.photo ? <img src={t.photo} alt="" draggable={false} /> : <span>{initials(t.name)}</span>}
              </div>
            </article>
          );
        })}
      </div>
      <p className="visually-hidden" aria-live="polite">
        {TESTIMONIALS[active].name}
      </p>
    </section>
  );
}
