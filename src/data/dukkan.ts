/* Content of the Dukkan case study. The numbers and the comparison come from
   Haneen's own research boards. */
export const facts = [
  ["What", "UI/UX case study"],
  ["Platform", "Mobile app, Arabic first"],
  ["Research", "20 survey answers, 5+ interviews"],
  ["Year", "2026"],
] as const;

export const survey = [
  { id: "a", value: 85, text: "trust ratings before anything else" },
  { id: "b", value: 70, text: "sell on Instagram and Facebook instead" },
  { id: "c", value: 65, text: "struggle most with slow replies" },
] as const;

export const shops = ["Dukkan", "Dubizzle", "OpenSooq"] as const;
export const comparison: { feature: string; has: [boolean, boolean, boolean] }[] = [
  { feature: "Search with AI", has: [true, false, false] },
  { feature: "AI help to post an ad", has: [true, false, false] },
  { feature: "Saved favourites", has: [true, false, false] },
  { feature: "Fake ad detection", has: [true, false, false] },
  { feature: "Alerts you can tune", has: [true, false, false] },
  { feature: "Verified sellers", has: [true, true, false] },
];

export const categories = [
  { icon: "pets", ar: "حيوانات أليفة", en: "Pets", w: 460, h: 498 },
  { icon: "villa", ar: "عقارات", en: "Property", w: 460, h: 342 },
  { icon: "car", ar: "مركبات", en: "Vehicles", w: 460, h: 329 },
  { icon: "laptop", ar: "إلكترونيات", en: "Electronics", w: 460, h: 433 },
  { icon: "books", ar: "كتب و مجلات", en: "Books", w: 460, h: 463 },
  { icon: "clothes", ar: "أزياء", en: "Fashion", w: 460, h: 463 },
  { icon: "bag", ar: "مواد غذائية", en: "Groceries", w: 460, h: 520 },
  { icon: "chair", ar: "مفروشات", en: "Furniture", w: 460, h: 429 },
] as const;
