export type Service = {
  title: string;
  /** Short extra line shown above the description, optional. */
  kicker?: string;
  description: string;
  /** 9×9 dot icon, "#" = lit dot. */
  icon: string[];
};

export const services: Service[] = [
  {
    title: "Web Design",
    kicker: "E-commerce · Dashboards",
    description:
      "Websites, online stores and dashboards that are clear to use and easy to love.",
    icon: [
      ".........",
      "#########",
      "#.......#",
      "#.##.##.#",
      "#.......#",
      "#########",
      "....#....",
      "..#####..",
      ".........",
    ],
  },
  {
    title: "Mobile App Design",
    description:
      "iOS and Android flows, from the first sketch to a polished, ready-to-build UI.",
    icon: [
      "..#####..",
      "..#...#..",
      "..#.#.#..",
      "..#...#..",
      "..#.#.#..",
      "..#...#..",
      "..#...#..",
      "..##.##..",
      "..#####..",
    ],
  },
  {
    title: "UX Research",
    description:
      "Interviews, usability tests and insights that show what your users really need.",
    icon: [
      ".####....",
      "#....#...",
      "#.#..#...",
      "#....#...",
      ".####....",
      ".....#...",
      "......#..",
      ".......#.",
      "........#",
    ],
  },
  {
    title: "UX Redesign & Audits",
    description:
      "A fresh look at an existing product: what's broken, what to keep and what to fix first.",
    icon: [
      ".........",
      "#..######",
      ".#.......",
      "#..######",
      ".#.......",
      "#..######",
      ".#.......",
      "#..######",
      ".........",
    ],
  },
  {
    title: "Branding",
    description:
      "Logos and visual identities with a personality people remember.",
    icon: [
      "....#....",
      "...###...",
      "..##.##..",
      ".##...##.",
      "##..#..##",
      ".##...##.",
      "..##.##..",
      "...###...",
      "....#....",
    ],
  },
  {
    title: "Social Media Graphic Design",
    description:
      "Scroll-stopping posts, stories and templates that speak in your brand's voice.",
    icon: [
      ".........",
      ".##...##.",
      "####.####",
      "#########",
      "#########",
      ".#######.",
      "..#####..",
      "...###...",
      "....#....",
    ],
  },
  {
    title: "Company Profile Design",
    description:
      "Company profiles and decks that tell your story clearly, with intention.",
    icon: [
      ".#####...",
      ".#...##..",
      ".#....##.",
      ".#.###.#.",
      ".#.....#.",
      ".#.###.#.",
      ".#.....#.",
      ".#.##..#.",
      ".#######.",
    ],
  },
  {
    title: "Vibe Coding",
    description:
      "Turning designs into real, working websites with AI-assisted code.",
    icon: [
      ".........",
      "..#...#..",
      ".#.....#.",
      "#...#...#",
      ".#.....#.",
      "..#...#..",
      ".........",
      "...###...",
      ".........",
    ],
  },
];
