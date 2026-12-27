export type ProcessStep = {
  /** Short name, shown on the sheet's folder tab. */
  name: string;
  title: string;
  text: string;
  /** What the client brings to this step, and what they leave with. */
  bring: string;
  get: string;
  project: string;
  image: string;
  alt: string;
  /** Which part of the image stays in view when it is cropped. */
  focus: string;
  /** Sheet colours, taken from the project shown on it. */
  background: string;
  color: string;
};

/** How a client project runs, in order. Shown by process-sheets.tsx. */
export const processSteps: ProcessStep[] = [
  {
    name: "Meet",
    title: "first, we talk",
    text: "You tell me what isn’t working, who your customers are and what this project should change.",
    bring: "Your goal, and any apps you like",
    get: "A clear problem we both agree on",
    project: "Tadawena",
    image: "/assets/process/tadawena.webp",
    alt: "Tadawena website on a laptop",
    focus: "52% 50%",
    background: "#b5930a",
    color: "#191300",
  },
  {
    name: "Research",
    title: "I study your market",
    text: "I look closely at your competitors, and at how your users really behave.",
    bring: "The names of your competitors",
    get: "What to learn from, and what to avoid",
    project: "Commerza",
    image: "/assets/process/commerza.webp",
    alt: "Commerza dashboard on a tablet",
    focus: "62% 0",
    background: "#ffffff",
    color: "#191918",
  },
  {
    name: "Direction",
    title: "we agree on the look",
    text: "I bring ideas in the style you like. You react, and we choose one direction before I design the screens.",
    bring: "Honest reactions",
    get: "A visual direction you’ve said yes to",
    project: "Yume",
    image: "/assets/projects/yume.webp",
    alt: "Yume logo on pink and maroon",
    focus: "42% 50%",
    background: "#311616",
    color: "#ffe3f1",
  },
  {
    name: "Screens",
    title: "I map every screen",
    text: "Working from your PRD, or from an analysis of your current app, I plan the main screens, the flow and any new features.",
    bring: "Your PRD, or access to the app",
    get: "The full structure, before any colour",
    project: "Dukkan",
    image: "/assets/process/dukkan-wireframes.webp",
    alt: "Dukkan wireframes, grey screens with no colour yet",
    focus: "50% 18%",
    background: "#e4e4e2",
    color: "#191918",
  },
  {
    name: "Drafts",
    title: "you see it take shape",
    text: "I share a draft, you tell me what you really meant, and I go again. It’s normal for the idea to get clearer once you can see it.",
    bring: "Your feedback on every draft",
    get: "A design that’s been shaped with you",
    project: "Zeyphr",
    image: "/assets/projects/zeyphr.webp",
    alt: "Zeyphr app on three phones",
    focus: "50% 40%",
    background: "#120415",
    color: "#ffffff",
  },
  {
    name: "Testing",
    title: "we test it",
    text: "Each phase gets tested, so problems show up while they’re still easy to fix.",
    bring: "Your questions and doubts",
    get: "Changes based on what testing shows",
    project: "Dukkan",
    image: "/assets/projects/dukkan.webp",
    alt: "Dukkan app on a phone held in a hand",
    focus: "50% 100%",
    background: "#ffe9d8",
    color: "#2a0f08",
  },
  {
    name: "Handoff",
    title: "your developer takes over",
    text: "I hand the final design to your developer, ready to build.",
    bring: "An introduction to your developer",
    get: "The final design, ready to build",
    project: "Ophelia",
    image: "/assets/projects/ophelia-cover.webp",
    alt: "Ophelia website on a laptop",
    focus: "50% 100%",
    background: "#fafaea",
    color: "#5a0a0a",
  },
];
