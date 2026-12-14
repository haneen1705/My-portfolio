import type { Metadata } from "next";
import Link from "next/link";
import { AboutScene } from "@/components/about-scene";
import { SkillStack } from "@/components/skill-stack";
import { MobileMenu } from "@/components/mobile-menu";
import { ResumeLink } from "@/components/resume-link";
import { MotionControl } from "@/components/motion-control";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: `About — ${site.name}`,
  description:
    "Product designer turning chaos to clear, thoughtful experiences. Iced coffee, curiosity, and black cat energy.",
};

export default function AboutPage() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {/* Same header as the home page. */}
      <header className="header">
        <Link className="role" href="/">
          Product Designer
        </Link>
        <Link className="logo" href="/" aria-label="Haneen home">
          <img
            src="/assets/609d0.svg"
            width="132"
            height="78"
            alt="HM, with a black cat"
          />
        </Link>
        <nav aria-label="Main navigation">
          <a href="#main" aria-current="page">
            About
          </a>
          <Link href="/work">Work</Link>
          <a href="#contact">Contact</a>
          <ResumeLink />
        </nav>
        <MobileMenu home="/" aboutHref="#main" />
      </header>
      <main id="main" className="about-page">
        <AboutScene />
        <SkillStack />
        <footer id="contact">
          <div>
            <p className="section-label">[/contact]</p>
            <h2>
              Have a project? <span>Let’s talk.</span>
            </h2>
            <a
              className="contact-link"
              href={site.email ? `mailto:${site.email}` : site.socials[1].href}
            >
              {site.email || "Connect with me on LinkedIn"}{" "}
              <span aria-hidden="true">↗</span>
            </a>
          </div>
          <MotionControl />
        </footer>
      </main>
    </>
  );
}
