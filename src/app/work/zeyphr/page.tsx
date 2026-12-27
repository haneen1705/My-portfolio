import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { ZeyphrJourney } from "@/components/zeyphr-journey";
import { MobileMenu } from "@/components/mobile-menu";
import { ResumeLink } from "@/components/resume-link";
import { SiteFooter } from "@/components/site-footer";
import { site } from "@/data/site";

/* Zeyphr's own typefaces (SIL OFL, public/fonts). */
const urbanist = localFont({
  src: "../../../../public/fonts/Urbanist-variable.woff2",
  weight: "100 900",
  variable: "--font-urbanist",
  display: "swap",
});
const dmSerif = localFont({
  src: "../../../../public/fonts/DMSerifText-Regular.woff2",
  weight: "400",
  variable: "--font-dm-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: `Zeyphr, a case study — ${site.name}`,
  description:
    "Zeyphr is one friendly AI app for chat, voice, images and memory. Ask it how it was made.",
};

export default function ZeyphrPage() {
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
      <main id="main" className={`${urbanist.variable} ${dmSerif.variable}`}>
        <ZeyphrJourney />
      </main>
      <SiteFooter />
    </>
  );
}
