import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { YumeJourney } from "@/components/yume-journey";
import { MobileMenu } from "@/components/mobile-menu";
import { ResumeLink } from "@/components/resume-link";
import { SiteFooter } from "@/components/site-footer";
import { site } from "@/data/site";

/* Yume's own typefaces (SIL OFL, public/fonts). */
const bentham = localFont({
  src: "../../../../public/fonts/Bentham-400.woff2",
  weight: "400",
  variable: "--font-bentham",
  display: "swap",
});
const manrope = localFont({
  src: "../../../../public/fonts/Manrope-variable.woff2",
  weight: "200 800",
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: `Yume, a case study — ${site.name}`,
  description:
    "My sister makes the bags. I made her the shop. How a designer who doesn’t code built Yume, a handmade crochet store, told along one thread.",
};

export default function YumePage() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {/* Same header as the other pages, set in a slim solid bar (header-bar). */}
      <header className="header header-bar">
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
          <Link href="/about">About</Link>
          <Link href="/work">Work</Link>
          <a href="#contact">Contact</a>
          <ResumeLink />
        </nav>
        <MobileMenu home="/" />
      </header>
      <main id="main" className={`${bentham.variable} ${manrope.variable}`}>
        <YumeJourney />
      </main>
      <SiteFooter />
    </>
  );
}
