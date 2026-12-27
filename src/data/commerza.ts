/* Content of the Commerza case study. Findings and orders come from Haneen's
   own boards and screens. */
export const findings = [
  { share: 58, color: "#ff4d00", text: "couldn’t tell what needed attention first" },
  { share: 41, color: "#16a34a", text: "found that editing products took more steps than it should" },
  { share: 67, color: "#2563eb", text: "struggled to spot buying patterns or loyal customers" },
] as const;

/** The first page of the Orders screen. */
export const orders = [
  { id: "ORD-8821", customer: "Sara Khalid", date: "Jun 4", total: "540 EGP", status: "Delivered" },
  { id: "ORD-8820", customer: "Mohamed Fares", date: "Jun 4", total: "220 EGP", status: "Shipped" },
  { id: "ORD-8819", customer: "Nadia Hassan", date: "Jun 3", total: "215 EGP", status: "Pending" },
  { id: "ORD-8818", customer: "Omar Tarek", date: "Jun 2", total: "75 EGP", status: "Delivered" },
  { id: "ORD-8817", customer: "Lina Adel", date: "Jun 2", total: "305 EGP", status: "Cancelled" },
  { id: "ORD-8816", customer: "Ahmed Samy", date: "Jun 1", total: "890 EGP", status: "Shipped" },
] as const;

export const statuses = ["All", "Delivered", "Shipped", "Pending", "Cancelled"] as const;

/** One chapter per part of the day. `bar` is its height in the small chart. */
export const chapters = [
  {
    id: "too-much",
    bar: 62,
    title: "Too much at once",
    text: "Store owners knew exactly what they needed to do. Finding products, tracking orders and reading sales was the hard part.",
  },
  {
    id: "good-morning",
    bar: 84,
    title: "Good morning, Yasser",
    text: "I rebuilt the first screen around what needs attention: low stock, pending orders and how sales are doing today. He sees it the moment he logs in.",
  },
  {
    id: "fix-it",
    bar: 48,
    title: "Spot it, fix it",
    text: "Editing a product, updating stock and opening a customer all took too many clicks. Now the panel opens beside the list, so he never loses his place.",
  },
  {
    id: "orders",
    bar: 100,
    title: "Nothing slips by",
    text: "Every order carries its status, from pending to delivered, so the ones that need him are easy to find.",
  },
  {
    id: "customers",
    bar: 70,
    title: "Names, not numbers",
    text: "Customer details used to be scattered across screens. One profile now shows who’s buying, who’s loyal and who needs a nudge to come back.",
  },
  {
    id: "learn-once",
    bar: 56,
    title: "Learn it once",
    text: "Every screen has the same sidebar, the same cards and the same orange for the main action. Learn one, and the next already feels familiar.",
  },
  {
    id: "outside",
    bar: 90,
    title: "Out on the street",
    text: "The brand had to be as clear as the dashboard, so it stays simple outside the screen too.",
  },
] as const;

export const commerzaBehance =
  "https://www.behance.net/gallery/250665545/Commerza-E-commerce-Dashboard-UIUX-Design";
