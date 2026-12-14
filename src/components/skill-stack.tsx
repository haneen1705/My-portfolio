"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";

/* A deck of four cards. "Next" drops the front card out of the bottom of the
   stack, the rest step forward a slot, and the dropped card rises back in at
   the back. "Prev" plays it in reverse. The front card can be dragged or
   thrown down; past a quarter of the card's height it drops, otherwise it
   springs back. Plays every 2.4 s while on screen, paused on hover or focus.
   Reduced motion: no intro, no autoplay, cards change in place. Pause motion:
   no intro and no autoplay; a click or drag still animates. */

type Skill = {
  title: string;
  color: string;
  ink: string;
  image: string;
  items: string[];
};

const SKILLS: Skill[] = [
  {
    title: "Product & UX.",
    color: "#a9dc07",
    ink: "#191918",
    image: "/assets/projects/zad.webp",
    items: ["User research", "Flows & information architecture", "Wireframes", "Usability testing"],
  },
  {
    title: "UI & Visual.",
    color: "#f2f1ee",
    ink: "#191918",
    image: "/assets/projects/yume.webp",
    items: ["Mobile & web interfaces", "Design systems", "Prototyping in Figma", "Micro-interactions"],
  },
  {
    title: "Branding & Graphic.",
    color: "#2e2e2b",
    ink: "#ffffff",
    image: "/assets/projects/dukkan.webp",
    items: ["Visual identity", "Typography & layout", "Social & print design"],
  },
  {
    title: "Code & AI.",
    color: "#d0d0cf",
    ink: "#191918",
    image: "/assets/projects/zeyphr.webp",
    items: ["HTML, CSS & React", "Next.js builds", "Vibe coding with AI"],
  },
];

const STEP_SCALE = 0.015;
const AUTOPLAY_MS = 2400;

