import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { DukkanJourney } from "@/components/dukkan-journey";
import { MobileMenu } from "@/components/mobile-menu";
import { ResumeLink } from "@/components/resume-link";
import { SiteFooter } from "@/components/site-footer";
import { site } from "@/data/site";

/* Dukkan's own typeface, Arabic letters only (SIL OFL, public/fonts). */
const tajawal = localFont({
  src: [
    { path: "../../../../public/fonts/Tajawal-700-arabic.woff2", weight: "700" },
    { path: "../../../../public/fonts/Tajawal-800-arabic.woff2", weight: "800" },
  ],
  variable: "--font-arabic",
  display: "swap",
});

export const metadata: Metadata = {
  title: `Dukkan, a case study — ${site.name}`,
  description:
    "Walk through Dukkan, a Saudi marketplace app designed in Arabic first, from right to left and from dawn to the closed deal.",
};

export default function DukkanPage() {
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
      <main id="main" className={tajawal.variable}>
        <DukkanJourney />
      </main>
      <SiteFooter />
    </>
  );
}
