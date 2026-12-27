import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { CommerzaJourney } from "@/components/commerza-journey";
import { MobileMenu } from "@/components/mobile-menu";
import { ResumeLink } from "@/components/resume-link";
import { SiteFooter } from "@/components/site-footer";
import { site } from "@/data/site";

/* Commerza's own typeface (SIL OFL, public/fonts). */
const jakarta = localFont({
  src: "../../../../public/fonts/PlusJakartaSans-variable.woff2",
  weight: "200 800",
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: `Commerza, a case study — ${site.name}`,
  description:
    "Commerza is a sales dashboard for fashion stores. Spend a working day in it, from first login to closing time.",
};

export default function CommerzaPage() {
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
      <main id="main" className={jakarta.variable}>
        <CommerzaJourney />
      </main>
      <SiteFooter />
    </>
  );
}
