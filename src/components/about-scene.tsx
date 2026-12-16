"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import { pixelSwap, scrambleText } from "@/components/about-effects";
import "./about-tiles-phone.css";

/* The About page in two acts, played by scrolling.
   Act 1: a pinned hero — a giant discipline word running behind Haneen and
   Pluto, a cycling list of disciplines with a counter, and a line for each.
   Act 2: as the visitor scrolls, lime squares flood the screen in a shuffled
   order; once it is solid lime, the About copy fades in and a few project
   frames drift up past it.
   Reduced motion (or a screen too short to pin) gets the two acts stacked
   as ordinary sections. The Pause motion switch stops everything that moves
   on its own (the running word, the cycling list, the drifting frames) and
   leaves only the scroll-driven flood, which the visitor controls. */

/* `photo` is optional: a discipline without one shows the default portrait.
   Each photo should be a transparent cut-out (WebP/PNG) so the giant word
   can run behind it. */
type Discipline = {
  label: string;
  word: string;
  title: string;
  line: string;
  photo?: { src: string; width: number; height: number; alt: string };
};

/* Black-and-white cut-outs (public/assets/about/). */
const PHOTOS = {
  talk: {
    src: "/assets/about/about-talk.webp",
    width: 1071,
    height: 1800,
    alt: "Haneen speaking at The Product Circles meetup",
  },
  behance: {
    src: "/assets/about/about-behance.webp",
    width: 1086,
    height: 1432,
    alt: "Haneen pointing at her Behance stats on a laptop",
  },
  sea: {
    src: "/assets/about/about-sea.webp",
    width: 769,
    height: 1556,
    alt: "Haneen smiling by the sea at night",
  },
  ginger: {
    src: "/assets/about/about-ginger.webp",
    width: 925,
    height: 1660,
    alt: "Haneen holding a fluffy ginger cat",
  },
  bench: {
    src: "/assets/about/about-bench.webp",
    width: 1241,
    height: 1744,
    alt: "Haneen on a sunny bench with a ginger and white cat asleep on her lap",
  },
  laptop: {
    src: "/assets/about/about-laptop.webp",
    width: 617,
    height: 971,
    alt: "Haneen holding up a laptop showing MentorLink, her hackathon project",
  },
};

const DEFAULT_PHOTO = PHOTOS.talk;

const DISCIPLINES: Discipline[] = [
  {
    label: "Product Design",
    word: "PRODUCT",
    title: "From idea to shipped.",
    line: "Problems first, pixels second: products shaped around the people who will actually use them.",
    photo: PHOTOS.talk,
  },
  {
    label: "UI / UX Design",
    word: "UI / UX",
    title: "Chaos, made clear.",
    line: "Research, flows and interfaces with personality, so nobody has to think twice about the next step.",
    photo: PHOTOS.behance,
  },
  {
    label: "Web Design",
    word: "WEB",
    title: "First impressions that stay.",
    line: "A clear story, expressive visuals and a little chaos exactly where it counts.",
    photo: PHOTOS.sea,
  },
  {
    label: "Graphic Design",
    word: "GRAPHIC",
    title: "Quiet details, loud ideas.",
    line: "Posters, layouts and visuals that make you pause, look closer and feel something.",
    photo: PHOTOS.ginger,
  },
  {
    label: "Branding",
    word: "BRANDING",
    title: "A look with a personality.",
    line: "Identities built as a system, so every screen, post and print still feels like the same voice.",
    photo: PHOTOS.bench,
  },
  {
    label: "Vibe Coding",
    word: "VIBE CODING",
    title: "Designs that actually run.",
    line: "Taking my own designs from Figma to a working build, with AI as a fast pair of hands.",
    photo: PHOTOS.laptop,
  },
];

/* x / y in % of the stage, s = size in px at 1440 wide, speed = px travelled
   per unit of progress, front = drawn over the copy (kept to the top band so
   they never sit on a paragraph). */
