"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  categories,
  comparison,
  facts,
  shops,
  survey,
} from "@/data/dukkan";
import { featuredProjects } from "@/data/featured-projects";
import "./dukkan-journey.css";

/*
 * The Dukkan case study as one road, read from right to left like Arabic.
 * The sky runs from dawn to night while the Dukkan cart drives along.
 *
 * Wide screens: the road is pinned and vertical scroll drives it sideways, so
 * wheel, trackpad, scrollbar and Page Down all just work.
 * Up to 900px: the same stops become a native swipe strip, one per screen.
 *
 * Desktop sizes are written in design pixels (a 1440 × 732 stage) and scaled
 * by --u in the CSS, so the whole road always fits the window.
 */

const PHONE = "(max-width: 900px)";
const STOPS = [
  "Dawn",
  "The shop",
  "Fahd",
  "Survey",
  "Rivals",
  "Sketches",
  "The stall",
  "The photo",
  "Browsing",
  "The deal",
  "The sign",
  "Night",
];
/* From this stop on the sky is dark and the cart switches to cream. */
const DUSK = STOPS.indexOf("The deal");

const yume = featuredProjects.find((p) => p.slug === "yume")!;
const BEHANCE =
  "https://www.behance.net/gallery/253454509/Dukkan-Saudi-Marketplace-UIUX-Design-Case-Study";

type Box = Partial<Record<"l" | "r" | "t" | "b" | "w" | "h" | "rot", number>>;
/** Desktop position, in design pixels. */
function at(box: Box) {
  return Object.fromEntries(
    Object.entries(box).map(([k, v]) => [`--${k}`, v]),
  ) as CSSProperties;
}

function isStill() {
  return (
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.dataset.motion === "off"
  );
}

function Stop({
  i,
  width,
  className = "",
  children,
}: {
  i: number;
  width: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      dir="ltr"
      className={`dk-stop ${className}`}
      aria-label={STOPS[i]}
      data-stop={i}
      style={{ "--sw": width } as CSSProperties}
    >
      {children}
    </section>
  );
}

function Screen({
  name,
  alt,
  box,
  loading,
  className = "",
}: {
  name: string;
  alt: string;
  box: Box;
  loading: "eager" | "lazy";
  className?: string;
}) {
  return (
    <div className={`dk-screen ${className}`}>
      <div className="dk-phone dk-at" style={at(box)}>
        <Image
          src={`/assets/dukkan/${name}.webp`}
          alt={alt}
          width={640}
          height={1385}
          sizes="(max-width: 900px) 60vw, 400px"
          loading={loading}
        />
      </div>
    </div>
  );
}

function Mark({ yes, own }: { yes: boolean; own: boolean }) {
  return (
    <span className={`dk-mark${yes ? " is-yes" : ""}${own ? " is-own" : ""}`}>
      <svg
        viewBox="0 0 18 18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        role="img"
        aria-label={yes ? "Yes" : "No"}
      >
        <path d={yes ? "M3 9.5 7.5 14 15 5" : "M4 9h10"} />
      </svg>
    </span>
  );
}

function Lights() {
  const swags = [0, 1, 2, 3, 4, 5];
  return (
    <svg className="dk-lights" viewBox="0 0 1440 80" aria-hidden="true">
      <path
        d={swags.map((i) => `M${i * 240} 14q120 64 240 0`).join("")}
        fill="none"
        stroke="#FBD9B2"
        strokeOpacity=".5"
        strokeWidth="2"
      />
      {swags.flatMap((i) =>
        [
          [30, 30],
          [90, 47],
          [150, 47],
          [210, 30],
        ].map(([x, y]) => (
          <circle key={`${i}-${x}`} cx={i * 240 + x} cy={y} r="7" fill="#FBD9B2" />
        )),
      )}
    </svg>
  );
}

