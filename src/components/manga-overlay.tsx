"use client";

import { useEffect, useRef, useState } from "react";
import localFont from "next/font/local";
import { mangaScenes, type Bubble, type Panel } from "@/data/manga";
import { site } from "@/data/site";
import { MangaSound } from "./manga-sound";
import type { MangaOverlayProps } from "./manga-timer";
import "./manga-overlay.css";

/*
 * The hidden manga: the cat looks over the bottom edge of the screen, then a
 * page of manga rises over the site and plays Haneen's argument with their
 * alter ego. It plays by itself; a tap skips ahead. Scenes: src/data/manga.ts.
 */

const shout = localFont({
  src: "../../public/fonts/Bangers-400.woff2",
  variable: "--font-manga-shout",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});
const speech = localFont({
  src: "../../public/fonts/ComicNeue-700.woff2",
  weight: "700",
  variable: "--font-manga-speech",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

const INK = "#111110";
const PANEL_BORDER = 4;
const PEEK_TIME = 1500;
const LEAVE_TIME = 520;
const DEFAULT_HOLD = 260;
// Extra reading time per beat when nothing moves.
const CALM_EXTRA = 600;
const LAST = mangaScenes.length - 1;

type Point = [number, number];

const image = (name: string) => `/assets/manga/${name}.webp`;
const isCalm = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ||
  document.documentElement.dataset.motion === "off";

/* ---------- Drawing ---------- */

/* Same "random" numbers on every run, so the drawing never changes. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (Math.imul(s ^ (s >>> 15), 2246822519) + 1) | 0;
    return (s >>> 0) / 2 ** 32;
  };
}

const RAYS = (() => {
  const random = seeded(77);
  const at = (degrees: number, radius: number) => {
    const angle = (degrees * Math.PI) / 180;
    return `${(500 + radius * Math.cos(angle)).toFixed(1)} ${(500 + radius * Math.sin(angle)).toFixed(1)}`;
  };
  let path = "";
  for (let a = 0; a < 360; a += 1.6 + random() * 3.6) {
    const width = 0.2 + random() * 0.95;
    const start = (random() < 0.5 ? 62 : 88) + random() * 46;
    path += `M${at(a, start)}L${at(a - width, 900)}L${at(a + width, 900)}Z`;
  }
  return path;
})();

const PUFFS = (() => {
  const random = seeded(12);
  return Array.from({ length: 17 }, (_, i) => {
    const angle = (i / 17) * Math.PI * 2;
    return {
      x: +(62.5 + 36 * Math.cos(angle)).toFixed(2),
      y: +(58 + 25 * Math.sin(angle)).toFixed(2),
      r: +(11 + random() * 6).toFixed(2),
    };
  });
})();

const SWIRLS = [
  [44, 77, 5, 1],
  [82, 78, 5.5, -1],
  [50, 41, 4.5, 1],
  [79, 42, 4, -1],
]
  .map(([x, y, r, flip]) => {
    const sweep = flip > 0 ? 1 : 0;
    const curl = (size: number) =>
      `M${x - size * flip} ${y}a${size} ${size} 0 1 ${sweep} ${size * flip} ${size}`;
    return curl(r) + curl(r * 0.45);
  })
  .join("");

const STARS = [
  [17, 44, 6.5],
  [107, 72, 8],
  [56, 90, 6],
  [64, 30, 5.5],
].map(([x, y, r]) => {
  const points = Array.from({ length: 10 }, (_, i) => {
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const radius = i % 2 ? r * 0.45 : r;
    return `${(x + radius * Math.cos(angle)).toFixed(1)} ${(y + radius * Math.sin(angle)).toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
});

/* Shrinks a panel by the ink border so slanted edges keep an even line. */
function inset(points: Point[], border: number): Point[] {
  const normal = (from: Point, to: Point): Point => {
    const x = to[0] - from[0];
    const y = to[1] - from[1];
    const length = Math.hypot(x, y);
    return [-y / length, x / length];
  };
  return points.map((corner, i) => {
    const before = normal(points.at(i - 1)!, corner);
    const after = normal(corner, points[(i + 1) % points.length]);
    const q = 1 + before[0] * after[0] + before[1] * after[1];
    return [
      corner[0] + (border * (before[0] + after[0])) / q,
      corner[1] + (border * (before[1] + after[1])) / q,
    ];
  });
}

const polygon = (points: Point[]) =>
  `polygon(${points.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})`;

/* A speech bubble around 0,0 whose tail leans toward (tx, ty). Loud bubbles
   get spikes. */
function bubblePath(
  w: number,
  h: number,
  tx: number,
  ty: number,
  loud: boolean,
) {
  const count = loud ? 28 : 90;
  const distance = Math.hypot(tx, ty);
  const ux = tx / distance;
  const uy = ty / distance;
  const half = Math.min(loud ? 22 : 15, h * 0.2);
  const start = Math.atan2(ty / h, tx / w);
  const power = loud ? 1 : 0.8;
  const points: Point[] = [];
  let spike = 5;
  let edge = 0;
  for (let i = 0; i < count; i++) {
    const angle = start + ((i + 0.5) / count) * Math.PI * 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    let x = (Math.sign(cos) * Math.abs(cos) ** power * w) / 2;
    let y = (Math.sign(sin) * Math.abs(sin) ** power * h) / 2;
    const along = x * ux + y * uy;
    // Leave the outline open where the tail joins it.
    if (along > 0 && Math.abs(y * ux - x * uy) < half) {
      edge = Math.max(edge, along);
      continue;
    }
    if (loud) {
      spike = (spike * 37 + 11) % 97;
      const reach = i % 2 ? 1 : 1.17 + (spike / 97) * 0.15;
      x *= reach;
      y *= reach * 1.08;
    }
    points.push([x, y]);
  }
  edge ||= Math.hypot((w / 2) * Math.cos(start), (h / 2) * Math.sin(start));
  const length = Math.max(
    20,
    Math.min((distance - edge) * 0.9, loud ? 120 : 78),
  );
  const px = ux * (edge + length);
  const py = uy * (edge + length);
  const bend = length * 0.22;
  const mx = ux * (edge + length * 0.4) - uy * bend;
  const my = uy * (edge + length * 0.4) + ux * bend;
  const outline = points
    .map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`)
    .join("L");
  return `M${points.at(-1)}Q${mx + uy * half * 0.4} ${my - ux * half * 0.4} ${px} ${py}Q${mx} ${my} ${points[0]}L${outline}Z`;
}

/* The torn top edge of the paper. */
function tornEdge(width: number) {
  const teeth = Math.max(8, Math.round(width / 34));
  let path = "M0 65";
  for (let i = 0; i <= teeth; i++) {
    const y = i % 2 ? 4 + ((i * 37) % 26) : 46 - ((i * 13) % 12);
    path += `L${((i / teeth) * 1000).toFixed(1)} ${y}`;
  }
  return `${path}L1000 65Z`;
}

/* ---------- Pieces ---------- */

function PanelArt({ panel }: { panel: Panel }) {
  return (
    <div
      className="manga-panel"
      style={
        {
          "--from-x": `${panel.from[0] * 0.6}%`,
          "--from-y": `${panel.from[1] * 0.6}%`,
        } as React.CSSProperties
      }
    >
      <div
        className={`manga-panel-art is-${panel.background}`}
        style={{ backgroundColor: panel.color }}
      >
        {panel.rayAt && (
          <svg
            className="manga-rays"
            viewBox="0 0 1000 1000"
            style={{ left: `${panel.rayAt[0]}%`, top: `${panel.rayAt[1]}%` }}
          >
            <path d={RAYS} fill={panel.ray} />
          </svg>
        )}
        {panel.figures?.map((figure) => (
          <div
            key={figure.image}
            className={`manga-figure ${figure.idle ? `is-${figure.idle}` : ""}`}
          >
            <img src={image(figure.image)} alt="" />
          </div>
        ))}
        {panel.brawl && <Brawl />}
      </div>
    </div>
  );
}

function Brawl() {
  return (
    <div className="manga-brawl">
      <img className="is-cat" src={image("c-shout")} alt="" />
      <img className="is-haneen" src={image("h-shout")} alt="" />
      <svg viewBox="0 0 125 100">
        <g fill={INK}>
          {PUFFS.map(({ x, y, r }) => (
            <circle key={x} cx={x} cy={y} r={r + 0.9} />
          ))}
        </g>
        <g fill="#fff">
          {PUFFS.map(({ x, y, r }) => (
            <circle key={x} cx={x} cy={y} r={r} />
          ))}
          <ellipse cx="62.5" cy="58" rx="38" ry="26" />
        </g>
        <path d={SWIRLS} fill="none" stroke={INK} strokeLinecap="round" />
        <g
          className="manga-stars"
          stroke={INK}
          strokeWidth="0.9"
          strokeLinejoin="round"
        >
          {STARS.map((star) => (
            <path key={star} d={star} />
          ))}
        </g>
        <text x="62.5" y="65" transform="rotate(-5 62.5 58)">
          #@%&amp;!!
        </text>
      </svg>
    </div>
  );
}

function Speech({ bubble }: { bubble: Bubble }) {
  const classes = ["manga-bubble"];
  if (bubble.loud) classes.push("is-loud");
  if (bubble.lime) classes.push("is-lime");
  return (
    <div className={classes.join(" ")}>
      <svg width="1" height="1">
        <path />
      </svg>
      {bubble.text
        .split("*")
        .map((part, i) => (i % 2 ? <span key={i}>{part}</span> : part))}
    </div>
  );
}

/* ---------- The overlay ---------- */

export function MangaOverlay({ isBusy, onOpen, onDone }: MangaOverlayProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const peekRef = useRef<HTMLImageElement>(null);
  const contactRef = useRef<HTMLAnchorElement>(null);
  const linesRef = useRef<HTMLParagraphElement>(null);
  // Set by the effect; the buttons below call through it.
  const closeRef = useRef<() => void>(() => {});
  const stepRef = useRef<() => void>(() => {});
  const soundRef = useRef<MangaSound | null>(null);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current!;
    const peek = peekRef.current!;
    const page = dialog.querySelector<HTMLElement>(".manga-page")!;
    const stage = dialog.querySelector<HTMLElement>(".manga-stage")!;
    const edge = dialog.querySelector<SVGPathElement>(".manga-edge path")!;
    const ending = dialog.querySelector<HTMLElement>(".manga-ending")!;
    const all = (selector: string, root: ParentNode = stage) =>
      Array.from(root.querySelectorAll<HTMLElement>(selector));
    const sections = all(".manga-scene").map((element) => ({
      element,
      panels: all(".manga-panel", element),
      bubbles: all(".manga-bubble", element),
      effects: all(".manga-effect", element),
    }));

    const sound = (soundRef.current = new MangaSound());
    let cancelled = false;
    let playing = false;
    let timer = 0;
    let scene = -1;
    let beat = 0;
    const after = (ms: number, next: () => void) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(next, ms);
    };

    /* Places panels, figures and bubbles for the current screen. */
    function layout() {
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      if (!W || !H) return;
      const shape = W / H < 0.8 ? "tall" : "wide";
      const size =
        shape === "tall"
          ? Math.min(W * 0.047, H * 0.025)
          : Math.min(W * 0.0205, H * 0.038);
      page.style.setProperty("--manga-text", `${size.toFixed(1)}px`);
      edge.setAttribute("d", tornEdge(W));

      sections.forEach((section, s) => {
        const data = mangaScenes[s];
        section.panels.forEach((element, i) => {
          const panel = data.panels[i];
          const corners = panel[shape].map(
            ([x, y]): Point => [(x / 100) * W, (y / 100) * H],
          );
          const art = element.firstElementChild as HTMLElement;
          element.style.clipPath = polygon(corners);
          art.style.clipPath = polygon(inset(corners, PANEL_BORDER));
          all(".manga-figure", art).forEach((figure, f) => {
            const box = panel.figures![f][shape];
            const picture = figure.firstElementChild as HTMLImageElement;
            const ratio = picture.naturalHeight / picture.naturalWidth;
            // The buttons eat into a low, wide last page: shrink to fit above.
            const room =
              s === LAST && shape === "wide"
                ? Math.min(H, (H - ending.offsetHeight) * 1.1)
                : H;
            const height = Math.min(
              (box.h / 100) * room,
              (box.w / 100) * W * ratio,
            );
            figure.style.left = `${box.x}%`;
            // On the last page everyone stands right behind the buttons.
            figure.style.bottom =
              s === LAST ? `${ending.offsetHeight - 6}px` : `${box.y}%`;
            figure.style.height = `${height}px`;
          });
        });
        section.effects.forEach((element, i) => {
          const { x, y } = data.effects![i][shape];
          element.style.left = `${x}%`;
          element.style.top = `${y}%`;
        });
        section.bubbles.forEach((element, i) => {
          const bubble = data.bubbles![i];
          const box = bubble[shape];
          const loud = bubble.loud === true;
          const widest = shape === "tall" ? box.w / 100 : (box.w / 1440) * 1.02;
          element.style.maxWidth = `${widest * W}px`;
          const { offsetWidth, offsetHeight } = element;
          const w = offsetWidth * (loud ? 1.32 : 1.36) + 14;
          const h = offsetHeight * (loud ? 1.7 : 1.62) + 16;
          const spikes = loud ? 1.18 : 1;
          // Keep the whole bubble on the page.
          const place = (at: number, bubbleSize: number, room: number) => {
            const margin = (bubbleSize * spikes) / 2 + 8;
            return Math.max(margin, Math.min(room - margin, (at / 100) * room));
          };
          const cx = place(box.x, w, W);
          const cy = place(box.y, h, H);
          element.style.left = `${cx - offsetWidth / 2}px`;
          element.style.top = `${cy - offsetHeight / 2}px`;
          element
            .querySelector("path")!
            .setAttribute(
              "d",
              bubblePath(
                w,
                h,
                (box.to[0] / 100) * W - cx,
                (box.to[1] / 100) * H - cy,
                loud,
              ),
            );
        });
      });
    }

    function step() {
      if (!playing) return;
      if (scene < 0 || beat >= mangaScenes[scene].beats.length) {
        if (scene === LAST) return;
        sections[scene]?.element.classList.remove("is-now");
        scene++;
        beat = 0;
        sections[scene].element.classList.add("is-now");
      }
      const data = mangaScenes[scene];
      const now = data.beats[beat++];
      const { panels, bubbles, effects } = sections[scene];
      if (now.hide !== undefined) bubbles[now.hide].classList.add("is-out");
      if (now.panel !== undefined) panels[now.panel].classList.add("is-in");
      if (now.effect !== undefined) effects[now.effect].classList.add("is-in");
      if (now.bubble !== undefined) {
        bubbles[now.bubble].classList.add("is-in");
        const { who, text } = data.bubbles![now.bubble];
        linesRef.current!.textContent = `${who}: ${text.replaceAll("*", "")}`;
      }
      now.sound?.forEach((name) => sound.play(name));
      if (now.music) sound.music(now.music);
      if (now.shake) {
        stage.classList.remove("is-shaking");
        void stage.offsetWidth; // restart the animation
        stage.classList.add("is-shaking");
      }
      const ended = scene === LAST && beat >= data.beats.length;
      after(
        (now.hold ?? DEFAULT_HOLD) + (isCalm() ? CALM_EXTRA : 0),
        ended ? finish : step,
      );
    }

    function finish() {
      if (page.classList.contains("is-finished")) return;
      page.classList.add("is-finished");
      contactRef.current?.focus({ preventScroll: true });
    }

    function open() {
      // Something came up while the cat was looking: wait for a better moment.
      if (isBusy()) return after(1000, open);
      onOpen();
      dialog.showModal();
      dialog.scrollTop = 0; // browsers without overflow: clip
      layout();
      void page.offsetWidth; // start the rise from below the screen
      page.classList.add("is-up");
      playing = true;
      after(isCalm() ? 200 : LEAVE_TIME, step);
    }

    function close() {
      if (!playing) return;
      playing = false;
      page.classList.remove("is-up");
      sound.fadeOut();
      after(isCalm() ? 0 : LEAVE_TIME, () => dialog.close());
    }

    // Silent while the tab is in the background.
    const onVisibility = () => sound.hush(document.hidden);
    // Browsers may hold the sound back until the first tap or key press.
    const onGesture = () => sound.wake();

    function onKeyDown(event: KeyboardEvent) {
      const onControl = (event.target as Element).closest("a, button");
      if (event.key === "ArrowRight" || (event.key === " " && !onControl)) {
        step();
      }
      // The site behind must not scroll.
      if (/^(Arrow|Page|Home|End)/.test(event.key) || event.key === " ") {
        if (!onControl || event.key !== " ") event.preventDefault();
      }
    }
    const onCancel = (event: Event) => {
      event.preventDefault();
      close();
    };
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey) event.preventDefault();
    };

    closeRef.current = close;
    stepRef.current = () => {
      // On the last page a tap brings the buttons in straight away.
      if (scene === LAST && beat >= mangaScenes[LAST].beats.length) finish();
      else step();
    };
    dialog.addEventListener("cancel", onCancel);
    dialog.addEventListener("close", onDone);
    dialog.addEventListener("keydown", onKeyDown);
    dialog.addEventListener("wheel", onWheel, { passive: false });
    dialog.addEventListener("pointerdown", onGesture);
    dialog.addEventListener("keydown", onGesture);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("resize", layout);

    const pictures = [peek, ...dialog.querySelectorAll("img")];
    const fonts = getComputedStyle(dialog);
    Promise.all([
      sound.load(),
      ...pictures.map((picture) => picture.decode()),
      // Bubbles are measured, so wait for the lettering. If a font fails, the
      // fallback face is fine.
      ...["20px --font-manga-shout", "700 20px --font-manga-speech"].map(
        (font) =>
          document.fonts
            .load(
              font.replace(/--.+/, (name) => fonts.getPropertyValue(name)),
            )
            .catch(() => undefined),
      ),
    ]).then(
      () => {
        if (cancelled) return;
        if (isCalm()) return open();
        peek.classList.add("is-up");
        sound.play("peek");
        after(PEEK_TIME, () => {
          peek.classList.remove("is-up");
          after(220, open);
        });
      },
      // A missing drawing would spoil the page: skip the whole thing.
      () => {
        if (!cancelled) onDone();
      },
    );

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      dialog.removeEventListener("cancel", onCancel);
      dialog.removeEventListener("close", onDone);
      dialog.removeEventListener("keydown", onKeyDown);
      dialog.removeEventListener("wheel", onWheel);
      dialog.removeEventListener("pointerdown", onGesture);
      dialog.removeEventListener("keydown", onGesture);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", layout);
      sound.close();
      peek.classList.remove("is-up");
      dialog.close();
    };
  }, [isBusy, onOpen, onDone]);

  return (
    <>
      <img
        ref={peekRef}
        className="manga-peek"
        src={image("c-peek")}
        alt=""
        aria-hidden="true"
      />
      <dialog
        ref={dialogRef}
        className={`manga ${shout.variable} ${speech.variable}`}
        aria-label="A short manga: me against my alter ego, the cat"
      >
        <div className="manga-page" onClick={() => stepRef.current()}>
          <svg
            className="manga-edge"
            viewBox="0 0 1000 64"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path />
          </svg>
          <div className="manga-stage" aria-hidden="true">
            {mangaScenes.map((scene, i) => (
              <div key={i} className="manga-scene">
                {scene.panels.map((panel, j) => (
                  <PanelArt key={j} panel={panel} />
                ))}
                {scene.bubbles?.map((bubble) => (
                  <Speech key={bubble.text} bubble={bubble} />
                ))}
                {scene.effects?.map((effect) => (
                  <div
                    key={effect.text}
                    className={`manga-effect is-${effect.color}`}
                    style={
                      {
                        "--size": effect.size,
                        "--turn": `${effect.turn}deg`,
                      } as React.CSSProperties
                    }
                  >
                    {effect.text}
                  </div>
                ))}
              </div>
            ))}
          </div>
          <p ref={linesRef} className="visually-hidden" aria-live="polite" />
          <p className="manga-hint">Tap to skip ahead</p>
          <button
            className="manga-close"
            type="button"
            aria-label="Close"
            onClick={(event) => {
              event.stopPropagation();
              closeRef.current();
            }}
          >
            <svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true">
              <path d="M2 2l14 14M16 2L2 16" />
            </svg>
          </button>
          <button
            className="manga-speaker"
            type="button"
            aria-label="Sound"
            aria-pressed={!muted}
            onClick={(event) => {
              event.stopPropagation();
              soundRef.current?.mute(!muted);
              setMuted(!muted);
            }}
          >
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path className="is-solid" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
              <path
                d={
                  muted
                    ? "M16 9.5l5 5M21 9.5l-5 5"
                    : "M15.5 9.2q1.8 2.8 0 5.6M18.3 6.8q3.6 5.2 0 10.4"
                }
              />
            </svg>
          </button>
          <div
            className="manga-ending"
            onClick={(event) => event.stopPropagation()}
          >
            <a
              ref={contactRef}
              className="button"
              href={`https://wa.me/${site.whatsapp}`}
              target="_blank"
              rel="noreferrer"
            >
              Say hi on WhatsApp{" "}
              <span className="manga-arrow" aria-hidden="true">
                ↗
              </span>
            </a>
            <button
              className="button button-secondary"
              type="button"
              onClick={() => closeRef.current()}
            >
              Keep looking around
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
