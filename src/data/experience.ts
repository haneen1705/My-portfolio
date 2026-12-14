/* Work experience for the /about timeline, newest first.
   `dates` is null until Haneen confirms it: the timeline then shows a
   clearly marked placeholder instead of a guessed date. */

export type ExperienceLink = { label: string; href: string };

export type Experience = {
  company: string;
  role: string;
  /** e.g. "Jan 2025 – Present"; null = not confirmed yet */
  dates: string | null;
  summary: string;
  links: ExperienceLink[];
};

export const EXPERIENCE: Experience[] = [
  {
    company: "Orpeaks",
    role: "Social Media & Brand Designer",
    dates: null,
    summary:
      "Designing social media content and brand identities for Orpeaks clients, from the first concept to the posts that go live.",
    links: [
      { label: "teyra.co", href: "https://teyra.co/" },
      { label: "kwn.tax", href: "https://kwn.tax/" },
      { label: "Al Khaleej Gate", href: "https://www.instagram.com/alkhaleejgate25/" },
    ],
  },
  {
    company: "Freelance",
    role: "Product & Web Designer",
    dates: null,
    summary:
      "Designing and building websites and online stores for my own clients, from research and UX to the shipped site.",
    links: [
      { label: "tadawena.com", href: "https://tadawena.com/" },
      { label: "yume-crochetes.store", href: "https://yume-crochetes.store/" },
    ],
  },
  {
    company: "Azzrk",
    role: "UI / UX Design Intern",
    dates: null,
    summary:
      "My internship: working with the product team on real screens, user flows and design reviews.",
    links: [],
  },
];