const TILES = [
  { src: "/assets/projects/yume.webp", x: 70, y: 52, s: 210, speed: -300, front: false },
  { src: "/assets/projects/dukkan.webp", x: 84, y: 78, s: 170, speed: -220, front: false },
  { src: "/assets/projects/zad.webp", x: 60, y: 88, s: 150, speed: -380, front: false },
  { src: "/assets/projects/commerza.webp", x: 44, y: 8, s: 120, speed: -100, front: true },
  { src: "/assets/projects/zeyphr.webp", x: 62, y: 18, s: 130, speed: -120, front: true },
];
/* On a phone (<= 700px wide) the copy fills most of the screen, so the tiles
   are laid out by measuring it: the two front tiles go in the gap between
   the logo and the [/about] label, the others in the gap under the buttons.
   They are sized to fit those gaps, drift only within them, and any that
   don't fit are hidden, so no tile ever covers text or a button. */
const PHONE_MAX_VW = 0.26;
const PHONE_MIN_PX = 44;

const photos = [
  DEFAULT_PHOTO,
  ...DISCIPLINES.flatMap((x) => (x.photo ? [x.photo] : [])),
].filter((p, n, all) => all.findIndex((q) => q.src === p.src) === n);

const CYCLE_MS = 3600;
const FILL = 0.34; // progress at which the screen is solid lime
const COPY_AT = FILL * 1.12; // progress at which the copy fades in

