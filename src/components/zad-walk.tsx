"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type FocusEvent } from "react";
import { aisles, items, rivals, shortVersion, stops, team, wanted, zadBehance, type ZadItem } from "@/data/zad";
import { featuredProjects } from "@/data/featured-projects";
import { StoreSound } from "./zad-sound";
import "./zad-walk.css";

/*
 * The ZAD case study: a walk through a hypermarket. Scrolling moves the camera
 * (--cam) down one long aisle behind Fatima. The groceries on the shelves hold
 * the story. Visitors read what they like, take what they like, and can go to
 * the checkout at any time.
 *
 * The store is drawn in its own unit (--u, a share of the stage's height), so
 * every size and depth below is in "store units".
 */

const next = featuredProjects.find((p) => p.slug === "yume")!;
const src = (name: string) => `/assets/zad/${name}.webp`;
const byId = (id: string) => items.find((i) => i.id === id)!;

const FROM = 60;
const TO = 3900;
/** Where "Walk on" stops: the door, the three aisles, the till. */
const STOPS = [FROM, 430, 1700, 3010, TO];
/* Narrow aisles stop a little earlier, so the nearest groceries stay in view. */
const STOPS_NARROW = [FROM, 230, 1500, 2810, TO];
const NARROW = "(max-width: 900px) and (orientation: portrait)";
const stopsNow = () => (matchMedia(NARROW).matches ? STOPS_NARROW : STOPS);
/** How far in front of the camera an item stands when it is picked. */
const REACH = 470;
const FAR = -4600;
const TILE = 1067;
const TILES = [0, 1, 2, 3, 4].map((i) => FAR + i * TILE);

/** Where each grocery lands in the basket: centre x, bottom, size (% of the drawing), tilt. */
const SLOTS: [number, number, number, number][] = [
  [61, 70, 33, -8], [72, 70, 35, 6], [78.7, 69, 49, 10], [65, 62, 36, -6],
  [76, 60, 37.5, 8], [61, 55, 34.6, -10], [70.5, 53, 40.4, 4], [80, 52, 34.6, 12],
  [63.7, 47, 43.3, -8], [74.6, 45, 40.4, 8], [67.8, 42, 37.5, -4], [80, 43, 40.4, 10],
];