export function SkillStack() {
  const sectionRef = useRef<HTMLElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<HTMLElement[]>([]);
  const api = useRef<{ next: () => void; prev: () => void } | null>(null);
  const [front, setFront] = useState(0);

  useEffect(() => {
    const deck = deckRef.current;
    const section = sectionRef.current;
    const cards = cardRefs.current;
    if (!deck || !section || cards.length !== SKILLS.length) return;

    const n = cards.length;
    const root = document.documentElement;
    const reducedMq = matchMedia("(prefers-reduced-motion: reduce)");
    const reduced = () => reducedMq.matches;
    const paused = () => root.dataset.motion === "off";
    let order = cards.map((_, i) => i); // order[0] is the front card
    let busy = false;
    let visible = false;
    let hovered = false;
    let introDone = false;
    let timer = 0;

    const offset = () =>
      parseFloat(getComputedStyle(deck).getPropertyValue("--offset")) || 22;
    const H = () => cards[0].offsetHeight;
    const slot = (k: number) => ({
      x: k * offset(),
      y: k * offset(),
      scale: 1 - k * STEP_SCALE,
      rotate: 0,
    });
    const layout = () =>
      order.forEach((c, k) => gsap.set(cards[c], { ...slot(k), zIndex: n - k }));
    const sync = () => {
      setFront(order[0]);
      cards.forEach((el, i) => {
        const isFront = i === order[0];
        el.setAttribute("aria-hidden", String(!isFront));
        el.classList.toggle("is-front", isFront);
      });
    };
    const revealContent = (c: number) => {
      const el = cards[c];
      if (reduced()) return;
      gsap.fromTo(
        el.querySelector(".skill-card-title"),
        { yPercent: 60, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.7, ease: "expo.out", delay: 0.25 },
      );
      gsap.fromTo(
        el.querySelectorAll("li"),
        { x: 28, opacity: 0 },
        { x: 0, opacity: 0.85, duration: 0.6, ease: "expo.out", stagger: 0.06, delay: 0.3 },
      );
    };

    layout();
    sync();

    /* from: where the card starts its drop (a drag hands over its position) */
    const next = (from?: { x: number; y: number; rotate: number }) => {
      if (busy) return;
      const out = order[0];
      const rest = order.slice(1);
      order = [...rest, out];
      if (reduced()) {
        layout();
        sync();
        return;
      }
      busy = true;
      const h = H();
      const o = offset();
      const tl = gsap.timeline({
        onComplete: () => {
          busy = false;
        },
      });
      if (from) gsap.set(cards[out], from);
      tl.to(cards[out], {
        y: h * 1.25,
        x: -2 * o,
        rotate: -7,
        duration: 0.55,
        ease: "power3.in",
      });
      rest.forEach((c, k) => {
        tl.set(cards[c], { zIndex: n - k }, 0.18);
        tl.to(
          cards[c],
          { ...slot(k), duration: 0.8, ease: "expo.out" },
          0.18 + k * 0.05,
        );
      });
      tl.set(cards[out], { zIndex: 0, y: h * 1.25, rotate: 5 }, 0.55);
      tl.to(
        cards[out],
        { ...slot(n - 1), duration: 0.9, ease: "expo.out" },
        0.55,
      );
      tl.call(() => sync(), [], 0.18);
      revealContent(rest[0]);
    };

    const prev = () => {
      if (busy) return;
      const back = order[n - 1];
      const rest = order.slice(0, n - 1);
      order = [back, ...rest];
      if (reduced()) {
        layout();
        sync();
        return;
      }
      busy = true;
      const h = H();
      const o = offset();
      const tl = gsap.timeline({
        onComplete: () => {
          busy = false;
        },
      });
      tl.to(cards[back], {
        y: h * 1.25 + (n - 1) * o,
        rotate: 5,
        duration: 0.55,
        ease: "power3.in",
      });
      rest.forEach((c, k) => {
        tl.to(
          cards[c],
          { ...slot(k + 1), duration: 0.8, ease: "expo.out" },
          0.18 + (rest.length - 1 - k) * 0.05,
        );
        tl.set(cards[c], { zIndex: n - k - 1 }, 0.55);
      });
      tl.set(cards[back], { zIndex: n + 1, y: h * 1.25, x: -2 * o, rotate: -7 }, 0.55);
      tl.to(cards[back], { ...slot(0), duration: 0.9, ease: "expo.out" }, 0.55);
      tl.call(() => sync(), [], 0.55);
      revealContent(back);
    };

    api.current = { next: () => next(), prev };

    /* ---- drag / throw the front card ---- */
    let drag: null | {
      id: number;
      x0: number;
      y0: number;
      last: { y: number; t: number }[];
    } = null;
    const onDown = (e: PointerEvent) => {
      const el = cards[order[0]];
      if (busy || !el.contains(e.target as Node) || e.button > 0) return;
      gsap.killTweensOf(el);
      drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, last: [] };
      el.setPointerCapture(e.pointerId);
      el.classList.add("is-dragging");
      stop();
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x0;
      const dy = e.clientY - drag.y0;
      drag.last.push({ y: dy, t: performance.now() });
      if (drag.last.length > 5) drag.last.shift();
      gsap.set(cards[order[0]], { x: dx, y: dy, rotate: dx * 0.03 });
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const el = cards[order[0]];
      el.classList.remove("is-dragging");
      const dy = e.clientY - drag.y0;
      const dx = e.clientX - drag.x0;
      const l = drag.last;
      const vy =
        l.length > 1 ? (l[l.length - 1].y - l[0].y) / Math.max(1, l[l.length - 1].t - l[0].t) : 0;
      drag = null;
      if (dy > H() * 0.25 || (vy > 0.9 && dy > 12)) {
        next({ x: dx, y: dy, rotate: dx * 0.03 });
      } else {
        gsap.to(el, { ...slot(0), duration: 1, ease: "elastic.out(1, 0.5)" });
      }
      schedule();
    };
    deck.addEventListener("pointerdown", onDown);
    deck.addEventListener("pointermove", onMove);
    deck.addEventListener("pointerup", onUp);
    deck.addEventListener("pointercancel", onUp);

    /* ---- autoplay ---- */
    function stop() {
      window.clearTimeout(timer);
      timer = 0;
    }
    function schedule() {
      stop();
      if (!visible || hovered || reduced() || paused() || document.hidden) return;
      timer = window.setTimeout(() => {
        next();
        schedule();
      }, AUTOPLAY_MS);
    }
    const onEnter = () => {
      hovered = true;
      stop();
    };
    const onLeave = () => {
      hovered = false;
      schedule();
    };
    section.addEventListener("pointerenter", onEnter);
    section.addEventListener("pointerleave", onLeave);
    section.addEventListener("focusin", onEnter);
    section.addEventListener("focusout", onLeave);

    /* ---- intro: cards rise from below, back card first ---- */
    const intro = () => {
      introDone = true;
      if (reduced() || paused()) return;
      busy = true;
      const h = H();
      const tl = gsap.timeline({
        onComplete: () => {
          busy = false;
        },
      });
      [...order].reverse().forEach((c, i) => {
        const k = n - 1 - i;
        tl.fromTo(
          cards[c],
          { y: h * 1.4, rotate: i % 2 ? -6 : 6, opacity: 0 },
          { ...slot(k), opacity: 1, duration: 1, ease: "expo.out" },
          i * 0.1,
        );
      });
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio > 0.5;
        if (visible && !introDone) intro();
        schedule();
      },
      { threshold: [0, 0.5, 1] },
    );
    io.observe(section);

    const onKey = (e: KeyboardEvent) => {
      if (!visible) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, [contenteditable='true']")) return;
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else return;
      schedule();
    };
    window.addEventListener("keydown", onKey);
    const onVis = () => schedule();
    document.addEventListener("visibilitychange", onVis);
    const motionObserver = new MutationObserver(() => schedule());
    motionObserver.observe(root, { attributes: true, attributeFilter: ["data-motion"] });
    const onResize = () => {
      if (!busy) layout();
    };
    window.addEventListener("resize", onResize);

    return () => {
      stop();
      io.disconnect();
      motionObserver.disconnect();
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      deck.removeEventListener("pointerdown", onDown);
      deck.removeEventListener("pointermove", onMove);
      deck.removeEventListener("pointerup", onUp);
      deck.removeEventListener("pointercancel", onUp);
      section.removeEventListener("pointerenter", onEnter);
      section.removeEventListener("pointerleave", onLeave);
      section.removeEventListener("focusin", onEnter);
      section.removeEventListener("focusout", onLeave);
      gsap.killTweensOf(cards);
      api.current = null;
    };
  }, []);

  return (
    <section ref={sectionRef} className="skills" aria-labelledby="skills-title">
      <h2 id="skills-title" className="visually-hidden">
        Skills
      </h2>
      <div
        ref={deckRef}
        className="skill-deck"
        aria-roledescription="carousel"
        aria-label="Skills"
      >
        {SKILLS.map((s, i) => (
          <article
            key={s.title}
            ref={(el) => {
              if (el) cardRefs.current[i] = el;
            }}
            className="skill-card"
            style={{ "--c": s.color, "--ink": s.ink } as React.CSSProperties}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${SKILLS.length}`}
          >
            <img className="skill-card-photo" src={s.image} alt="" loading="lazy" draggable={false} />
            <ul>
              {s.items.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <h3 className="skill-card-title">{s.title}</h3>
          </article>
        ))}
      </div>
      <div className="skill-controls">
        <button
          type="button"
          className="skill-btn ghost"
          aria-label="Previous skill"
          onClick={() => api.current?.prev()}
        >
          <span aria-hidden="true">←</span>
        </button>
        <button
          type="button"
          className="skill-btn"
          aria-label="Next skill"
          onClick={() => api.current?.next()}
        >
          <span aria-hidden="true">→</span>
        </button>
      </div>
      <p className="visually-hidden" aria-live="polite">
        {SKILLS[front].title}
      </p>
    </section>
  );
}
