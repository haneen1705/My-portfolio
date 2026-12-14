import type { Metadata } from "next";
import Link from "next/link";
import { AboutScene } from "@/components/about-scene";
import { ExperienceTimeline } from "@/components/experience-timeline";
import { OutsideWork } from "@/components/outside-work";
import { SkillStack } from "@/components/skill-stack";
import { MobileMenu } from "@/components/mobile-menu";
import { ResumeLink } from "@/components/resume-link";
import { SiteFooter } from "@/components/site-footer";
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
        <ExperienceTimeline />
        <SkillStack />
        <OutsideWork />
        <SiteFooter />
      </main>
    </>
  );
}
