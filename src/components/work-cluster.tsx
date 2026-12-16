"use client";

import Image from "next/image";
import { gsap } from "gsap";
import { useEffect, useRef, useState } from "react";
import type { FeaturedProject } from "@/data/featured-projects";

/*
 * A 3D cluster of project cards on a dark stage. When it comes on screen the
 * cards burst out of one card into a loose, overlapping cloud at different
 * depths; the cloud then leans toward the pointer. Hovering a project brings it
 * forward and shows its name on a small tag; clicking opens the case study.
 * Echo cards (aria-hidden, greyscale, far back) only add depth.
 */

type Slot = { x: number; y: number; z: number; r: number; s: number };

/* x / y: % of stage size from the centre. z: px toward the viewer. r: deg. s: scale. */
const PROJECT_SLOTS: Slot[] = [
  { x: -22, y: -2, z: 90, r: -2, s: 1 },
  { x: 1, y: 7, z: 170, r: 1.5, s: 1.06 },
  { x: 24, y: -8, z: 70, r: 3, s: 0.96 },
  { x: -6, y: -22, z: 10, r: -1, s: 0.86 },
  { x: 16, y: 22, z: 120, r: -2.5, s: 0.9 },
  { x: -34, y: 18, z: -20, r: 3, s: 0.84 },
  { x: 35, y: 15, z: -10, r: -3, s: 0.84 },
  { x: -36, y: -22, z: 20, r: 2, s: 0.8 },
];

const ECHO_SLOTS: Slot[] = [
  { x: 16, y: -30, z: -260, r: 3, s: 0.66 },
  { x: 38, y: -24, z: -300, r: -2, s: 0.64 },
  { x: -12, y: 28, z: -280, r: 2, s: 0.72 },
  { x: 0, y: 0, z: -380, r: 0, s: 0.9 },
];

