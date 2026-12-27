/* The ZAD case study: twelve groceries on the shelves of one long aisle, each
   holding a part of the story. Facts and numbers come from the ZAD boards. */

export const zadBehance =
  "https://www.behance.net/gallery/240022005/ZAD-Market-Smart-Hypermarket-for-Saudi-Market";

export type ZadItem = {
  id: string;
  title: string;
  tag: string;
  /** Drawing: `s-` has the sticker outline (shelf), `x-` is plain (cart). */
  image: string;
  /** Where it stands: which wall, shelf (0 upper, 1 lower), depth, height. */
  side: -1 | 1;
  shelf: 0 | 1;
  z: number;
  height: number;
  lead: string;
  body: string;
  /** Printed on the receipt. */
  takeaway: string;
};

export type Aisle = { title: string; z: number; items: ZadItem[] };

export const aisles: Aisle[] = [
  {
    title: "Fresh from research",
    z: -700,
    items: [
      {
        id: "problem", title: "The problem", tag: "1 problem",
        image: "chili", side: -1, shelf: 1, z: -420, height: 103,
        lead: "Grocery apps wait for you to remember everything.",
        body: "The basics run out, the order is the same as last month, and people still build it again from zero.",
        takeaway: "Grocery apps wait for people to remember everything.",
      },
      {
        id: "survey", title: "The survey", tag: "29 people",
        image: "tomato", side: 1, shelf: 0, z: -560, height: 125,
        lead: "Price first, speed second.",
        body: "We asked 29 people in different Saudi cities 20 questions. 72.4% care most about price and offers, 62.1% about fast delivery.",
        takeaway: "Price and offers matter most, for 72.4% of 29 shoppers.",
      },
      {
        id: "fatima", title: "Fatima’s list", tag: "1 shopper",
        image: "milk", side: -1, shelf: 0, z: -860, height: 148,
        lead: "Fatima, 32, designs from home in Riyadh.",
        body: "The same milk, diapers and snacks every week. She orders at night, once the kids are asleep, and still forgets something.",
        takeaway: "Fatima orders at night and still forgets things for the kids.",
      },
      {
        id: "rivals", title: "Three rivals", tag: "3 rivals",
        image: "pepper", side: 1, shelf: 1, z: -980, height: 143,
        lead: "We shopped at Noon, Nana and Panda first.",
        body: "What they had run out of became the list for our own shelf.",
        takeaway: "Nana and Panda had no personalisation or AI search.",
      },
    ],
  },
  {
    title: "For every day",
    z: -1990,
    items: [
      {
        id: "home", title: "The home screen", tag: "4 tabs",
        image: "bread", side: -1, shelf: 1, z: -1720, height: 157,
        lead: "Everything daily sits on the first screen.",
        body: "Healthier swaps, the pantry, the smart scan and notifications hang under the search bar.",
        takeaway: "Four tabs, and four shortcuts under your thumb.",
      },
      {
        id: "scan", title: "Scan a meal", tag: "1 photo",
        image: "meal", side: 1, shelf: 0, z: -1860, height: 146,
        lead: "Take a photo of a plate.",
        body: "ZAD lists what is in it, with a price beside every ingredient. It reads paper receipts too.",
        takeaway: "One photo of a meal becomes a shopping list with prices.",
      },
      {
        id: "pantry", title: "Running low", tag: "Monthly",
        image: "rice", side: -1, shelf: 0, z: -2140, height: 157,
        lead: "The rice should never run out by surprise.",
        body: "ZAD reminds you when something is running low, and can reorder the basics every month.",
        takeaway: "ZAD knows what is running low and can reorder it monthly.",
      },
      {
        id: "swaps", title: "Healthier swaps", tag: "1 swap",
        image: "lettuce", side: 1, shelf: 1, z: -2280, height: 148,
        lead: "The healthier choice, beside your usual one.",
        body: "Two products next to each other, and one tap to swap.",
        takeaway: "A healthier choice sits beside the usual one, never instead of it.",
      },
    ],
  },
  {
    title: "Near the checkout",
    z: -3290,
    items: [
      {
        id: "offers", title: "Offers that fit", tag: "30% off",
        image: "bag", side: -1, shelf: 1, z: -3020, height: 168,
        lead: "“I want offers that match what I actually buy.”",
        body: "55.2% asked for personalised offers, so ZAD builds them from the weekly shop.",
        takeaway: "55.2% asked for offers made for them.",
      },
      {
        id: "rewards", title: "Rewards", tag: "2,450 points",
        image: "juice", side: 1, shelf: 0, z: -3160, height: 141,
        lead: "Every order pours a few points in.",
        body: "Points turn into discounts or free delivery. Two of the three rivals had no loyalty programme.",
        takeaway: "Points, codes and a lucky wheel reward the weekly shop.",
      },
      {
        id: "dark", title: "Dark mode", tag: "70+ screens",
        image: "frozen", side: -1, shelf: 0, z: -3440, height: 148,
        lead: "Fatima orders at night, so ZAD has a night.",
        body: "More than 70 screens, in light and dark. Try the switch.",
        takeaway: "70+ screens, each one drawn for day and night.",
      },
      {
        id: "brand", title: "The brand", tag: "1 cart",
        image: "paper", side: 1, shelf: 1, z: -3580, height: 157,
        lead: "Look at the D. It is a shopping cart.",
        body: "English and Arabic side by side, on yellow wheels.",
        takeaway: "The D in ZAD is a shopping cart.",
      },
    ],
  },
];

export const items = aisles.flatMap((a) => a.items);

/** Printed when someone reaches the checkout with an empty cart. */
export const shortVersion = ["problem", "survey", "scan", "pantry", "dark"];

export const wanted = [
  { label: "Price and offers", value: 72.4 },
  { label: "Fast delivery", value: 62.1 },
  { label: "Quality", value: 51.7 },
  { label: "Easy to use", value: 37.9 },
];

export const rivals = [
  { name: "Noon", missing: ["Express delivery", "Loyalty"] },
  { name: "Nana", missing: ["Reviews", "Health section", "AI search"] },
  { name: "Panda", missing: ["Reviews", "Health section", "AI search"] },
];

/* The team's own schedule, from their Trello board (2025). */
export const stops = [
  { title: "Empathize", when: "29 Oct to 3 Nov", text: "Surveys, three rivals and the first style guide." },
  { title: "Define", when: "3 to 6 Nov", text: "The answers become Fatima and one clear problem." },
  { title: "Ideate", when: "6 to 10 Nov", text: "User flows and rough wireframes." },
  { title: "Prototype", when: "6 to 18 Nov", text: "All seven of us on the screens, light and dark." },
  { title: "Test", when: "19 to 25 Nov", text: "A/B tests, and the fixes that followed." },
  { title: "Present", when: "22 to 29 Nov", text: "The case study, wrapped and handed over." },
];

export const team = [
  { id: "haneen", name: "Haneen Al-Metwally", role: "Team leader" },
  { id: "shaza", name: "Shaza Ali", role: "UI/UX designer" },
  { id: "rana", name: "Rana Wael", role: "UI/UX designer" },
  { id: "mariam", name: "Mariam Soliman", role: "UI/UX designer" },
  { id: "omnia", name: "Omnia Abdoon", role: "UI/UX designer" },
  { id: "salma", name: "Salma Selim", role: "UI/UX designer" },
  { id: "ahmed", name: "Ahmed Ayman", role: "UI/UX designer" },
];
