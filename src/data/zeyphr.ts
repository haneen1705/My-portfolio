/* The Zeyphr case study (/work/zeyphr), told as a chat. Findings, persona,
   sprint steps and prices come from Haneen's Zeyphr boards and screens. */

export const zeyphrBehance =
  "https://www.behance.net/gallery/248932397/Zeyphr-UIUX-Personalized-AI-Assistant-Mobile-App";

export type Tone = "friendly" | "corporate";

export type Question = {
  id: string;
  ask: string;
  /** Its name in the chat list. */
  short: string;
  /** Words that lead a typed question here. */
  words: RegExp;
  answer: Record<Tone, string>;
};

export const questions: Question[] = [
  {
    id: "who",
    ask: "Who did Haneen design you for?",
    short: "Who I’m for",
    words: /\b(who (is|are|did|was)|whom|nour|users?|persona|audience|students?|target|people)\b/,
    answer: {
      friendly:
        "Meet Nour! A student in Cairo with GPT, Claude and Gemini on the same phone, all in use several times a day. The dream is one app that replaces the lot.",
      corporate:
        "The primary persona is a Gen-Z student in Cairo with a multi-tool workflow and high daily usage.",
    },
  },
  {
    id: "why",
    ask: "Why not keep my other AI apps?",
    short: "Why one app",
    words: /\b(why|apps?|chatgpt|gpt|gemini|claude|switch\w*|problem|different|better|instead|tools?|focus)\b/,
    answer: {
      friendly:
        "You could! But every jump between them breaks your focus. Scroll and watch what Haneen did about it.",
      corporate:
        "Tool fragmentation reduces task continuity. A consolidation strategy is presented below.",
    },
  },
  {
    id: "voice",
    ask: "Can I just talk to you?",
    short: "Voice",
    words: /\b(talk\w*|voice|speak\w*|say|mic|microphone|listen\w*|hear|audio)\b/,
    answer: {
      friendly:
        "Please do. I have a whole screen with nothing on it but me, listening. Press the mic to see it.",
      corporate:
        "A dedicated voice interface has been provided. Activate the microphone control to review it.",
    },
  },
  {
    id: "draw",
    ask: "Can you draw something for me?",
    short: "Pictures",
    words: /\b(draw\w*|images?|pictures?|photos?|generat\w*|art|paint|models?|create)\b/,
    answer: {
      friendly:
        "Anything you can describe. Pick the AI model you like at the top of the chat, and the picture lands right here, no other app needed.",
      corporate:
        "Image generation is supported in-thread. Multiple third-party models are available for selection.",
    },
  },
  {
    id: "remember",
    ask: "Will you remember me?",
    short: "Memory",
    words: /\b(remember\w*|memory|history|forget|save[ds]?|old chats?|lose|lost)\b/,
    answer: {
      friendly:
        "Always. Losing old chats was the biggest pain for 55% of people, so your chats, images and recordings all wait in one place.",
      corporate:
        "55% of respondents identified loss of chat history as their primary concern. Persistent storage has been implemented.",
    },
  },
  {
    id: "made",
    ask: "How were you made?",
    short: "How I was made",
    words: /\b(made|make|built?|build|process|sprint|steps?|research|test\w*|prototype|figma|design(ed)? (process|sprint)|how)\b/,
    answer: {
      friendly:
        "In a design sprint. Six steps in a loop, so what people said in the last one could change the first.",
      corporate:
        "The product was developed through an iterative six-phase design sprint methodology.",
    },
  },
  {
    id: "look",
    ask: "What do you look like in the light?",
    short: "Light and dark",
    words: /\b(light|dark|mode|look\w*|colou?rs?|fonts?|typefaces?|style|theme|screens?|ui)\b/,
    answer: {
      friendly:
        "Softer, but still me. Drag the line across the screen to turn the lights on.",
      corporate:
        "Two colour schemes are supported. Adjust the control to compare them.",
    },
  },
  {
    id: "free",
    ask: "Are you free?",
    short: "The price",
    words: /\b(free|price|pricing|cost\w*|pay|paid|plans?|pro|premium|money|subscription|much)\b/,
    answer: {
      friendly:
        "To start with, yes, with a set number of messages a day. If you want me all day long, there’s a Pro plan.",
      corporate:
        "A freemium model applies. Usage limits are removed upon conversion to the Pro tier.",
    },
  },
];

export const nour = [
  ["Age", "20"],
  ["Phone", "iPhone 14 Pro"],
  ["Uses", "GPT, Claude, Gemini"],
  ["Wants", "One app to replace them all"],
  ["Hates", "Switching, and starting over"],
];

/** The three lines of the scene where four apps become one. */
export const joining = [
  "78% of people use three or more AI apps every week.",
  "Every switch breaks their focus.",
  "So they became one.",
];

/** Said on the voice screens. */
export const spoken = [
  "I had a long day, so recommend me a good movie to watch",
  "I need to watch a movie and relax, suggest a good one",
];

export const drawn =
  "Generate a hyper-realistic image of a retro-futuristic city street at night. Lots of neon pink and purple, rainy reflections.";

export const sprint = [
  ["Understand", "Map the problem and where it hurts."],
  ["Define", "Turn the research into one clear problem."],
  ["Sketch", "Try many answers, quickly."],
  ["Decide", "Vote for the strongest one."],
  ["Prototype", "Build it, simply, in Figma."],
  ["Test", "Check it with the people it’s for."],
];

export const colours = ["#E0E3E8", "#A1AABB", "#383F4D", "#300367", "#59025D"];

/** Small talk: answered in the chat box itself. */
export const smallTalk: { words: RegExp; answer: string; link?: [label: string, href: string] }[] = [
  {
    words: /\b(real|bot|robot|human|really|true ai|fake)\b/,
    answer: "Between us, no. This chat is part of the case study, and every answer was written ahead of time.",
  },
  {
    words: /\b(haneen|designer|hire|contact|email|e-mail|whatsapp|work with|job|project)\b/,
    answer: "Haneen is the product designer who made me. You can reach them at the bottom of this page.",
    link: ["Go to contact", "#contact"],
  },
  {
    words: /\b(thanks?|thank you|bye|goodbye|cool|great|love|nice|wow)\b/,
    answer: "You’re very kind. I’ll tell Haneen.",
  },
  {
    words: /\b(hi|hey|hello|salam|good (morning|evening)|how are you)\b/,
    answer: "Hey! Ready when you are. What would you like to know?",
  },
];

export const lost = "I only know the story of how I was made. Try one of these?";

/** The best answer to something a visitor typed. */
export function findAnswer(typed: string) {
  const text = typed.toLowerCase().replace(/[’']/g, "'");
  const exact = questions.findIndex((q) => q.ask.toLowerCase().replace(/[’']/g, "'") === text);
  if (exact >= 0) return { question: exact };
  const talk = smallTalk.find((t) => t.words.test(text));
  let question = -1;
  let best = 0;
  questions.forEach((q, i) => {
    // "how", "why" and "who" alone are weak clues, so a subject word wins.
    const weak = /^(how|why|who (is|are|did|was))$/;
    const hits = text.match(new RegExp(q.words.source, "g")) ?? [];
    const score = hits.reduce((sum, w) => sum + (weak.test(w) ? 1 : 2), 0);
    if (score > best) {
      best = score;
      question = i;
    }
  });
  if (talk && best < 4) return { talk };
  return question >= 0 ? { question } : {};
}
