"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { chapters, commerzaBehance, findings, orders, statuses } from "@/data/commerza";
import { featuredProjects, projectLink } from "@/data/featured-projects";
import "./commerza-journey.css";

/*
 * The Commerza case study: one working day with Yasser, the store owner in
 * the screens. Each chapter's title stays pinned while its tiles open beside
 * it, and a small sales chart fills up as the day goes on.
 */

const next = featuredProjects.find((p) => p.slug === "zeyphr")!;

function Shot({
  name,
  alt,
  w,
  h,
  className,
  sizes = "(max-width: 900px) 94vw, 56vw",
  eager,
}: {
  name: string;
  alt: string;
  w: number;
  h: number;
  className?: string;
  sizes?: string;
  eager?: boolean;
}) {
  return (
    <Image
      className={className}
      src={`/assets/commerza/${name}.webp`}
      alt={alt}
      width={w}
      height={h}
      sizes={sizes}
      preload={eager}
    />
  );
}

function Chapter({ index, children }: { index: number; children: ReactNode }) {
  const { id, title, text } = chapters[index];
  return (
    <section className="cz-chapter" id={id} aria-labelledby={`${id}-title`}>
      <div className="cz-copy">
        <h2 id={`${id}-title`}>{title}</h2>
        <p>{text}</p>
      </div>
      <div className="cz-tiles">{children}</div>
    </section>
  );
}

/** A hundred dots, filled from the bottom row up. */
function Dots({ share, color }: { share: number; color: string }) {
  const dots = (from: number, to: number) =>
    Array.from({ length: to - from }, (_, i) => {
      const n = from + i;
      return <circle key={n} cx={5 + (n % 10) * 10} cy={95 - Math.floor(n / 10) * 10} r="3.4" />;
    });
  return (
    <svg className="cz-dots" viewBox="0 0 100 100" aria-hidden="true">
      <g fill="#dedede">{dots(0, 100)}</g>
      <g className="cz-dots-on" fill={color}>
        {dots(0, share)}
      </g>
    </svg>
  );
}

