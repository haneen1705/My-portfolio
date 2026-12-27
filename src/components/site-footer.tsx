import Link from "next/link";
import { site } from "@/data/site";
import { featuredProjects, projectLink } from "@/data/featured-projects";
import { ContactSection } from "@/components/contact-section";
import { MotionControl } from "@/components/motion-control";
import { NameReel } from "@/components/name-reel";

/* The end of every page: the contact section, then the footer with quick links, the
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