export function DukkanJourney() {
  const rootRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const townRef = useRef<HTMLDivElement>(null);
  const cartRef = useRef<HTMLDivElement>(null);
  const goRef = useRef<(stop: number) => void>(() => {});
  const nearRef = useRef(0);
  const [near, setNear] = useState(0);
  const [slide, setSlide] = useState(STOPS[0]);
  /* Off-screen stops sit inside a clipped strip, where the browser's own lazy
     loading only starts once they are visible. Fetch them after page load. */
  const [loading, setLoading] = useState<"eager" | "lazy">("lazy");

  useEffect(() => {
    const load = () => setLoading("eager");
    if (document.readyState === "complete") load();
    else addEventListener("load", load, { once: true });
    return () => removeEventListener("load", load);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const view = viewRef.current;
    const strip = stripRef.current;
    const town = townRef.current;
    const cart = cartRef.current;
    if (!root || !view || !strip || !town || !cart) return;

    const phone = matchMedia(PHONE);
    const stops = Array.from(strip.querySelectorAll<HTMLElement>("[data-stop]"));
    const slides = Array.from(
      strip.querySelectorAll<HTMLElement>("[data-slide]"),
    );
    const labels = Array.from(root.querySelectorAll<HTMLElement>("[data-label]"));
    let offsets: number[] = [];
    let slideOffsets: number[] = [];
    let max = 1;
    let current = 0;
    let frame = 0;

    /* How far each element's right edge sits from the start of the road. */
    const fromStart = (el: HTMLElement) =>
      strip.getBoundingClientRect().right - el.getBoundingClientRect().right;

    const target = () => {
      if (phone.matches) return Math.abs(view.scrollLeft);
      const travel = root.offsetHeight - view.parentElement!.offsetHeight;
      const y = -root.getBoundingClientRect().top;
      return Math.min(1, Math.max(0, y / Math.max(1, travel))) * max;
    };

    const nearest = (list: number[], x: number) => {
      let n = 0;
      list.forEach((o, i) => {
        if (x >= Math.min(o, max - 2) - view.clientWidth * 0.4) n = i;
      });
      return n;
    };

    const draw = (x: number) => {
      strip.style.transform = phone.matches ? "" : `translate3d(${x}px,0,0)`;
      town.style.transform = isStill()
        ? ""
        : `translate3d(${-x * 0.35}px,0,0)`;
      cart.style.setProperty("--k", String(x / max));
      const n = nearest(offsets, x);
      nearRef.current = n;
      setNear(n);
      setSlide(slides[nearest(slideOffsets, x)]?.dataset.slide ?? STOPS[n]);
    };

    const tick = () => {
      const to = target();
      const follow = phone.matches || isStill() ? 1 : 0.18;
      current += (to - current) * follow;
      if (Math.abs(to - current) < 0.5) current = to;
      draw(current);
      frame = current === to ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const measure = () => {
      max = Math.max(1, strip.offsetWidth - view.clientWidth);
      offsets = stops.map(fromStart);
      slideOffsets = slides.map(fromStart);
      /* Each name sits where the cart stops for it. On wide windows the last
         stops share the end of the road, so they are nudged apart. */
      const span = Math.max(1, view.clientWidth - 200);
      let limit = 1;
      for (let i = labels.length - 1; i >= 0; i--) {
        const k = Math.min(limit, offsets[i] / max);
        labels[i].style.setProperty("--k", String(k));
        const before = labels[i - 1];
        if (before)
          limit = k - (labels[i].offsetWidth + before.offsetWidth) / 2 / span;
      }
      current = target();
      draw(current);
    };

    goRef.current = (stop) => {
      const x = Math.min(offsets[stop], max);
      const behavior = isStill() ? "instant" : "smooth";
      if (phone.matches) {
        view.scrollTo({ left: -x, behavior });
        return;
      }
      const travel = root.offsetHeight - view.parentElement!.offsetHeight;
      const top = root.getBoundingClientRect().top + scrollY;
      scrollTo({ top: top + (x / max) * travel, behavior });
    };

    /* A sideways trackpad swipe moves the road the way it points. */
    const onWheel = (e: WheelEvent) => {
      if (phone.matches || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      scrollBy({ top: -e.deltaX, behavior: "instant" });
    };

    const resize = new ResizeObserver(measure);
    resize.observe(view);
    resize.observe(strip);
    addEventListener("scroll", wake, { passive: true });
    view.addEventListener("scroll", wake, { passive: true });
    view.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      removeEventListener("scroll", wake);
      view.removeEventListener("scroll", wake);
      view.removeEventListener("wheel", onWheel);
    };
  }, []);

  function onKeyDown(e: KeyboardEvent) {
    const step = e.key === "ArrowLeft" ? 1 : e.key === "ArrowRight" ? -1 : 0;
    if (!step || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const next = nearRef.current + step;
    if (next >= 0 && next < STOPS.length) goRef.current(next);
  }

  /* Tabbing to a link further along brings its stop on screen. */
  function onFocus(e: FocusEvent) {
    const stop = (e.target as HTMLElement).closest<HTMLElement>("[data-stop]");
    if (!stop) return;
    const i = Number(stop.dataset.stop);
    if (i !== nearRef.current) goRef.current(i);
  }

  return (
    <div className="dk" ref={rootRef}>
      <div className="dk-pin">
        <div
          className="dk-view"
          dir="rtl"
          ref={viewRef}
          tabIndex={0}
          role="region"
          aria-label="Dukkan case study, reads from right to left"
          onKeyDown={onKeyDown}
          onFocus={onFocus}
        >
          <div className="dk-strip" ref={stripRef}>
            <div className="dk-town" ref={townRef} aria-hidden="true" />

            <Stop i={0} width={1440} className="dk-dawn">
              <i className="dk-sun" aria-hidden="true" />
              <div className="dk-copy dk-at" data-slide="Dawn" style={at({ l: 72, t: 96, w: 600 })}>
                <h1>Start on the right</h1>
                <p>
                  Dukkan is a Saudi marketplace app, designed in Arabic first.
                  Walk its market the way Arabic is read, from dawn to the
                  closed deal.
                </p>
                <p className="dk-hint">
                  <svg viewBox="0 0 64 20" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                    <path d="M62 10H3M11 2 3 10l8 8" />
                  </svg>
                  <span className="dk-wide">Scroll to go left</span>
                  <span className="dk-narrow">Swipe to go on</span>
                </p>
              </div>
              <Image
                className="dk-hand"
                src="/assets/dukkan/hand.webp"
                alt="Dukkan home screen on a phone held in a hand"
                width={1200}
                height={1188}
                sizes="(max-width: 900px) 100vw, 52vw"
                preload
              />
            </Stop>

            <Stop i={1} width={1500} className="dk-shop">
              <Image
                className="dk-word"
                data-slide="The shop"
                src="/assets/dukkan/word.webp"
                alt="دُكان, the Dukkan logo"
                width={1400}
                height={628}
                sizes="(max-width: 900px) 92vw, 84vw"
                loading="eager"
              />
              <dl>
                {facts.map(([term, value]) => (
                  <div key={term}>
                    <dt>{term}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </Stop>

            <Stop i={2} width={1240}>
              <div className="dk-copy dk-red dk-at" data-slide="Fahd" style={at({ r: 80, t: 110, w: 560 })}>
                <h2>Fahd has a watch to sell</h2>
                <p>
                  But he has stopped trusting the market. Fake ads, sellers he
                  can’t check, and screens that wear him out.
                </p>
              </div>
              <Image
                className="dk-fahd-sad"
                src="/assets/dukkan/fahd-sad.webp"
                alt="Fahd, a cartoon man in a red shemagh, looking worried at his phone"
                width={1024}
                height={1524}
                sizes="(max-width: 900px) 90vw, 640px"
                loading={loading}
              />
            </Stop>

            <Stop i={3} width={1320}>
              <div className="dk-copy dk-at" data-slide="Survey" style={at({ r: 80, t: 64, w: 470 })}>
                <h2>So I asked 20 people like him</h2>
              </div>
              <ul className="dk-bubbles">
                {survey.map((s) => (
                  <li key={s.id} className={`dk-bubble is-${s.id}`}>
                    <strong>
                      {s.value}
                      <span>%</span>
                    </strong>
                    {s.text}
                  </li>
                ))}
              </ul>
            </Stop>

            <Stop i={4} width={1360}>
              <div className="dk-copy dk-at" data-slide="Rivals" style={at({ r: 80, t: 96, w: 440 })}>
                <h2>What the other shops didn’t stock</h2>
                <p>
                  <span className="dk-wide">
                    I compared Dukkan with the two markets people already
                    use.{" "}
                  </span>
                  These are the gaps Dukkan fills.
                </p>
              </div>
              <div className="dk-board dk-at" style={at({ l: 70, t: 72, w: 720 })}>
                <div className="dk-awning" style={{ "--n": 6 } as CSSProperties} aria-hidden="true" />
                <table>
                  <thead>
                    <tr>
                      <td />
                      {shops.map((s) => (
                        <th key={s} scope="col">
                          {s}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {comparison.map((row) => (
                      <tr key={row.feature}>
                        <th scope="row">{row.feature}</th>
                        {row.has.map((yes, i) => (
                          <td key={shops[i]}>
                            <Mark yes={yes} own={i === 0} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Stop>

            <Stop i={5} width={1300}>
              <div className="dk-copy dk-at" data-slide="Sketches" style={at({ r: 80, t: 150, w: 430 })}>
                <h2>Drawn in grey first</h2>
                <p>
                  More than 15 wireframes settled what goes where before any
                  colour arrived.
                </p>
              </div>
              <Image
                className="dk-wires"
                src="/assets/dukkan/wires.webp"
                alt="Grey wireframes of the Dukkan screens"
                width={1400}
                height={1349}
                sizes="(max-width: 900px) 100vw, 60vw"
                loading={loading}
              />
            </Stop>

            <Stop i={6} width={1720} className="dk-stall-stop">
              <div className="dk-copy dk-red dk-at" data-slide="The stall" style={at({ r: 110, t: 36, w: 760 })}>
                <h2>Eight shelves you can read by shape</h2>
              </div>
              <p className="dk-note dk-at" style={at({ l: 110, t: 56, w: 400 })}>
                Every category got its own 3D icon in the brand’s two colours.
              </p>
              <div className="dk-stall">
                <div className="dk-awning" style={{ "--n": 12 } as CSSProperties} aria-hidden="true" />
                <ul dir="rtl">
                  {categories.map((c) => (
                    <li key={c.icon}>
                      <Image
                        src={`/assets/dukkan/i-${c.icon}.webp`}
                        alt=""
                        width={c.w}
                        height={c.h}
                        sizes="(max-width: 900px) 30vw, 220px"
                        loading={loading}
                      />
                      <p>
                        <b lang="ar">{c.ar}</b>
                        <span dir="ltr">{c.en}</span>
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </Stop>

            <Stop i={7} width={1740} className="dk-photo">
              <div className="dk-copy dk-wide dk-at" style={at({ r: 80, t: 120, w: 430 })}>
                <h2>One photo writes the ad</h2>
                <p>
                  Fahd photographs the watch. The AI fills in the title,
                  section, price and description. He checks it and publishes.
                </p>
              </div>
              {/* One wide scene on desktop, three swipes on a phone. */}
              <div className="dk-steps" dir="rtl">
                <div className="dk-step" dir="ltr" data-slide="The photo">
                  <div className="dk-copy dk-narrow">
                    <h2>One photo writes the ad</h2>
                    <p>Fahd photographs the watch from a few angles.</p>
                  </div>
                  <Screen name="s-scan" alt="Camera screen photographing a watch" loading={loading} box={{ l: 832, t: 44, w: 306, rot: 3 }} />
                </div>
                <div className="dk-step" dir="ltr" data-slide="The check">
                  <div className="dk-copy dk-narrow">
                    <h2>He only checks it</h2>
                    <p>The AI fills in the title, section, price and description.</p>
                  </div>
                  <Screen name="s-review" alt="Ad review form already filled in by AI" loading={loading} box={{ l: 470, t: 24, w: 306, rot: -2 }} />
                </div>
                <div className="dk-step" dir="ltr" data-slide="On sale">
                  <div className="dk-copy dk-narrow">
                    <h2>The watch is on the shelf</h2>
                    <p>One tap, and the ad is live with its place on the map.</p>
                  </div>
                  <Screen name="s-pub" alt="Published ad with a green success bar" loading={loading} box={{ l: 108, t: 44, w: 306, rot: 2 }} />
                </div>
              </div>
            </Stop>

            <Stop i={8} width={1640}>
              <div className="dk-copy dk-at" data-slide="Browsing" style={at({ r: 80, t: 120, w: 440 })}>
                <h2>Then the buyers walk past</h2>
                <p>
                  Search, look closer, save it for later. Neither of the other
                  shops let people keep a find.
                </p>
              </div>
              <Screen name="s-results" alt="Search results for cats, with filters on top" loading={loading} box={{ l: 760, t: -150, w: 306 }} />
              <Screen className="dk-wide" name="s-product" alt="Product page with photos, description and map" loading={loading} box={{ l: 420, t: 44, w: 306 }} />
              <Screen className="dk-wide" name="s-fav" alt="Saved ads with red hearts" loading={loading} box={{ l: 80, t: 180, w: 306 }} />
            </Stop>

            <Stop i={9} width={1520} className="dk-dark">
              <div className="dk-copy dk-at" data-slide="The deal" style={at({ r: 80, t: 110, w: 500 })}>
                <h2>The bargaining stays in the shop</h2>
                <p>
                  Moving to WhatsApp used to mean leaving the app and losing the
                  deal. Here the item and its price stay pinned above the chat.
                </p>
              </div>
              <Screen className="dk-wide" name="s-chats" alt="List of chats with buyers and sellers" loading={loading} box={{ l: 470, t: -90, w: 306 }} />
              <Screen name="s-chat" alt="Chat about the watch, with the item pinned at the top" loading={loading} box={{ l: 96, t: 26, w: 318 }} />
            </Stop>

            <Stop i={10} width={1360} className="dk-dark">
              <div className="dk-copy dk-at" data-slide="The sign" style={at({ r: 80, t: 96, w: 470 })}>
                <h2>Two colours and a cart</h2>
                <p>
                  The logo is a market cart, so it works on a phone screen and
                  over a shop door.
                </p>
              </div>
              <div className="dk-brand dk-at" style={at({ l: 80, t: 90, w: 660 })}>
                <ul>
                  <li className="dk-icon">
                    <Image src="/assets/dukkan/cart.webp" alt="The Dukkan cart icon" width={700} height={606} sizes="160px" loading={loading} />
                  </li>
                  <li className="dk-paint is-red">
                    <strong>Red</strong>#A60D0D
                  </li>
                  <li className="dk-paint is-orange">
                    <strong>Orange</strong>#E17420
                  </li>
                </ul>
                <p className="dk-type" lang="ar" dir="rtl">
                  تجوّل
                </p>
                <p>Tajawal, the only typeface. Its name means wander.</p>
              </div>
            </Stop>

            <Stop i={11} width={1440} className="dk-dark dk-night">
              <Lights />
              <i className="dk-moon" aria-hidden="true" />
              <div className="dk-copy dk-at" data-slide="Night" style={at({ l: 72, t: 104, w: 600 })}>
                <h2 lang="ar" dir="rtl">
                  كل صفقة تبدأ هنا
                </h2>
                <p>Every deal starts here. Fahd’s ended here too.</p>
                <a className="button" href={yume.href} target="_blank" rel="noreferrer">
                  Next journey: Yume <span aria-hidden="true">↗</span>
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
                <a className="dk-behance" href={BEHANCE} target="_blank" rel="noreferrer">
                  See every board on Behance <span aria-hidden="true">↗</span>
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </div>
              <Image
                className="dk-fahd-happy"
                src="/assets/dukkan/fahd-stand.webp"
                alt="Fahd standing and smiling, phone in hand"
                width={530}
                height={1410}
                sizes="(max-width: 900px) 40vw, 300px"
                loading={loading}
              />
            </Stop>
          </div>
        </div>

        <nav className="dk-road" aria-label="Stops on the road">
          {STOPS.map((name, i) => (
            <button
              key={name}
              type="button"
              data-label={i}
              aria-current={i === near ? "step" : undefined}
              style={{ "--k": i / (STOPS.length - 1) } as CSSProperties}
              onClick={() => goRef.current(i)}
            >
              {name}
            </button>
          ))}
          <p className="dk-now" aria-hidden="true">
            {slide}
          </p>
        </nav>
        <div
          className={`dk-cart${near >= DUSK ? " is-lit" : ""}`}
          ref={cartRef}
          aria-hidden="true"
        >
          <Image src="/assets/dukkan/cart.webp" alt="" width={700} height={606} sizes="110px" loading="eager" />
        </div>
      </div>
    </div>
  );
}
