/* Content of the Yume case study. The story is Haneen's own, told in two
   Instagram reels; prices and options come from the live shop. */
export const yarns = [
  { name: "Red", color: "#c80022" },
  { name: "Pink", color: "#ff2692" },
  { name: "Yellow", color: "#fff67f" },
] as const;

export const knots = [
  "Every piece is handmade",
  "Custom colours and sizes",
  "Easy for buyers",
  "I don’t code",
] as const;

export const palette = [
  { name: "Burgundy", color: "#470303", stitch: "#ffe8fb" },
  { name: "Blush", color: "#ffe8fb", stitch: "#470303" },
  { name: "Cream", color: "#fffbf7", stitch: "#470303" },
] as const;

export const steps = [
  {
    title: "Variables first",
    text: "Colours, type and spacing became Figma variables, to keep the design consistent.",
  },
  {
    title: "Into Codex",
    text: "I exported them as a JSON file and gave it to Codex, the tool I built with.",
  },
  {
    title: "Piece by piece",
    text: "With Figma MCP I copied each approved part and described its interactions.",
  },
  {
    title: "Tested, then live",
    text: "I tested every flow, then put the site online with Vercel.",
  },
] as const;

/** Photos on the line. Phones have room for the `phone` ones only. */
export const pieces = [
  { src: "taco", w: 760, h: 1351, alt: "Taco beach bag worn on a beach at sunset", phone: false },
  { src: "bg", w: 760, h: 1013, alt: "BG bag in chocolate brown on a cafe table", phone: true },
  { src: "check", w: 760, h: 1013, alt: "Checkered bag worn in front of the Galata Tower", phone: true },
  { src: "soiree", w: 760, h: 570, alt: "Black Soiree bag on white satin with a red rose", phone: false },
  { src: "boho", w: 760, h: 1013, alt: "Black and white boho bag hanging on a shelf", phone: true },
  { src: "spider", w: 760, h: 1013, alt: "Red Spidernet glove holding a popcorn cup", phone: false },
] as const;

export const links = {
  shop: "https://www.yume-crochetes.store",
  behance:
    "https://www.behance.net/gallery/254810287/YUME-Handmade-Crochet-E-Commerce-UI-UX-Web-design",
} as const;
