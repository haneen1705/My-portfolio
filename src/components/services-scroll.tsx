"use client";
import { useEffect, useRef, useState } from "react";
import { services } from "@/data/services";

const N = services.length;
const R = 84; // ring radius in the 200×200 viewBox
const C = 2 * Math.PI * R;

/** One 9×9 grid of dots; lit dots follow the active service's icon. */
function DotIcon({ index }: { index: number }) {
  const icon = services[index].icon;
  const dots = [];
  for (let y = 0; y < 9; y++) {
    for (let x = 0; x < 9; x++) {
      const on = icon[y][x] === "#";
      dots.push(
        <circle
          key={`${x}-${y}`}
          cx={x * 7 + 3.5}
          cy={y * 7 + 3.5}
          r={on ? 2.3 : 1}
          className={on ? "svc-dot is-on" : "svc-dot"}
          // A scattered delay so icons dissolve and re-form dot by dot.
          style={{ transitionDelay: `${((x * 7 + y * 13) % 11) * 22}ms` }}
        />,
      );
    }
  }
  return (
    <svg className="svc-icon" viewBox="0 0 63 63" aria-hidden="true">
      {dots}
    </svg>
  );
}

/**
 * Services, after Projects: the section pins while you scroll; a vertical list
 * of services slides up past a fixed reading line, the one on the line lights
 * up with its description, and a ring in the middle fills as you go, with a
 * dot icon that re-forms for each service. Reduced motion gets a plain list.
 */
export function ServicesScroll() {
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const arcRef = useRef<SVGCircleElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const section = sectionRef.current!;
    const list = listRef.current!;
    const arc = arcRef.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = -1;

    function update() {
      frame = 0;
      const items = Array.from(list.children) as HTMLElement[];
      if (reduced.matches) {
        list.style.transform = "";
        for (const el of items) el.style.opacity = "";
        return;
      }
      const box = section.getBoundingClientRect();
      const span = Math.max(box.height - innerHeight, 1);
      const p = Math.min(Math.max(-box.top / span, 0), 1);
      const pos = p * (N - 1);
      const step = items[1] ? items[1].offsetTop - items[0].offsetTop : 1;
      list.style.transform = `translate3d(0, ${-pos * step}px, 0)`;
      items.forEach((el, i) => {
        const d = Math.abs(i - pos);
        el.style.opacity = String(Math.max(0.08, 1 - d * 0.62));
      });
      arc.style.strokeDashoffset = String(C * (1 - (pos + 1) / N));
      const now = Math.round(pos);
      if (now !== last) {
        last = now;
        setActive(now);
      }
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    reduced.addEventListener("change", onScroll);
    update();
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      reduced.removeEventListener("change", onScroll);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="services"
      id="services"
      aria-labelledby="services-title"
      style={{ "--svc-count": N } as React.CSSProperties}
    >
      <div className="svc-pin">
        <div className="svc-intro">
          <h2 id="services-title">
            <span className="section-label">[/services]</span>
            what i can do for you
          </h2>
          <p className="svc-count" aria-hidden="true">
            <span>{String(active + 1).padStart(2, "0")}</span> /{" "}
            {String(N).padStart(2, "0")}
          </p>
        </div>

        <div className="svc-ring" aria-hidden="true">
          <svg viewBox="0 0 200 200">
            <circle className="svc-ticks" cx="100" cy="100" r={R} />
            <circle
              ref={arcRef}
              className="svc-arc"
              cx="100"
              cy="100"
              r={R}
              strokeDasharray={C}
              strokeDashoffset={C * (1 - 1 / N)}
            />
          </svg>
          <DotIcon index={active} />
        </div>

        <div className="svc-window">
          <ol ref={listRef} className="svc-list">
            {services.map((s, i) => (
              <li key={s.title} className={i === active ? "is-active" : ""}>
                <h3>{s.title}</h3>
                <div className="svc-desc">
                  {s.kicker && <p className="svc-kicker">{s.kicker}</p>}
                  <p>{s.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
