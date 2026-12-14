/* LinkedIn recommendations for the home page "words from the people"
   section, copied word for word from her LinkedIn (Received tab, Dec 2026).
   Titles are the first parts of each person's LinkedIn headline. The section
   hides itself if this list is empty. */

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
};

export const TESTIMONIALS: Testimonial[] = [
  {
    name: "Shaza Ali",
    title: "User Experience Designer · User Interface Designer · UI/UX Mentor",
    relation: "Worked with Haneen on the same team · Mar 2026",
    quote: [
      "Haneen is genuinely one of the most talented people I’ve had the chance to work with. Even though she is still a student, she is highly passionate, ambitious, and truly loves what she does.",
      "We collaborated on a project where she took on the role of team leader, and she did an excellent job organizing the project timeline and keeping everything on track. She is also incredibly supportive and never hesitates to share her knowledge or help others.",
      "It was a great experience working with her, and I highly recommend her.",
    ],
  },
  {
    name: "Eng. Mohamed Kamar",
    title: "UI/UX & Product Design Educator · Design Systems Specialist",
    relation: "Haneen’s mentor · May 2025",
    quote: [
      "I had the pleasure of mentoring Haneen during her journey in UI/UX design, and I was consistently impressed by her dedication, creativity, and eagerness to learn. Haneen demonstrated a strong understanding of design principles and showed remarkable improvement throughout the training, especially when working with tools like Figma.",
      "What stood out most was her attention to detail, openness to feedback, and the way she translated user needs into clean and effective interfaces. She’s a fast learner, a team player, and someone I believe will make a valuable contribution to any team she joins.",
      "I’m confident that Haneen will continue to grow and shine in her career, and I wholeheartedly recommend her for any opportunity in the field of design.",
    ],
  },
  {
    name: "Sara Wagdy",
    title: "Field Force Trainer · Learning & Development Specialist",
    relation: "Haneen’s mentor · Apr 2025",
    quote: [
      "I had the pleasure of mentoring Haneen during the Soft Skills track of the Digital Egypt Pioneers Initiative, and she was truly one of the standout participants in the group.",
      "Her active engagement and insightful contributions added tremendous value to our discussions, making each session more enriching for everyone involved.",
      "Given her enthusiasm, dedication, and ability to think critically, I have no doubt that she has a bright future ahead. I highly recommend her for any opportunity in the UI/UX track she will surely make a meaningful impact.",
    ],
  },
];
