"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";
import { processSteps } from "@/data/process";
import { site } from "@/data/site";
import "./process-sheets.css";

/**
 * How a client project runs, after Services: seven full-screen folder sheets
 * that slide over each other as you scroll. Each sheet's tab stays visible, so
 * the tabs collect into one row and take you back to any step you've passed.
 */
export function ProcessSheets() {
  const stackRef = useRef<HTMLDivElement>(null);

  // The sheets fill the screen, so the fixed header fades out while one is
  // under it and comes back once the last sheet has scrolled away.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) =>
        document.body.classList.toggle("on-sheets", entry.isIntersecting),
      { rootMargin: "0px 0px -85% 0px" },
    );
    observer.observe(stackRef.current!);
    return () => {
      observer.disconnect();
      document.body.classList.remove("on-sheets");
    };
  }, []);

  function goTo(index: number) {
    const still =
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.dataset.motion === "off";
    stackRef.current
      ?.querySelectorAll(".sheet-stop")
      [index].scrollIntoView({ behavior: still ? "instant" : "smooth" });
  }

  return (
    <section className="process" id="process" aria-labelledby="process-title">
      <h2 id="process-title" className="process-head">
        <span className="section-label">[/process]</span>
        from first call to final design
      </h2>
      <div className="sheets" ref={stackRef}>
        {/* The sheets are sticky, so their own position can't be scrolled to.
            These mark where each one comes to rest. */}
        {processSteps.map((step, i) => (
          <span
            key={step.name}
            className="sheet-stop"
            aria-hidden="true"
            style={{ "--i": i } as CSSProperties}
          />
        ))}
        <ol className="sheet-list">
          {processSteps.map((step, i) => (
            <li
              key={step.name}
              className="sheet"
              style={
                {
                  "--sheet-bg": step.background,
                  "--sheet-fg": step.color,
                  "--col": i + 1,
                  "--own": `--sheet-${i + 1}`,
                  "--next": `--sheet-${i + 2}`,
                } as CSSProperties
              }
            >
              <div className="sheet-tabs">
                <button
                  type="button"
                  className="sheet-tab"
                  onClick={() => goTo(i)}
                  aria-label={`Go to step ${i + 1}, ${step.name}`}
                >
                  <span className="sheet-tab-name">{step.name}</span>
                  <span className="sheet-tab-number">{i + 1}</span>
                </button>
              </div>
              <div className="sheet-body">
                <div className="sheet-copy">
                  <div className="sheet-words">
                    <p className="sheet-name">{step.name}</p>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                    {i === processSteps.length - 1 && (
                      <a
                        className="button"
                        href={`https://wa.me/${site.whatsapp}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Start a project
                        <img
                          src="/assets/aa06c.svg"
                          width="24"
                          height="24"
                          alt=""
                        />
                      </a>
                    )}
                  </div>
                  <dl>
                    <div>
                      <dt>You bring</dt>
                      <dd>{step.bring}</dd>
                    </div>
                    <div>
                      <dt>You get</dt>
                      <dd>{step.get}</dd>
                    </div>
                  </dl>
                </div>
                <figure>
                  <Image
                    src={step.image}
                    alt={step.alt}
                    fill
                    sizes="(max-width: 800px) 100vw, 60vw"
                    style={{ objectPosition: step.focus }}
                  />
                  <figcaption>{step.project}</figcaption>
                </figure>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
