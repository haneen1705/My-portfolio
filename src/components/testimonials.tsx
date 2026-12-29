"use client";

import { useEffect, useRef, useState } from "react";
import { TESTIMONIALS } from "@/data/testimonials";
import "./testimonials.css";

/* "Words from the people": a centre-focused carousel like Haneen's reference
   video. The card in the middle opens wide with the quote and the person's
   portrait; the others stand as narrow portrait slips on either side, smaller
   the further out they are. It moves on by itself every few seconds (paused
   on hover, focus, Pause motion or reduced motion), and can be dragged,
   swiped (the cards follow the pointer), stepped with the arrows or the keyboard, or jumped by clicking a
   side slip. The open card tilts toward the cursor with a lime glow under
   it, like the front project card. */

const AUTOPLAY_MS = 5500;

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter((w) => w && !w.endsWith(".")) // skip titles like "Eng."
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

/* Longer quotes are set a little smaller so the whole text fits the card. */
const quoteClass = (quote: string[]) => (quote.join(" ").length > 320 ? "is-long" : undefined);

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

  // Drag (mouse) or swipe (touch) sideways: the cards follow the pointer,
  // and on release step one or more places in the direction pulled.
  const moved = useRef(false);
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || n < 2) return;
    let start: { id: number; x: number; y: number; axis: "" | "x" | "y" } | null = null;
    const setDrag = (px: number) => stage.style.setProperty("--drag", `${px}px`);
    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      start = { id: e.pointerId, x: e.clientX, y: e.clientY, axis: "" };
      moved.current = false;
    };
    const move = (e: PointerEvent) => {
      if (!start || e.pointerId !== start.id) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      if (!start.axis) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        start.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
        if (start.axis === "x") {
          stage.setPointerCapture(e.pointerId);
          stage.classList.add("is-dragging");
          moved.current = true;
        }
      }
      if (start.axis !== "x") return;
      e.preventDefault();
      setDrag(dx * 0.85);
    };
    const up = (e: PointerEvent) => {
      if (!start || e.pointerId !== start.id) return;
      const dx = e.clientX - start.x;
      const wasX = start.axis === "x";
      start = null;
      stage.classList.remove("is-dragging");
      setDrag(0);
      if (!wasX) return;
      const step = Math.max(140, stage.clientWidth * 0.18);
      let k = Math.round(Math.abs(dx) / step);
      if (k === 0 && Math.abs(dx) > 50) k = 1;
      if (k) setActive((a) => (((a + (dx < 0 ? k : -k)) % n) + n) % n);
    };
    stage.addEventListener("pointerdown", down);
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerup", up);
    stage.addEventListener("pointercancel", up);
    return () => {
      stage.removeEventListener("pointerdown", down);
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerup", up);
      stage.removeEventListener("pointercancel", up);
    };
  }, [n]);

  // Hover on the open card: tilt toward the cursor with a lime glow under it,
  // the same as the front project card.
  const TILT_DEG = 5;
  const onCardMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    if (e.pointerType !== "mouse" || !el.classList.contains("is-active")) return;
    if (stageRef.current?.classList.contains("is-dragging")) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${(x * 100).toFixed(2)}%`);
    el.style.setProperty("--my", `${(y * 100).toFixed(2)}%`);
    const still =
      document.documentElement.dataset.motion === "off" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.style.setProperty("--rx", still ? "0deg" : `${((0.5 - y) * 2 * TILT_DEG).toFixed(2)}deg`);
    el.style.setProperty("--ry", still ? "0deg" : `${((x - 0.5) * 2 * TILT_DEG).toFixed(2)}deg`);
    el.classList.add("is-tracking");
  };
  const onCardLeave = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    el.classList.remove("is-tracking");
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };
  // A card that leaves the centre drops its tilt.
  useEffect(() => {
    stageRef.current?.querySelectorAll<HTMLElement>(".words-card:not(.is-active)").forEach((el) => {
      el.classList.remove("is-tracking");
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    });
  }, [active]);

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
        {/* Invisible copies of every open card, stacked: on phones the stage
            takes the height of the tallest, so it never jumps on a swap. */}
        <div className="words-sizer" aria-hidden="true">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="words-sizer-card">
              <div className="words-face" />
              <div className="words-body">
                <blockquote className={quoteClass(t.quote)}>
                  {t.quote.map((para, k) => (
                    <p key={k}>“{para}”</p>
                  ))}
                </blockquote>
                <div className="words-who">
                  <p className="words-name">{t.name}</p>
                  <p className="words-title">{t.title}</p>
                  {t.relation && <p className="words-rel">{t.relation}</p>}
                </div>
              </div>
            </div>
          ))}
        </div>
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
              onClick={isActive ? undefined : () => !moved.current && go(i)}
              onPointerMove={onCardMove}
              onPointerLeave={onCardLeave}
            >
              <div className="words-body">
                <blockquote className={quoteClass(t.quote)}>
                  {t.quote.map((para, k) => (
                    <p key={k}>
                      {k === 0 && "“"}
                      {para}
                      {k === t.quote.length - 1 && "”"}
                    </p>
                  ))}
                </blockquote>
                <div className="words-who">
                  <p className="words-name">
                    {t.link ? (
                      <a
                        href={t.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${t.name} (opens in a new tab)`}
                        tabIndex={isActive ? undefined : -1}
                        draggable={false}
                        onClick={(e) => {
                          // a drag that ends on the name is not a click
                          if (moved.current) e.preventDefault();
                        }}
                      >
                        {t.name} <span aria-hidden="true">↗</span>
                      </a>
                    ) : (
                      t.name
                    )}
                  </p>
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
