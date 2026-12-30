/* LinkedIn recommendations for the home page "words from the people"
   section, one short paragraph from each, copied word for word from her LinkedIn
   (Received tab, Dec 2026); she asked for just a short paragraph of each.
   Hassan Magdy's text and title came from Haneen directly, in full.
   Samar Ayman's is her full text as Haneen sent it.
   Rawan Rakha's is a short part of a longer recommendation (Haneen's ask).
   Titles are the first parts of each person's LinkedIn headline. The section
   hides itself if this list is empty.
   Order: Musaab Ameen stays first (Haneen's current boss), then newest first. */

export type Testimonial = {
  name: string;
  /** their headline / job title as shown on LinkedIn */
  title: string;
  /** how they know Haneen, e.g. "Managed Haneen directly" */
  relation?: string;
  /** the recommendation, one string per paragraph, exactly as written */
  quote: string[];
  /** optional portrait in public/assets/people/ */
  photo?: string;
  /** their website or LinkedIn profile; the name on the card links to it */
  link?: string;
};

export const TESTIMONIALS: Testimonial[] = [
  {
    name: "Musaab Ameen",
    title: "Owner and CEO of ORPEAKS · Co-founder - Executive manager at Barsbay IO",
    relation: "Worked with Haneen · Dec 2026",
    link: "https://musaabgaafar.com/",
    quote: [
      "We’ve had the pleasure of working with Haneen, and we’ve been genuinely impressed by the quality of her work. As a UI/UX designer, she is highly creative and consistently delivers excellent work.",
    ],
  },
  {
    name: "Rawan Rakha",
    title: "Computer Science Student · UI/UX designer @RakTech Sports",
    relation: "Mentored by Haneen · Dec 2026",
    link: "https://www.linkedin.com/in/rawanrakha",
    quote: [
      "She was incredibly supportive and generous with her knowledge, always willing to share what she knew and guide others. What makes Haneen stand out is her distinctive way of thinking, her approach to work, and the great energy she brings to it.",
    ],
  },
  {
    name: "Samar Ayman",
    title: "UX/UI Designer · Turning ideas into intuitive digital experiences",
    relation: "Mentored by Haneen · Dec 2026",
    link: "https://www.linkedin.com/in/samar-ayman",
    quote: [
      "Haneen was one of the people who made my start in UI/UX design a lot easier. She was always supportive, helpful, and happy to share what she knows. She’s genuinely talented, creative, and such a lovely person to work with. She made a real difference in my journey, and I’ll always appreciate that.",
    ],
  },
  {
    name: "Hassan Magdy",
    title: "UX/UI Designer · 3+ years across SaaS, ERP systems, travel and tourism, real estate and e-commerce",
    relation: "Haneen’s mentor",
    link: "https://hassan-magdy-portfolio.vercel.app/",
    quote: [
      "Haneen is one of the most talented designers I know, and I’m really happy our paths crossed. I’m always learning from her, from the creativity in her ideas to the way she organizes them and brings them to life. She’s a true artist with an analytical mind. For her, design is about solving the problem first, and the screens come after. You can see how much she loves what she does in every detail of her work. I’m so proud to know someone like Haneen.",
    ],
  },
  {
    name: "Shaza Ali",
    title: "User Experience Designer · User Interface Designer · UI/UX Mentor",
    relation: "Worked with Haneen on the same team · Mar 2026",
    link: "https://shazaali.framer.website/",
    quote: [
      "Haneen is genuinely one of the most talented people I’ve had the chance to work with. Even though she is still a student, she is highly passionate, ambitious, and truly loves what she does.",
    ],
  },
  {
    name: "Eng. Mohamed Kamar",
    title: "UI/UX & Product Design Educator · Design Systems Specialist",
    relation: "Haneen’s mentor · May 2025",
    link: "https://www.linkedin.com/in/engmohamedkamar/",
    quote: [
      "What stood out most was her attention to detail, openness to feedback, and the way she translated user needs into clean and effective interfaces. She’s a fast learner, a team player, and someone I believe will make a valuable contribution to any team she joins.",
    ],
  },
  {
    name: "Sara Wagdy",
    title: "Field Force Trainer · Learning & Development Specialist",
    relation: "Haneen’s mentor · Apr 2025",
    link: "https://www.linkedin.com/in/sarawagdy/",
    quote: [
      "I had the pleasure of mentoring Haneen during the Soft Skills track of the Digital Egypt Pioneers Initiative, and she was truly one of the standout participants in the group.",
    ],
  },
];
