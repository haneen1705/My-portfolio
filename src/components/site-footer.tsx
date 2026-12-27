import Link from "next/link";
import { site } from "@/data/site";
import { featuredProjects, projectLink } from "@/data/featured-projects";
import { ContactSection } from "@/components/contact-section";
import { MotionControl } from "@/components/motion-control";
import { NameReel } from "@/components/name-reel";
import { RESUME_URL } from "@/components/resume-link";

/* The end of every page: the contact form section, then the footer: contact CTA, quick links, the
   "stillness in motion" tagline and the name cut out of the background film.
   `home` is where the Home link goes: "#main" on the home page, "/" elsewhere.
   Each page's <main> carries id="main" so "Back to top" works everywhere. */
export function SiteFooter({ home = "/" }: { home?: string }) {
  return (
    <>
      <ContactSection />
      <footer className="site-footer">
        <div className="footer-film-wrap" aria-hidden="true">
          <canvas className="footer-film" />
        </div>
        <div className="footer-top">
          <div className="footer-cta">
            <p className="section-label">[/contact]</p>
            <h2>
              Have a project? <span>Let’s talk.</span>
            </h2>
            <div className="footer-cta-actions">
              <a
                className="button footer-cta-button"
                href={`mailto:${site.email}`}
              >
                Work with me
                <img src="/assets/aa06c.svg" width="24" height="24" alt="" />
              </a>
              <a
                className="button button-secondary"
                href={`https://wa.me/${site.whatsapp}`}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 11.6a8 8 0 0 1-11.8 7L4 20l1.4-4.1A8 8 0 1 1 20 11.6Z" />
                  <path d="M9 8.8c0 3.3 2.9 6.2 6.2 6.2l1.1-1.4-1.9-1-.9.8a4.6 4.6 0 0 1-2.9-2.9l.8-.9-1-1.9Z" />
                </svg>
              </a>
              <a
                className="button button-secondary"
                href={RESUME_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                View resume
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 12 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M1.5 10.5 10.5 1.5M4 1.5h6.5V8" />
                </svg>
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            </div>
            <a className="footer-email" href={`mailto:${site.email}`}>
              {site.email}
            </a>
          </div>
          <nav className="footer-links" aria-label="Footer">
            <div>
              <p className="footer-heading">[/explore]</p>
              <ul>
                <li>
                  {home.startsWith("#") ? (
                    <a href={home}>Home</a>
                  ) : (
                    <Link href={home}>Home</Link>
                  )}
                </li>
                <li>
                  <Link href="/about">About</Link>
                </li>
                <li>
                  <Link href="/work">Work</Link>
                </li>
                <li>
                  <a href={home.startsWith("#") ? "#services" : "/#services"}>
                    Services
                  </a>
                </li>
                <li>
                  <a href="#contact">Contact</a>
                </li>
              </ul>
            </div>
            <div>
              <p className="footer-heading">[/projects]</p>
              <ul>
                {featuredProjects.map((p) => (
                  <li key={p.slug}>
                    <Link {...projectLink(p)}>
                      {p.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="footer-heading">[/follow]</p>
              <ul>
                {site.socials.map((s) => (
                  <li key={s.name}>
                    <a href={s.href} target="_blank" rel="noreferrer">
                      {s.name} <span aria-hidden="true">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>
        <p className="footer-tagline">stillness in motion</p>
        <NameReel />
        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} {site.name}
          </p>
          <MotionControl />
          <a className="back-to-top" href="#main">
            Back to top <span aria-hidden="true">↑</span>
          </a>
        </div>
      </footer>
    </>
  );
}
