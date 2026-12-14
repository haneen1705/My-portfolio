/* Work experience for the /about timeline, newest first.
   `dates` is null until Haneen confirms it: the timeline then shows a
   clearly marked placeholder instead of a guessed date. */

export type ExperienceLink = { label: string; href: string };

export type Experience = {
  company: string;
  role: string;
  /** e.g. "Jan 2025 – Present"; null = not confirmed yet */
  dates: string | null;
  /** employment type and place, e.g. "Part-time · Remote" */
  meta?: string;
  summary: string;
  links: ExperienceLink[];
};

export const EXPERIENCE: Experience[] = [
  {
    company: "Orpeaks",
    role: "UI / UX Designer",
    dates: "Sep 2026 – Present",
    meta: "Part-time · Remote",
    summary:
      "Designing interfaces for Orpeaks clients, plus their social media and branding, from the first concept to what goes live.",
    links: [
      { label: "teyra.co", href: "https://teyra.co/" },
      { label: "kwn.tax", href: "https://kwn.tax/" },
      { label: "Al Khaleej Gate", href: "https://www.instagram.com/alkhaleejgate25/" },
    ],
  },
  {
    company: "Freelance",
    role: "User Experience Designer",
    dates: "Feb 2025 – Present",
    meta: "Freelance · Remote",
    summary:
      "Designing websites and online stores for my own clients, from research and UX to the shipped site.",
    links: [
      { label: "tadawena.com", href: "https://tadawena.com/" },
      { label: "yume-crochetes.store", href: "https://yume-crochetes.store/" },
      { label: "brainstory.app", href: "https://brainstory.app/" },
    ],
  },
  {
    company: "Azzrk",
    role: "User Experience Design Intern",
    dates: "Oct 2025 – Dec 2025",
    meta: "Internship · Remote",
    summary:
      "Hands-on work creating user-centred interfaces and improving the product's usability.",
    links: [],
  },
];