export function AboutScene() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const floodRef = useRef<HTMLDivElement>(null);
  const tilesRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const bandRef = useRef<HTMLDivElement>(null);
  const figureRef = useRef<HTMLDivElement>(null);
  const swapRef = useRef<HTMLCanvasElement>(null);
  const shownWord = useRef(DISCIPLINES[0].word);
  const shownPhoto = useRef(DEFAULT_PHOTO.src);
  const [active, setActive] = useState(0);
  const [live, setLive] = useState(false);
  const [still, setStill] = useState(false); // paused or covered: no autoplay

  /* Decide between the pinned scene and the stacked fallback. */
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const short = matchMedia("(max-height: 520px)");
    const sync = () => setLive(!reduced.matches && !short.matches);
    sync();
    reduced.addEventListener("change", sync);
    short.addEventListener("change", sync);
    return () => {
      reduced.removeEventListener("change", sync);
      short.removeEventListener("change", sync);
    };
  }, []);

  /* Scroll-driven flood. One rAF per scroll, no React renders inside it. */
  useEffect(() => {
    const scene = sceneRef.current;
    const stage = stageRef.current;
    const flood = floodRef.current;
    const tilesBox = tilesRef.current;
    const copy = copyRef.current;
    if (!live || !scene || !stage || !flood || !tilesBox || !copy) return;

    const root = document.documentElement;
    let cells: HTMLElement[] = [];
    let order: number[] = [];
    let tiles: HTMLElement[] = [];
    let phoneSlack: number[] = []; // per tile: how far it may drift (px), phone only
    let phone = false;

    /* Fit the tiles into the empty bands around the copy on a phone. */
    const layoutPhoneTiles = () => {
      phone = window.innerWidth <= 700;
      phoneSlack = tiles.map(() => 0);
      if (!phone) {
        tiles.forEach((el, n) => {
          el.style.left = `${TILES[n].x}%`;
          el.style.top = `${TILES[n].y}%`;
          el.style.width = "";
          el.hidden = false;
        });
        return;
      }
      const stageBox = stage.getBoundingClientRect();
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      const kids = Array.from(copy.children) as HTMLElement[];
      if (!kids.length) return;
      // offsetTop ignores the copy's fade-in transform
      const firstTop = copy.offsetTop + kids[0].offsetTop;
      const lastEl = kids[kids.length - 1];
      const lastBottom = copy.offsetTop + lastEl.offsetTop + lastEl.offsetHeight;
      const logo = document.querySelector(".header .logo, .header")?.getBoundingClientRect();
      const gap = 10;
      const bands = [
        { from: (logo ? logo.bottom - stageBox.top : 90) + gap, to: firstTop - gap },
        { from: lastBottom + gap * 1.5, to: h - gap },
      ];
      const groups = [
        tiles.map((_, n) => n).filter((n) => TILES[n].front),
        tiles.map((_, n) => n).filter((n) => !TILES[n].front),
      ];
      groups.forEach((group, b) => {
        const band = bands[b];
        const room = band.to - band.from;
        let count = group.length;
        let size = Math.min(room, w * PHONE_MAX_VW);
        // fewer, if they don't fit side by side
        while (count > 0 && count * size + (count + 1) * gap * 1.6 > w) count--;
        if (size < PHONE_MIN_PX) count = 0;
        const span = w / Math.max(1, count);
        group.forEach((n, k) => {
          const el = tiles[n];
          if (k >= count) {
            el.hidden = true;
            return;
          }
          el.hidden = false;
          // spread across the width, nudged up/down a little for rhythm
          const x = span * k + (span - size) / 2;
          const slack = Math.max(0, room - size);
          const y = band.from + (k % 2 ? slack : slack * 0.35);
          el.style.left = `${x.toFixed(1)}px`;
          el.style.top = `${y.toFixed(1)}px`;
          el.style.width = `${size.toFixed(1)}px`;
          phoneSlack[n] = Math.min(slack, y - band.from);
        });
      });
    };
    let queued = false;
    let lastFilled = -1;

    const build = () => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      if (w <= 0 || h <= 0) return;
      const cols = w < 700 ? 7 : w < 1200 ? 11 : 14;
      const size = w / cols;
      const rows = Math.max(1, Math.ceil(h / size));
      flood.style.setProperty("--cols", String(cols));
      flood.style.setProperty("--cell", `${size}px`);
      flood.innerHTML = "<i></i>".repeat(cols * rows);
      cells = Array.from(flood.children) as HTMLElement[];
      order = cells.map((_, n) => n);
      for (let n = order.length - 1; n > 0; n--) {
        const m = Math.floor(Math.random() * (n + 1));
        [order[n], order[m]] = [order[m], order[n]];
      }
      tiles = Array.from(tilesBox.children) as HTMLElement[];
      lastFilled = -1;
      layoutPhoneTiles();
    };

    const read = () => {
      queued = false;
      if (!cells.length) build();
      const vh = window.innerHeight;
      const top = scene.getBoundingClientRect().top + window.scrollY;
      const span = scene.offsetHeight - vh;
      const raw = span > 0 ? Math.max(0, (window.scrollY - top) / span) : 0;
      const progress = Math.min(1, raw);

      const filled = Math.round(Math.min(1, progress / FILL) * cells.length);
      if (filled !== lastFilled) {
        for (let n = 0; n < order.length; n++) {
          cells[order[n]].classList.toggle("on", n < filled);
        }
        lastFilled = filled;
      }
      const covered = progress >= FILL * 0.85;
      stage.classList.toggle("is-covered", covered);
      /* The fixed header turns ink-dark only while lime is behind it. */
      const box = scene.getBoundingClientRect();
      document.body.classList.toggle("on-lime", covered && box.bottom > 120);
      tilesBox.classList.toggle("on", progress > FILL * 0.5);
      copy.classList.toggle("on", progress > COPY_AT);
      setStill(covered || root.dataset.motion === "off");

      if (root.dataset.motion !== "off") {
        tiles.forEach((el, n) => {
          // phone: rise only within its own empty band
          const dy = phone ? -Math.min(1, raw) * phoneSlack[n] : raw * TILES[n].speed;
          el.style.transform = `translate3d(0, ${dy.toFixed(1)}px, 0)`;
        });
      }
    };

    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(read);
    };
    const onResize = () => {
      build();
      read();
    };

    build();
    read();
    document.fonts?.ready.then(() => {
      layoutPhoneTiles();
      read();
    });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    const motionObserver = new MutationObserver(read);
    motionObserver.observe(root, { attributes: true, attributeFilter: ["data-motion"] });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      motionObserver.disconnect();
      flood.innerHTML = "";
      stage.classList.remove("is-covered");
      document.body.classList.remove("on-lime");
      tilesBox.classList.remove("on");
      copy.classList.remove("on");
      tiles.forEach((el) => (el.style.transform = ""));
    };
  }, [live]);

  /* Pause motion also applies in the stacked layout. */
  useEffect(() => {
    if (live) return;
    const root = document.documentElement;
    const sync = () => setStill(root.dataset.motion === "off");
    sync();
    const o = new MutationObserver(sync);
    o.observe(root, { attributes: true, attributeFilter: ["data-motion"] });
    return () => o.disconnect();
  }, [live]);

  /* Auto-cycle the disciplines while the hero is visible and motion is on. */
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (still || reduced.matches) return;
    let timer = window.setTimeout(function tick() {
      if (!document.hidden) setActive((n) => (n + 1) % DISCIPLINES.length);
      timer = window.setTimeout(tick, CYCLE_MS);
    }, CYCLE_MS);
    return () => window.clearTimeout(timer);
  }, [still, active]);

  /* The band's word: letters scramble from the old word to the new one. */
  useEffect(() => {
    const band = bandRef.current;
    if (!band) return;
    const spans = Array.from(
      band.querySelectorAll<HTMLSpanElement>(".about-band-half > span"),
    );
    const write = (t: string) => spans.forEach((el) => (el.textContent = t));
    const to = DISCIPLINES[active].word;
    const from = shownWord.current;
    shownWord.current = to;
    if (from === to) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || document.documentElement.dataset.motion === "off") {
      write(to);
      return;
    }
    return scrambleText(write, from, to);
  }, [active]);

  /* The portrait: a pixel swap from the old photo to the new one. */
  useEffect(() => {
    const fig = figureRef.current;
    const cv = swapRef.current;
    if (!fig || !cv) return;
    const to = (DISCIPLINES[active].photo ?? DEFAULT_PHOTO).src;
    const from = shownPhoto.current;
    shownPhoto.current = to;
    const imgs = Array.from(fig.querySelectorAll<HTMLImageElement>("img"));
    const show = (src: string) =>
      imgs.forEach((im) => im.classList.toggle("is-live", im.dataset.src === src));
    const clear = () => cv.getContext("2d")?.clearRect(0, 0, cv.width, cv.height);
    if (from === to) return;
    const a = imgs.find((im) => im.dataset.src === from);
    const b = imgs.find((im) => im.dataset.src === to);
    const ready = (im?: HTMLImageElement) => !!im && im.complete && im.naturalWidth > 0;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || document.documentElement.dataset.motion === "off" || !ready(a) || !ready(b)) {
      clear();
      show(to);
      return;
    }
    fig.classList.add("is-swapping");
    show(to);
    const bg = getComputedStyle(document.documentElement).getPropertyValue("--background").trim() || "#191918";
    const cancel = pixelSwap(cv, a!, b!, bg, () => {
      fig.classList.remove("is-swapping");
      /* the canvas keeps the finished frame (same pixels as the photo under
         it) until the next swap, so nothing can blink at the hand-over */
    });
    const onResize = () => clear();
    window.addEventListener("resize", onResize);
    return () => {
      cancel();
      fig.classList.remove("is-swapping");
      window.removeEventListener("resize", onResize);
    };
  }, [active]);

  /* Keyboard users tabbing into the copy before it has faded in: scroll the
     scene far enough that it is shown. */
  const revealCopy = () => {
    const scene = sceneRef.current;
    const copy = copyRef.current;
    if (!live || !scene || !copy || copy.classList.contains("on")) return;
    const top = scene.getBoundingClientRect().top + window.scrollY;
    const span = scene.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + span * (COPY_AT + 0.08), behavior: "auto" });
  };

  const d = DISCIPLINES[active];
  const photo = d.photo ?? DEFAULT_PHOTO;
  const words = Array.from({ length: 4 }, (_, n) => n);

  return (
    <div
      ref={sceneRef}
      className="about-scene"
      data-live={live ? "" : undefined}
    >
      <section
        ref={stageRef}
        className={`about-stage${still ? " is-still" : ""}`}
        aria-labelledby="about-page-title"
      >
        <div className="about-hero">
          <div className="about-band" aria-hidden="true" ref={bandRef}>
            <div className="about-band-row">
              {[0, 1].map((half) => (
                <span className="about-band-half" key={half}>
                  {words.map((n) => (
                    <span key={n} className={n % 2 ? "lime" : ""}>
                      {DISCIPLINES[0].word}
                    </span>
                  ))}
                </span>
              ))}
            </div>
          </div>

          <div className="about-figure" ref={figureRef}>
            {photos.map((p) => (
              <Image
                key={p.src}
                data-src={p.src}
                className={p.src === DEFAULT_PHOTO.src ? "is-live" : ""}
                src={p.src}
                alt={p.src === photo.src ? p.alt : ""}
                aria-hidden={p.src === photo.src ? undefined : true}
                width={p.width}
                height={p.height}
                priority={p.src === DEFAULT_PHOTO.src}
                quality={90}
                sizes="(max-width: 700px) 100vw, 60vw"
              />
            ))}
            <canvas ref={swapRef} className="about-swap" aria-hidden="true" />
          </div>

          <div className="about-disc">
            <p className="about-count" aria-hidden="true">
              <span>{String(active + 1).padStart(2, "0")}</span> /{" "}
              {String(DISCIPLINES.length).padStart(2, "0")}
            </p>
            <div className="about-disc-rows" role="group" aria-label="What I design">
              {DISCIPLINES.map((x, n) => (
                <button
                  key={x.label}
                  type="button"
                  className={n === active ? "is-live" : ""}
                  aria-pressed={n === active}
                  onClick={() => setActive(n)}
                >
                  {x.label}
                </button>
              ))}
            </div>
          </div>

          <div className="about-now" aria-live="polite">
            <p className="about-now-title" key={`t${active}`}>
              {d.title}
            </p>
            <p className="about-now-line" key={`l${active}`}>
              {d.line}
            </p>
          </div>

          <h1 id="about-page-title" className="visually-hidden">
            About {site.name}
          </h1>
        </div>

        <div ref={floodRef} className="about-flood" aria-hidden="true" />

        <div ref={tilesRef} className="about-tiles" aria-hidden="true">
          {TILES.map((t) => (
            <div
              key={t.src}
              className={`about-tile${t.front ? " front" : ""}`}
              style={
                {
                  left: `${t.x}%`,
                  top: `${t.y}%`,
                  "--s": t.s,
                } as React.CSSProperties
              }
            >
              <img src={t.src} alt="" loading="lazy" decoding="async" />
            </div>
          ))}
        </div>

        <div ref={copyRef} className="about-copy" onFocus={revealCopy}>
          <p className="section-label">[/about]</p>
          <h2>
            a product designer turning <span>chaos</span> to clear, thoughtful
            experiences.
          </h2>
          <div className="about-copy-body">
            <p>
              my creative world runs on iced coffee, curiosity, and black cat
              energy.
            </p>
            <p>
              drawn to expressive visuals and quiet details, the kind that make
              you pause, look closer, and feel something.
            </p>
            <p>work fast, live slow.</p>
          </div>
          <div className="about-copy-actions">
            <Link className="button about-cta" href="#contact">
              Let’s talk <span aria-hidden="true">↗</span>
            </Link>
            <Link className="button button-secondary about-cta" href="/work">
              See my work <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
