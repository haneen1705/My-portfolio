"use client";

import { useEffect, useRef } from "react";
import { EXPERIENCE } from "@/data/experience";
import "./experience-timeline.css";

/* Vertical timeline of where Haneen has worked. A thin rail runs down the
   list; a lime line fills it as the page scrolls, and each role's dot lights
   up once the line reaches it. Entries rise in as they come on screen.
   Reduced motion or Pause motion: the rail is full, every dot is lit and
   nothing moves. */
export function ExperienceTimeline() {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const root = document.documentElement;
    const reducedMq = matchMedia("(prefers-reduced-motion: reduce)");
    const still = () => reducedMq.matches || root.dataset.motion === "off";
    const items = Array.from(list.querySelectorAll<HTMLElement>(".xp-item"));
    let raf = 0;

    const update = () => {
      raf = 0;
      if (still()) {
        list.style.setProperty("--xp-fill", "1");
        items.forEach((el) => el.classList.add("is-lit", "is-in"));
        return;
      }
      const box = list.getBoundingClientRect();
      // The line's tip follows a point 60% down the screen.
      const tip = window.innerHeight * 0.6 - box.top;
      const fill = Math.min(1, Math.max(0, tip / box.height));
      list.style.setProperty("--xp-fill", fill.toFixed(4));
      items.forEach((el) => {
        const dot = el.offsetTop + 14; // the dot sits by the first line of text
        el.classList.toggle("is-lit", tip >= dot);
      });
    };
    const request = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    items.forEach((el) => io.observe(el));

    const mo = new MutationObserver(request);
    mo.observe(root, { attributes: true, attributeFilter: ["data-motion"] });
    reducedMq.addEventListener("change", request);
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    list.dataset.live = "";
    update();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      mo.disconnect();
      reducedMq.removeEventListener("change", request);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, []);

  return (
    <section className="xp" aria-labelledby="xp-title">
      <div className="xp-head">
        <h2 id="xp-title">
          <span className="section-label">[/experience]</span>
          where i&rsquo;ve worked
        </h2>
        <p className="xp-count" aria-hidden="true">
          <span>{String(EXPERIENCE.length).padStart(2, "0")}</span> roles
        </p>
      </div>

      <div ref={listRef} className="xp-track">
        <span className="xp-rail" aria-hidden="true">
          <span className="xp-rail-fill" />
        </span>
        <ol className="xp-list">
        {EXPERIENCE.map((x) => (
          <li key={x.company} className="xp-item">
            <div className="xp-when">
              <p className={`xp-date${x.dates ? "" : " is-pending"}`}>
                {x.dates ?? "Dates to confirm"}
              </p>
              {x.meta && <p className="xp-meta">{x.meta}</p>}
            </div>
            <span className="xp-dot" aria-hidden="true" />
            <div className="xp-body">
              <h3 className="xp-company">{x.company}</h3>
              <p className="xp-role">{x.role}</p>
              <p className="xp-summary">{x.summary}</p>
              {x.links.length > 0 && (
                <ul className="xp-links" aria-label={`${x.company} projects`}>
                  {x.links.map((l) => (
                    <li key={l.href}>
                      <a href={l.href} target="_blank" rel="noopener noreferrer">
                        {l.label}
                        <svg viewBox="0 0 12 12" aria-hidden="true">
                          <path d="M3 9 9 3M4 3h5v5" />
                        </svg>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
        </ol>
      </div>
    </section>
  );
}
