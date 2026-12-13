import type { Metadata } from "next";
import { AboutScene } from "@/components/about-scene";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: `About — ${site.name}`,
  description:
    "Product designer turning chaos to clear, thoughtful experiences. Iced coffee, curiosity, and black cat energy.",
};

export default function AboutPage() {
  return (
    <>
      <a className="skip-link" href="#about-main">
        Skip to content
      </a>
      <main id="about-main" className="about-page">
        <AboutScene />
      </main>
    </>
  );
}
