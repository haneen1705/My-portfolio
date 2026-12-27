import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { ZadWalk } from "@/components/zad-walk";
import { MobileMenu } from "@/components/mobile-menu";
import { ResumeLink } from "@/components/resume-link";
import { SiteFooter } from "@/components/site-footer";
import { site } from "@/data/site";

/* ZAD's own typeface, a receipt printer's, and Arabic for the tagline
   (SIL OFL, public/fonts). */
const jakarta = localFont({
  src: "../../../../public/fonts/PlusJakartaSans-variable.woff2",
  weight: "200 800",
  variable: "--font-jakarta",
  display: "swap",
});
const courier = localFont({
  src: [
    { path: "../../../../public/fonts/CourierPrime-Regular.woff2", weight: "400" },
    { path: "../../../../public/fonts/CourierPrime-Bold.woff2", weight: "700" },
  ],
  variable: "--font-courier",
  display: "swap",
});
const tajawal = localFont({
  src: "../../../../public/fonts/Tajawal-700-arabic.woff2",
  weight: "700",
  variable: "--font-tajawal",
  display: "swap",
});

export const metadata: Metadata = {
  title: `ZAD, a case study — ${site.name}`,
  description:
    "ZAD is an AI grocery app for Saudi Arabia. Walk through its case study in a hypermarket, and take what you like.",
};

export default function ZadPage() {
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
      <main id="main" className={`${jakarta.variable} ${courier.variable} ${tajawal.variable}`}>
        <ZadWalk />
      </main>
      <SiteFooter />
    </>
  );
}