function OrderList() {
  const [filter, setFilter] = useState<(typeof statuses)[number]>("All");
  const shown = orders.filter((o) => filter === "All" || o.status === filter);
  return (
    <div className="cz-tile cz-orders">
      <h3>Try the filters</h3>
      <div className="cz-chips" role="group" aria-label="Show orders by status">
        {statuses.map((s) => (
          <button key={s} type="button" data-status={s} aria-pressed={s === filter} onClick={() => setFilter(s)}>
            {s}
          </button>
        ))}
      </div>
      <p className="visually-hidden" role="status">
        {shown.length} of {orders.length} orders shown
      </p>
      <ul>
        {shown.map((o) => (
          <li key={o.id}>
            <span className="cz-order-id">{o.id}</span>
            <strong>{o.customer}</strong>
            <span className="cz-order-date">{o.date}</span>
            <span className="cz-order-total">{o.total}</span>
            <em data-status={o.status}>{o.status}</em>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The day so far, as a sales chart. Each bar jumps to its chapter. */
function DayChart({ day }: { day: { current: HTMLDivElement | null } }) {
  const chart = useRef<HTMLElement>(null);
  const bars = useRef<(HTMLAnchorElement | null)[]>([]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const root = day.current;
    if (!root) return;
    const sections = [...root.querySelectorAll<HTMLElement>(".cz-chapter")];
    const copy = [...root.querySelectorAll(".cz-copy > *")];
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = innerHeight * 0.6;
      let at = 0;
      sections.forEach((section, i) => {
        const box = section.getBoundingClientRect();
        const done = Math.min(1, Math.max(0, (line - box.top) / box.height));
        if (done > 0) at = i;
        bars.current[i]?.style.setProperty("--done", done.toFixed(3));
      });
      setCurrent(at);
      const mine = chart.current?.getBoundingClientRect();
      if (!mine) return;
      const passing = copy.some((el) => {
        const box = el.getBoundingClientRect();
        return box.bottom > mine.top && box.top < mine.bottom;
      });
      chart.current?.classList.toggle("is-aside", passing);
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    wake();
    const resize = new ResizeObserver(wake);
    resize.observe(root);
    addEventListener("scroll", wake, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      removeEventListener("scroll", wake);
    };
  }, [day]);

  return (
    <div className="cz-chart-pin">
      <nav className="cz-chart" ref={chart} aria-label="Parts of the day">
        {chapters.map((c, i) => (
          <a
            key={c.id}
            href={`#${c.id}`}
            aria-current={i === current ? "true" : undefined}
            style={{ "--bar": `${c.bar}%` } as CSSProperties}
            ref={(el) => {
              bars.current[i] = el;
            }}
          >
            <i aria-hidden="true" />
            <span>{c.title}</span>
          </a>
        ))}
      </nav>
    </div>
  );
}

export function CommerzaJourney() {
  const day = useRef<HTMLDivElement>(null);

  return (
    <div className="cz">
      <section className="cz-hero" aria-label="Commerza">
        <div className="cz-hero-copy">
          <i className="cz-mark" aria-hidden="true" />
          <h1>Commerza</h1>
          <p>
            A sales dashboard for fashion stores. Spend a working day in it with
            Yasser, from first login to closing time.
          </p>
        </div>
        <Shot
          className="cz-hero-tablet"
          name="tablet-hands"
          alt="Two hands holding a tablet with the Commerza dashboard: Welcome back, Yasser"
          w={2047}
          h={1565}
          sizes="(max-width: 900px) 100vw, 60vw"
          eager
        />
      </section>

      <div className="cz-day" ref={day}>
        <DayChart day={day} />

        <Chapter index={0}>
          <div className="cz-tile is-photo">
            <Shot name="stressed" alt="A man at a laptop, holding his head in his hand" w={1300} h={972} />
          </div>
          <div className="cz-tile cz-findings">
            <h3>What store owners told me</h3>
            <ul>
              {findings.map((f) => (
                <li key={f.share}>
                  <Dots share={f.share} color={f.color} />
                  <p>
                    <strong>{f.share}%</strong> {f.text}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </Chapter>

        <Chapter index={1}>
          <div className="cz-tile is-orange is-screen">
            <Shot name="dashboard" alt="The dashboard: revenue, products sold and new orders on top, then yearly sales, best selling categories and top products" w={1734} h={1332} />
          </div>
          <div className="cz-tile is-photo">
            <Shot name="reading" alt="A woman at a laptop, with the Sales and Revenue chart beside her" w={1700} h={1041} />
          </div>
        </Chapter>

        <Chapter index={2}>
          <div className="cz-tile is-photo">
            <Shot name="packing" alt="A store owner packing an order beside the Edit Product panel for a brown leather jacket" w={1800} h={1280} />
          </div>
          <div className="cz-tile is-peach is-right">
            <Shot name="products" alt="Product catalog with stock, price and sales for each item" w={1240} h={1169} />
          </div>
          <div className="cz-tile is-orange is-left">
            <Shot name="edit" alt="The Edit Product panel open over the catalog, with price, stock and status" w={1339} h={1169} />
          </div>
        </Chapter>

        <Chapter index={3}>
          <div className="cz-tile is-peach is-screen">
            <Shot name="orders" alt="Orders screen: 441 in total, 58 pending, 134 shipped and 249 delivered, above the order list" w={1627} h={1255} />
          </div>
          <OrderList />
          <div className="cz-tile is-orange is-hands">
            <Shot name="order-hands" alt="Order details open on a tablet, with a timeline from placed to delivered" w={1627} h={1117} />
          </div>
        </Chapter>

        <Chapter index={4}>
          <div className="cz-tile is-orange is-right">
            <Shot name="customers" alt="Customer list with location, number of orders and total spent" w={1240} h={1169} />
          </div>
          <div className="cz-tile is-peach is-left">
            <Shot name="profile" alt="Sara Khalid’s profile: 14 orders, 3,240 EGP spent, favourite categories and loyalty score" w={1339} h={1168} />
          </div>
        </Chapter>

        <Chapter index={5}>
          <div className="cz-tile is-white cz-kit">
            <p className="cz-type">
              <span aria-hidden="true">Aa</span> Plus Jakarta Sans
            </p>
            <ul aria-label="Colours">
              <li style={{ background: "#ff4d00" }}>#FF4D00</li>
              <li style={{ background: "#0d0d0d", color: "#fff" }}>#0D0D0D</li>
              <li style={{ background: "#fcfcfc" }}>#FCFCFC</li>
            </ul>
          </div>
          <div className="cz-tile is-photo is-tall">
            <Shot name="desktop" alt="The Customers screen on a desktop computer" w={1400} h={1750} />
          </div>
          <div className="cz-pair">
            <div className="cz-tile is-orange is-phone">
              <Shot name="phone-hand" alt="The same dashboard on a phone, held in one hand" w={1042} h={1425} sizes="(max-width: 900px) 94vw, 28vw" />
            </div>
            <div className="cz-tile is-photo">
              <Shot name="convertible" alt="Profile and password settings on two folding laptops" w={1400} h={1750} sizes="(max-width: 900px) 94vw, 28vw" />
            </div>
          </div>
        </Chapter>

        <Chapter index={6}>
          <div className="cz-tile is-photo">
            <Shot name="billboard" alt="An orange Commerza billboard: Smart, simple and powerful fashion sales management" w={1800} h={1323} />
          </div>
          <div className="cz-tile is-white is-cards">
            <Shot name="cards" alt="A stack of orange Commerza cards" w={1400} h={764} />
          </div>
        </Chapter>
      </div>

      <section className="cz-end" aria-label="Closing time">
        <h2>Closing time</h2>
        <p>
          Yasser logs out. The store has a dashboard that works as fast as he
          does.
        </p>
        <div className="cz-links">
          <a className="button" {...projectLink(next)}>
            Next journey: {next.title} <span aria-hidden="true">↗</span>
            <span className="visually-hidden"> (opens in a new tab)</span>
          </a>
          <a className="button button-secondary" href={commerzaBehance} target="_blank" rel="noreferrer">
            See every board on Behance <span aria-hidden="true">↗</span>
            <span className="visually-hidden"> (opens in a new tab)</span>
          </a>
        </div>
      </section>
    </div>
  );
}
