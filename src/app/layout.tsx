import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { MangaTimer } from "@/components/manga-timer";
import { PawTrail } from "@/components/paw-trail";
import {
  PixelLoader,
  pixelLoaderBootScript,
} from "@/components/pixel-loader";
import "./globals.css";

const newake = localFont({
  src: "../../public/fonts/NewakeFont-Demo.otf",
  variable: "--font-display",
  display: "swap",
});
const inter = localFont({
  src: [
    { path: "../../public/fonts/Inter-300.ttf", weight: "300" },
    { path: "../../public/fonts/Inter-400.ttf", weight: "400" },
    { path: "../../public/fonts/Inter-500.ttf", weight: "500" },
    { path: "../../public/fonts/Inter-600.ttf", weight: "600" },
  ],
  variable: "--font-body",
  display: "swap",
});
export const metadata: Metadata = {
  title: "Haneen Al-Metwally — Product Designer",
  description:
    "A little chaos. A lot of intention. The creative world of product designer Haneen Al-Metwally.",
};
export const viewport: Viewport = { themeColor: "#191918" };
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${newake.variable} ${inter.variable}`}
      suppressHydrationWarning
      // The CSS smooth scroll (globals.css) otherwise animates Next's
      // scroll-to-top on page change and lands new pages at the footer.
      // This attribute tells Next to switch smooth scrolling off while it
      // changes pages; in-page links (#contact, Back to top) stay smooth.
      data-scroll-behavior="smooth"
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: pixelLoaderBootScript }} />
        <PixelLoader />
        {children}
        <PawTrail />
        <MangaTimer />
        <Analytics />
      </body>
    </html>
  );
}