const MAX_LEAN = 9;

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function WorkCluster({ items }: { items: FeaturedProject[] }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const projects = items.slice(0, PROJECT_SLOTS.length);
  const echoes = ECHO_SLOTS.map((slot, i) => ({
    slot,
    item: items[(i + 2) % items.length],
  }));

  /* Place cards, and play the burst the first time the stage is on screen. */
  useEffect(() => {
    const stage = stageRef.current;
    const scene = sceneRef.current;
    if (!stage || !scene) return;
    const cards = Array.from(scene.querySelectorAll<HTMLElement>("[data-slot]"));
    const still =
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.dataset.motion === "off";

    /* Phones get a shallower cloud so the front cards don't swell past the screen. */
    const depth = () => (stage.clientWidth < 700 ? 0.45 : 1);
    const place = (el: HTMLElement) => {
      const [x, y, zRaw, r, s] = (el.dataset.slot ?? "0,0,0,0,1").split(",").map(Number);
      const z = zRaw * depth();
      return {
        xPercent: -50,
        yPercent: -50,
        x: () => (x / 100) * stage.clientWidth,
        y: () => (y / 100) * stage.clientHeight,
        z,
        rotation: r,
        scale: s,
        opacity: 1,
      };
    };

    if (still) {
      cards.forEach((el) => gsap.set(el, place(el)));
      return;
    }

    /* Everything starts as one small card in the middle. */
    cards.forEach((el) =>
      gsap.set(el, {
        xPercent: -50,
        yPercent: -50,
        x: 0,
        y: 0,
        z: -120,
        rotation: 0,
        scale: 0.6,
        opacity: 0,
      }),
    );
    const front = cards.find((el) => el.dataset.order === "1");
    if (front) gsap.set(front, { opacity: 1 });

    let played = false;
    let loaderWatch: MutationObserver | null = null;
    const burst = () => {
      const tl = gsap.timeline({ delay: 0.25 });
      cards.forEach((el, i) => {
        tl.to(el, { opacity: 1, duration: 0.25 }, 0.1 + i * 0.045);
        tl.to(el, { ...place(el), duration: 1.5, ease: "expo.out" }, 0.1 + i * 0.045);
      });
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || played) return;
        played = true;
        io.disconnect();
        /* Wait for the page loader to start leaving, or the burst plays behind it. */
        const html = document.documentElement;
        if (html.dataset.loader !== "run") return burst();
        loaderWatch = new MutationObserver(() => {
          if (html.dataset.loader === "run") return;
          loaderWatch?.disconnect();
          burst();
        });
        loaderWatch.observe(html, { attributes: true, attributeFilter: ["data-loader"] });
      },
      { threshold: 0.35 },
    );
    io.observe(stage);

    const onResize = () => cards.forEach((el) => gsap.set(el, { x: place(el).x, y: place(el).y }));
    window.addEventListener("resize", onResize);
    return () => {
      io.disconnect();
      loaderWatch?.disconnect();
      window.removeEventListener("resize", onResize);
      gsap.killTweensOf(cards);
    };
  }, []);

  /* The whole cloud leans toward the pointer; the tag follows it. */
  useEffect(() => {
    const stage = stageRef.current;
    const scene = sceneRef.current;
    if (!stage || !scene) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const rx = gsap.quickTo(scene, "rotationX", { duration: 1.2, ease: "power3.out" });
    const ry = gsap.quickTo(scene, "rotationY", { duration: 1.2, ease: "power3.out" });
    const tag = tagRef.current;
    const tx = tag ? gsap.quickTo(tag, "x", { duration: 0.35, ease: "power3.out" }) : null;
    const ty = tag ? gsap.quickTo(tag, "y", { duration: 0.35, ease: "power3.out" }) : null;

    const onMove = (e: PointerEvent) => {
      const box = stage.getBoundingClientRect();
      const px = (e.clientX - box.left) / box.width - 0.5;
      const py = (e.clientY - box.top) / box.height - 0.5;
      tx?.(e.clientX - box.left);
      ty?.(e.clientY - box.top);
      if (document.documentElement.dataset.motion === "off") return;
      ry(px * MAX_LEAN * 2);
      rx(-py * MAX_LEAN * 1.4);
    };
    const onLeave = () => {
      rx(0);
      ry(0);
    };
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);
    return () => {
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  /* Bring the hovered (or list-highlighted) project forward. */
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    scene.querySelectorAll<HTMLElement>("[data-project]").forEach((el) => {
      const i = Number(el.dataset.project);
      const depth = window.innerWidth < 700 ? 0.45 : 1;
      const z = PROJECT_SLOTS[i].z * depth;
      const s = PROJECT_SLOTS[i].s;
      gsap.to(el, {
        z: active === i ? 240 * depth : z,
        scale: active === i ? s * 1.04 : s,
        duration: still ? 0 : 0.6,
        ease: "power3.out",
        overwrite: "auto",
      });
    });
  }, [active]);

  const current = active === null ? null : projects[active];

  return (
    <section className="work-cluster" aria-labelledby="work-cluster-title">
      <div
        ref={stageRef}
        className={`work-stage${active !== null ? " has-active" : ""}`}
      >
        <span className="work-corner tl" aria-hidden="true" />
        <span className="work-corner tr" aria-hidden="true" />
        <span className="work-corner bl" aria-hidden="true" />
        <span className="work-corner br" aria-hidden="true" />
        <span className="work-tick l" aria-hidden="true" />
        <span className="work-tick r" aria-hidden="true" />
        <div className="work-stage-head">
          <h2 id="work-cluster-title" className="section-label">
            [/selected work]
          </h2>
          <span aria-hidden="true">{pad(projects.length)} projects</span>
        </div>

        <div ref={sceneRef} className="work-scene">
          {echoes.map(({ slot, item }, i) => (
            <div
              key={`echo-${i}`}
              className="work-card is-echo"
              data-slot={`${slot.x},${slot.y},${slot.z},${slot.r},${slot.s}`}
              data-order={i + 10}
              aria-hidden="true"
            >
              <Image src={item.cover} alt="" fill sizes="240px" />
            </div>
          ))}
          {projects.map((p, i) => {
            const slot = PROJECT_SLOTS[i];
            return (
              <a
                key={p.slug}
                className={`work-card${active === i ? " is-active" : ""}`}
                href={p.href}
                target="_blank"
                rel="noreferrer"
                data-project={i}
                data-order={i}
                data-slot={`${slot.x},${slot.y},${slot.z},${slot.r},${slot.s}`}
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                aria-label={`${p.title}, ${p.kind}. Opens on Behance`}
              >
                <Image
                  src={p.cover}
                  alt={p.alt}
                  fill
                  sizes="(max-width: 700px) 45vw, 22vw"
                  priority={i < 2}
                  style={p.focus ? { objectPosition: p.focus } : undefined}
                />
              </a>
            );
          })}
        </div>

        <div
          ref={tagRef}
          className={`work-tag${current ? " is-on" : ""}`}
          aria-hidden="true"
        >
          {current ? (
            <>
              <b>{current.title}</b>
              <span>{current.kind}</span>
            </>
          ) : null}
        </div>
      </div>

      <ol className="work-index">
        {projects.map((p, i) => (
          <li key={p.slug}>
            <a
              href={p.href}
              target="_blank"
              rel="noreferrer"
              className={active === i ? "is-active" : undefined}
              onPointerEnter={() => setActive(i)}
              onPointerLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
            >
              <span className="work-index-num">{pad(i + 1)}</span>
              <span className="work-index-title">{p.title}</span>
              <span className="work-index-kind">{p.kind}</span>
              <span className="work-index-desc">{p.description}</span>
              <span className="work-index-arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
