import { featuredProjects, type FeaturedProject } from "@/data/featured-projects";

/*
 * Everything on /work: the home page's featured projects plus the ones that only
 * live here. Descriptions come only from each project's own page.
 */
export const moreProjects: FeaturedProject[] = [
  {
    slug: "tadawena",
    title: "Tadawena",
    kind: "Healthcare · Website",
    tags: "HEALTHCARE · WEBSITE",
    description:
      "The website of an Egyptian food-supplement maker, presenting its Vitamin D3 range and contract manufacturing.",
    cover: "/assets/projects/tadawena-cover.webp",
    width: 1600,
    height: 1137,
    alt: "Tadawena website on a laptop, its pages flowing over a stone ledge",
    href: "https://tadawena.com",
  },
  {
    slug: "focuslens",
    title: "FocusLens",
    kind: "EdTech · Web app",
    tags: "EDTECH · WEB APP",
    description:
      "An adaptive study companion that guides students through focused sessions and shares progress summaries with parents.",
    cover: "/assets/projects/focuslens-companion.webp",
    width: 1920,
    height: 1080,
    focus: "100% 50%",
    alt: "FocusLens star mascot reading a book inside a glass bubble, beside the words Your Adaptive Study Companion",
    href: "https://focuslens-frontend.vercel.app/",
  },
  {
    slug: "ophelia",
    title: "Ophelia",
    kind: "Luxury e-commerce · Web design",
    tags: "LUXURY E-COMMERCE · WEB DESIGN",
    description: "A luxury e-commerce experience.",
    cover: "/assets/projects/ophelia-cover.webp",
    width: 1600,
    height: 1200,
    alt: "Ophelia jewellery storefront on a laptop held up on one hand",
    href: "https://www.behance.net/gallery/248183135/Ophelia-Luxury-E-Commerce-Experience",
  },
];

export const workProjects: FeaturedProject[] = [...featuredProjects, ...moreProjects];