function motionOff() {
  return (
    document.documentElement.dataset.motion === "off" ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

/** What the panel shows above the words. */
function Detail({ item }: { item: ZadItem }) {
  const [night, setNight] = useState(false);
  switch (item.id) {
    case "problem":
      return <blockquote className="zd-quote">“Why do I have to repeat the same order every time?”</blockquote>;
    case "survey":
      return (
        <ul className="zd-bars" aria-label="What matters most in a grocery app">
          {wanted.map((b) => (
            <li key={b.label} style={{ "--v": b.value } as CSSProperties}>
              <span>{b.label}</span>
              <span>{b.value}%</span>
            </li>
          ))}
        </ul>
      );
    case "fatima":
      return <img className="zd-face" src={src("fatima")} alt="Fatima, in a white headscarf, smiling" />;
    case "rivals":
      return (
        <dl className="zd-rivals">
          {rivals.map((r) => (
            <div key={r.name}>
              <dt>{r.name} had no</dt>
              <dd>{r.missing.join(", ").toLowerCase().replace("ai ", "AI ")}</dd>
            </div>
          ))}
        </dl>
      );
    case "home":
    case "scan":
    case "offers":
    case "rewards": {
      const shot = { home: "scr-home", scan: "scr-scan-meal", offers: "scr-offers", rewards: "scr-rewards" }[item.id];
      return (
        <div className="zd-phone">
          <img src={src(shot)} alt={`${item.title}, a screen from the ZAD app`} />
        </div>
      );
    }
    case "swaps":
      return <img className="zd-wide" src={src("swap")} alt="The healthier swaps screen: two products side by side" />;
    case "dark":
      return (
        <div className="zd-night">
          <img src={src(night ? "phones-dark" : "phones-light")} alt={`Four ZAD screens in ${night ? "dark" : "light"} mode`} />
          <button type="button" className="zd-switch" role="switch" aria-checked={night} onClick={() => setNight(!night)}>
            <i aria-hidden="true" />
            Night
          </button>
        </div>
      );
    case "brand":
      return (
        <div className="zd-tile">
          <img src={src("logo")} alt="The ZAD logo in English and Arabic, the D drawn as a shopping cart" />
        </div>
      );
    default:
      return (
        <div className="zd-tile">
          <img src={src(`x-${item.image}`)} alt="" />
        </div>
      );
  }
}

/** The van sets off once the street is on screen and puts up a sign at each stop. */
function Delivery() {
  const street = useRef<HTMLDivElement>(null);
  // null: parked, every sign up (no script, or no motion wanted).
  const [at, setAt] = useState<number | null>(null);
  const [driving, setDriving] = useState(false);
  const last = stops.length - 1;

  useEffect(() => {
    if (motionOff()) return;
    setAt(-1);
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        if (motionOff()) setAt(null);
        else setDriving(true);
      },
      { threshold: 0.6 },
    );
    seen.observe(street.current!);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    if (!driving || at === null) return;
    // The first leg starts at once, then a short wait at every stop.
    const timer = setTimeout(
      () => (at < last ? setAt(at + 1) : setDriving(false)),
      at < 0 ? 250 : 1350,
    );
    return () => clearTimeout(timer);
  }, [driving, at, last]);

  const again = () => {
    if (motionOff()) return;
    setAt(-1);
    setDriving(true);
  };

  return (
    <section className="zd-delivery" aria-labelledby="zd-delivery-title">
      <div className="zd-street" ref={street}>
        <img className="zd-city" src={src("x-street")} alt="" loading="lazy" />
        <header>
          <h2 id="zd-delivery-title">Your order is on its way</h2>
          <p>It left on 29 October 2025, with six stops to make.</p>
        </header>
        <ol>
          {stops.map((s, i) => (
            <li key={s.title} data-up={at === null || i <= at}>
              <div>
                <h3>{s.title}</h3>
                <p className="zd-when">{s.when}</p>
                <p className="zd-what">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div
          className="zd-van"
          aria-hidden="true"
          data-away={at === -1 || undefined}
          data-driving={driving || undefined}
          style={{ "--n": at === null ? last : Math.max(0, at) } as CSSProperties}
        >
          {/* A new key per stop restarts the bumpy ride. */}
          <div key={at}>
            <img src={src("x-van")} alt="" />
            <img src={src("logo-white")} alt="" />
          </div>
        </div>
        <button type="button" className="zd-btn zd-again" onClick={again} data-ready={at === last && !driving}>
          Drive again
        </button>
      </div>
    </section>
  );
}

export function ZadWalk() {
  const [cart, setCart] = useState<string[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);
  const [stop, setStop] = useState(0);
  const [muted, setMuted] = useState(false);
  const [news, setNews] = useState("");

  const root = useRef<HTMLDivElement>(null);
  const walk = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const checkout = useRef<HTMLElement>(null);
  const panel = useRef<HTMLElement>(null);
  const sound = useRef<StoreSound | null>(null);
  const picked = useRef<{ id: string; cam: number; until: number } | null>(null);

  // One loop moves the camera and the loudness of the store.
  useEffect(() => {
    const store = (sound.current = new StoreSound());
    const el = stage.current!;
    const tiles = [...el.querySelectorAll<HTMLElement>("[data-z]")];
    let cam = FROM;
    let first = true;
    let frame = 0;
    let shownStop = 0;
    let was = 0;

    const tick = (now: number) => {
      frame = 0;
      const calm = motionOff();
      const at = stopsNow();
      const box = walk.current!.getBoundingClientRect();
      const run = box.height - el.offsetHeight;
      const t = clamp((parseFloat(getComputedStyle(el).top) - box.top) / run, 0, 1);
      let goal = FROM + t * (TO - FROM);
      if (calm) goal = at.reduce((a, b) => (Math.abs(b - goal) < Math.abs(a - goal) ? b : a));
      const dt = first ? 1000 : Math.min(64, now - was || 16);
      was = now;
      const ease = calm || first ? 1 : 1 - Math.exp(-dt / 110);
      const before = cam;
      cam += (goal - cam) * ease;
      if (Math.abs(goal - cam) < 0.4) cam = goal;
      const speed = first ? 0 : Math.abs(cam - before) / dt;
      el.style.setProperty("--cam", cam.toFixed(2));
      el.style.setProperty("--bob", calm ? "0" : Math.abs(Math.sin(cam / 46)).toFixed(3));
      el.style.setProperty("--in", clamp((cam - FROM) / 260, 0, 1).toFixed(3));
      for (const tile of tiles) {
        // Passed for good: let the browser drop the layer.
        tile.style.visibility = Number(tile.dataset.z) + cam > 1000 ? "hidden" : "";
      }
      el.toggleAttribute("data-inside", cam > FROM + 120);

      const place = at.reduce((best, s, i) => (Math.abs(s - goal) < Math.abs(at[best] - goal) ? i : best), 0);
      if (place !== shownStop) {
        shownStop = place;
        setStop(place);
      }
      const p = picked.current;
      if (p && now > p.until && Math.abs(goal - p.cam) > 330) {
        picked.current = null;
        setOpen(null);
      }

      const till = checkout.current!.getBoundingClientRect();
      const atTill = till.top < innerHeight * 0.55 && till.bottom > innerHeight * 0.45;
      const inStore = till.top >= innerHeight * 0.55 && box.bottom > 0;
      store.level("market", inStore ? 0.4 : atTill ? 0.12 : 0, 0.5);
      store.level("checkout", atTill ? 0.45 : 0, 0.5);
      store.level("wheels", inStore ? Math.min(0.35, speed * 0.3) : 0, 0.12);

      first = false;
      if (cam !== goal) frame = requestAnimationFrame(tick);
      else was = 0;
    };
    const ask = () => {
      frame ||= requestAnimationFrame(tick);
    };
    const hush = () => store.hush(document.hidden);
    const watch = new MutationObserver(ask);
    watch.observe(document.documentElement, { attributeFilter: ["data-motion"] });
    ask();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    document.addEventListener("visibilitychange", hush);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
      document.removeEventListener("visibilitychange", hush);
      store.close();
    };
  }, []);

  const walkTo = (cam: number, how: "smooth" | "instant" = "smooth") => {
    const el = stage.current!;
    const box = walk.current!.getBoundingClientRect();
    const run = box.height - el.offsetHeight;
    const top = scrollY + box.top - parseFloat(getComputedStyle(el).top) + ((cam - FROM) / (TO - FROM)) * run;
    scrollTo({ top, behavior: motionOff() ? "instant" : how });
  };
  const camNow = () => Number(stage.current!.style.getPropertyValue("--cam")) || FROM;

  const pick = (id: string, how: "smooth" | "instant" = "smooth") => {
    sound.current?.start();
    const goal = clamp(-byId(id).z - REACH, FROM + 140, TO);
    // Far away or behind: walk up to it first.
    const far = Math.abs(camNow() - goal) > 300;
    if (far) walkTo(goal, how);
    picked.current = { id, cam: far ? goal : camNow(), until: performance.now() + (far ? 1600 : 0) };
    // Look again once the walk is over, in case they scrolled away meanwhile.
    if (far) setTimeout(() => dispatchEvent(new Event("resize")), 1700);
    setOpen(id);
  };
  const close = (refocus = true) => {
    const id = picked.current?.id;
    picked.current = null;
    setOpen(null);
    if (id && refocus) root.current?.querySelector<HTMLElement>(`[data-item="${id}"]`)?.focus({ preventScroll: true });
  };
  useEffect(() => {
    if (open) panel.current?.focus({ preventScroll: true });
  }, [open]);

  const add = (id: string) => {
    sound.current?.start();
    if (cart.includes(id)) {
      setCart(cart.filter((c) => c !== id));
      setNews(`${byId(id).title} is back on the shelf.`);
      return;
    }
    sound.current?.drop();
    setCart([...cart, id]);
    setFresh(id);
    setNews(`${byId(id).title} is in the cart. ${cart.length + 1} so far.`);
    close();
  };
  const step = (by: number) => {
    sound.current?.start();
    close(false);
    const to = stop + by;
    if (to >= STOPS.length - 1) toTill();
    else walkTo(stopsNow()[Math.max(0, to)]);
  };
  const toTill = () => {
    sound.current?.start();
    close(false);
    checkout.current?.focus({ preventScroll: true });
    checkout.current?.scrollIntoView({ behavior: motionOff() ? "instant" : "smooth", block: "start" });
  };
  const toggleSound = () => {
    sound.current?.mute(!muted);
    setMuted(!muted);
  };
  // Tabbing along the shelves walks along them too.
  const reach = (e: FocusEvent<HTMLButtonElement>, z: number) => {
    if (!e.currentTarget.matches(":focus-visible")) return;
    const away = -z - camNow();
    if (away < 180 || away > 900) walkTo(clamp(-z - REACH, FROM + 140, TO), "instant");
  };

  const item = open ? byId(open) : null;
  const has = item ? cart.includes(item.id) : false;
  const bought = items.filter((i) => cart.includes(i.id));
  const left = items.filter((i) => !cart.includes(i.id));
  const printed = bought.length ? bought : shortVersion.map(byId);

  const speaker = (
    <button type="button" className="zd-round zd-speaker" onClick={toggleSound} aria-pressed={!muted} aria-label="Store sounds">
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        <path className="is-body" d="M4 9.500v5h3.500l4.5 4v-13l-4.5 4z" />
        <path d={muted ? "M16 9.500l5 5M21 9.500l-5 5" : "M15.5 9.200q1.8 2.8 0 5.600M18.3 6.800q3.6 5.2 0 10.4"} />
      </svg>
    </button>
  );

  return (
    <div className="zd" ref={root}>
      <section className="zd-walk" ref={walk} aria-labelledby="zd-title">
        <div className="zd-stage" ref={stage} onKeyDown={(e) => e.key === "Escape" && open && close()}>
          <div className="zd-world">
            <div className="zd-end-wall" />
            {TILES.map((z, i) => (
              <div key={z} className="zd-block" data-z={z} style={{ "--z": z, zIndex: i } as CSSProperties}>
                <i className="is-ceiling" />
                <i className="is-floor" />
                <i className={`is-left is-${i % 2 ? "a" : "b"}`} />
                <i className={`is-right is-${i % 2 ? "b" : "a"}`} />
              </div>
            ))}
            {aisles.map((a) => (
              <div key={a.title} className="zd-group" role="group" aria-label={a.title}>
                <p className="zd-sign" aria-hidden="true" data-z={a.z} style={{ "--z": a.z, zIndex: 5000 + a.z } as CSSProperties}>
                  {a.title}
                </p>
                {a.items.map((i) => (
                  <button
                    key={i.id}
                    type="button"
                    data-item={i.id}
                    className="zd-item"
                    aria-label={`${i.title}, ${i.tag}${cart.includes(i.id) ? ", in your cart" : ""}`}
                    onClick={() => pick(i.id)}
                    onFocus={(e) => reach(e, i.z)}
                    style={{ "--z": i.z + 20, "--s": i.side, "--y": i.shelf ? 158 : 20, "--h": i.height, zIndex: 5000 + i.z } as CSSProperties}
                  >
                    <span className="zd-good" data-gone={cart.includes(i.id) || undefined}>
                      <img src={src(`s-${i.image}`)} alt="" />
                      {i.id === "brand" && <img className="zd-print" src={src("logo")} alt="" />}
                    </span>
                    <span className="zd-label">{i.title}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>

          <div className="zd-shopper" role="img" aria-label="Fatima from behind in a long abaya, pushing a shopping cart">
            {items.map((i, n) => {
              if (!cart.includes(i.id)) return null;
              const [x, y, s, r] = SLOTS[n];
              return (
                <span key={i.id} data-fresh={fresh === i.id || undefined} style={{ left: `${x - s / 2}%`, top: `${y}%`, width: `${s}%`, rotate: `${r}deg` }}>
                  <img src={src(`x-${i.image}`)} alt="" />
                </span>
              );
            })}
            <img src={src("x-shopper")} alt="" width={603} height={1200} fetchPriority="high" />
          </div>

          <div className="zd-board">
            <img src={src("logo-white")} alt="ZAD" width={522} height={274} />
            <h1 id="zd-title">Fill a cart with our case study</h1>
            <p>
              An AI grocery app for Saudi Arabia. Walk the aisles with Fatima, read
              what you like, and take only what you want.
            </p>
          </div>

          <div className="zd-bar" data-open={open ? true : undefined}>
            <button type="button" className="zd-btn is-green" onClick={toTill}>
              Checkout
              <strong>
                {cart.length}
                <span className="visually-hidden"> in the cart</span>
              </strong>
            </button>
            {speaker}
            {stop === 0 ? (
              <button type="button" className="zd-btn is-yellow is-next" onClick={() => step(1)}>
                Start shopping
              </button>
            ) : (
              <>
                <button type="button" className="zd-btn is-next" onClick={() => step(-1)}>
                  Back
                </button>
                <button type="button" className="zd-btn is-yellow" onClick={() => step(1)}>
                  {stop >= STOPS.length - 2 ? "To the till" : "Walk on"}
                </button>
              </>
            )}
          </div>

          {item && (
            <section className="zd-panel" key={item.id} ref={panel} tabIndex={-1} aria-labelledby="zd-item-title">
              <button type="button" className="zd-round zd-close" onClick={() => close()} aria-label="Close">
                <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                  <path d="M2 2l12 12M14 2L2 14" />
                </svg>
              </button>
              <div className="zd-read">
                <Detail item={item} />
                <h2 id="zd-item-title">{item.title}</h2>
                <p className="zd-lead">{item.lead}</p>
                <p>{item.body}</p>
              </div>
              <button type="button" className="zd-btn is-green" onClick={() => add(item.id)}>
                {has ? "Put it back" : "Add to cart"}
              </button>
            </section>
          )}
        </div>
      </section>

      <section className="zd-checkout" ref={checkout} tabIndex={-1} aria-labelledby="zd-receipt-title">
        <div className="zd-counter" aria-hidden="true">
          <div>
            <img src={src("x-till")} alt="" />
          </div>
        </div>
        <div className="zd-receipt">
          <div>
            <img src={src("logo")} alt="ZAD" width={522} height={274} />
            <h2 id="zd-receipt-title">Your receipt</h2>
            <p>{bought.length ? `${bought.length} of ${items.length} items` : "Just looking? Here is the short version."}</p>
            <ul>
              {printed.map((i) => (
                <li key={i.id}>
                  <strong>
                    <span>{i.title}</span>
                    <span>{i.tag}</span>
                  </strong>
                  {i.takeaway}
                </li>
              ))}
            </ul>
            <p className="zd-total">
              <span>Total</span>
              <span>5 weeks</span>
            </p>
            <p>7 designers. Thank you for shopping.</p>
          </div>
        </div>
        <div className="zd-thanks">
          <div>
            <p className="zd-goods" aria-hidden="true">
              {bought.slice(-6).map((i) => (
                <img key={i.id} src={src(`x-${i.image}`)} alt="" />
              ))}
            </p>
            <h2>{!bought.length ? "Empty cart, no problem" : left.length ? "That’s all you need" : "That’s everything, thank you"}</h2>
            {left.length > 0 && (
              <>
                <p>{bought.length ? "The rest is still on the shelves, if you want to go back for it." : "The whole story is on the shelves, if you want to go back for it."}</p>
                <ul aria-label="Still on the shelves">
                  {left.map((i) => (
                    <li key={i.id}>
                      <button type="button" onClick={() => pick(i.id)}>
                        {i.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
          {speaker}
        </div>
      </section>

      <Delivery />

      <section className="zd-end" aria-labelledby="zd-end-title">
        <h2 id="zd-end-title">Delivered by seven people at UXAWY</h2>
        <ul>
          {team.map((t) => (
            <li key={t.id}>
              <img src={src(`t-${t.id}`)} alt="" width={300} height={300} loading="lazy" />
              <strong>{t.name}</strong>
              <span>{t.role}</span>
            </li>
          ))}
        </ul>
        <div className="zd-links">
          <Link className="zd-btn is-yellow" href={next.href}>
            Next journey: {next.title}
          </Link>
          <a className="zd-btn is-line" href={zadBehance} target="_blank" rel="noreferrer">
            See every board on Behance
            <span className="visually-hidden"> (opens in a new tab)</span>
          </a>
        </div>
      </section>
      <p className="visually-hidden" role="status">
        {news}
      </p>
    </div>
  );
}
