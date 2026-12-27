/* The hidden manga: visitors who stay a while catch Haneen arguing with their
   alter ego, the black cat. Copy, timing and layout of every page live here. */

/** Minutes of active time on the site before it shows, once per visit. */
export const MANGA_MINUTES = 3;

type Point = [number, number];
type FigureBox = { x: number; y: number; h: number; w: number };
type BubbleBox = { x: number; y: number; w: number; to: Point };

/* Positions are percentages of the page. `wide` is for landscape screens,
   `tall` for phones. Figures: x is the centre, y the gap from the bottom, h the
   height and w the widest it may get. */
export type Figure = {
  image: string;
  idle?: "breathe" | "rage";
  wide: FigureBox;
  tall: FigureBox;
};

export type Panel = {
  background: "tone" | "room" | "rays" | "floor";
  color?: string;
  /** Speed lines: their colour and the point they come from. */
  ray?: string;
  rayAt?: Point;
  /** Where the panel slides in from. */
  from: Point;
  /** Corner points. */
  wide: Point[];
  tall: Point[];
  figures?: Figure[];
  /** Draws the fight cloud. */
  brawl?: boolean;
};

/* Words between *stars* are shouted in capitals. `to` is where the tail
   points; w is the widest it may get (of 1440 on wide, % on tall). */
export type Bubble = {
  who: "Cat" | "Haneen";
  text: string;
  loud?: boolean;
  lime?: boolean;
  wide: BubbleBox;
  tall: BubbleBox;
};

export type Effect = {
  text: string;
  color: "lime" | "yellow";
  size: number;
  turn: number;
  wide: { x: number; y: number };
  tall: { x: number; y: number };
};

/** Sound effects, one file each in public/assets/manga/sound/. */
export const MANGA_EFFECTS = [
  "peek",
  "slam",
  "pop",
  "yowl1",
  "yowl2",
  "yowl3",
  "shing",
  "brawl",
  "bonk",
  "piano",
  "meow1",
  "meow2",
  "meow3",
  "purr",
  "flirty",
  "slurp",
] as const;
export type MangaEffect = (typeof MANGA_EFFECTS)[number];

/** What appears together, then how long it stays before the next beat (ms). */
export type Beat = {
  panel?: number;
  bubble?: number;
  effect?: number;
  hide?: number;
  shake?: boolean;
  sound?: MangaEffect[];
  /** Starts a part of the music, or cuts it dead. */
  music?: "sneak" | "soft" | "stop";
  hold?: number;
};

export type Scene = {
  panels: Panel[];
  bubbles?: Bubble[];
  effects?: Effect[];
  beats: Beat[];
};

const FULL: Point[] = [
  [0, 0],
  [100, 0],
  [100, 100],
  [0, 100],
];

export const mangaScenes: Scene[] = [
  {
    panels: [
      {
        background: "tone",
        color: "#ffe08a",
        from: [0, -100],
        wide: [[0, 0], [100, 0], [100, 36], [0, 47]],
        tall: [[0, 0], [100, 0], [100, 40], [0, 46]],
        figures: [
          {
            image: "c-peek",
            wide: { x: 36, y: 55.5, h: 43, w: 60 },
            tall: { x: 46, y: 55.5, h: 30, w: 76 },
          },
        ],
      },
      {
        background: "room",
        from: [0, 100],
        wide: [[0, 49], [100, 38], [100, 100], [0, 100]],
        tall: [[0, 47.4], [100, 41.4], [100, 100], [0, 100]],
        figures: [
          {
            image: "h-type",
            idle: "breathe",
            wide: { x: 62, y: -1, h: 58, w: 60 },
            tall: { x: 58, y: -0.5, h: 44, w: 92 },
          },
        ],
      },
    ],
    bubbles: [
      {
        who: "Cat",
        text: "Psst. They’re *still* here.",
        wide: { x: 66, y: 15, w: 300, to: [45, 27] },
        tall: { x: 42, y: 7.5, w: 62, to: [45, 20] },
      },
      {
        who: "Haneen",
        text: "Who is?",
        wide: { x: 36, y: 66, w: 260, to: [56, 66] },
        tall: { x: 24, y: 56, w: 44, to: [46, 68] },
      },
    ],
    beats: [
      { panel: 0, music: "sneak", sound: ["slam"] },
      { bubble: 0, sound: ["pop", "meow1"], hold: 1500 },
      { panel: 1, sound: ["slam"] },
      { bubble: 1, sound: ["pop"], hold: 1300 },
    ],
  },
  {
    panels: [
      {
        background: "tone",
        color: "#ffc6a5",
        from: [-100, 0],
        wide: [[0, 0], [51, 0], [42, 100], [0, 100]],
        tall: [[0, 0], [100, 0], [100, 46], [0, 52]],
        figures: [
          {
            image: "c-plot",
            idle: "breathe",
            wide: { x: 23, y: 3, h: 66, w: 44 },
            tall: { x: 30, y: 50.5, h: 36, w: 64 },
          },
        ],
      },
      {
        background: "tone",
        color: "#c4e6ee",
        from: [100, 0],
        wide: [[52.2, 0], [100, 0], [100, 100], [43.2, 100]],
        tall: [[0, 53.4], [100, 47.4], [100, 100], [0, 100]],
        figures: [
          {
            image: "h-hips",
            idle: "breathe",
            wide: { x: 75, y: -1, h: 68, w: 48 },
            tall: { x: 63, y: -0.5, h: 34.5, w: 84 },
          },
        ],
      },
    ],
    bubbles: [
      {
        who: "Cat",
        text: `The visitor.\n*${MANGA_MINUTES} whole minutes.*`,
        wide: { x: 20, y: 15, w: 300, to: [25, 46] },
        tall: { x: 34, y: 6.5, w: 58, to: [33, 22] },
      },
      {
        who: "Haneen",
        text: "Good. Let them look around in peace.",
        wide: { x: 70, y: 14, w: 310, to: [70, 42] },
        tall: { x: 30, y: 58.5, w: 50, to: [48, 72] },
      },
      {
        who: "Cat",
        text: "Peace? No.\nWe *pounce.*",
        wide: { x: 41, y: 46, w: 240, to: [27, 45] },
        tall: { x: 75, y: 29, w: 42, to: [42, 24] },
      },
    ],
    beats: [
      { panel: 0, sound: ["slam"] },
      { bubble: 0, sound: ["pop", "meow2"], hold: 1900 },
      { panel: 1, sound: ["slam"] },
      { bubble: 1, sound: ["pop"], hold: 1900 },
      { bubble: 2, sound: ["pop", "meow3"], hold: 1600 },
    ],
  },
  {
    panels: [
      {
        background: "rays",
        color: "#ffd23f",
        ray: "#111110",
        rayAt: [30, 52],
        from: [-100, 0],
        wide: [[0, 0], [60, 0], [38, 100], [0, 100]],
        tall: [[0, 0], [100, 0], [100, 40], [0, 58]],
        figures: [
          {
            image: "c-shout",
            idle: "rage",
            wide: { x: 24, y: 2, h: 62, w: 50 },
            tall: { x: 40, y: 53, h: 34, w: 82 },
          },
        ],
      },
      {
        background: "rays",
        color: "#0c4a55",
        ray: "#d9f3ef",
        rayAt: [72, 50],
        from: [100, 0],
        wide: [[61.4, 0], [100, 0], [100, 100], [39.4, 100]],
        tall: [[0, 59.6], [100, 41.6], [100, 100], [0, 100]],
        figures: [
          {
            image: "h-shout",
            idle: "rage",
            wide: { x: 77, y: -1, h: 70, w: 50 },
            tall: { x: 58, y: -0.5, h: 38, w: 88 },
          },
        ],
      },
    ],
    bubbles: [
      {
        who: "Cat",
        loud: true,
        text: "Tell them to hire us!!",
        wide: { x: 24, y: 17, w: 360, to: [32, 52] },
        tall: { x: 38, y: 8.5, w: 66, to: [66, 25] },
      },
      {
        who: "Haneen",
        loud: true,
        text: "We do not beg!!",
        wide: { x: 70, y: 15, w: 340, to: [67, 50] },
        tall: { x: 70, y: 52.5, w: 56, to: [46, 71] },
      },
      {
        who: "Cat",
        loud: true,
        lime: true,
        text: "A little chaos!!",
        wide: { x: 24, y: 17, w: 330, to: [32, 52] },
        tall: { x: 36, y: 8.5, w: 60, to: [66, 25] },
      },
      {
        who: "Haneen",
        loud: true,
        lime: true,
        text: "A lot of intention!!",
        wide: { x: 70, y: 15, w: 360, to: [67, 50] },
        tall: { x: 68, y: 52.5, w: 62, to: [46, 71] },
      },
    ],
    beats: [
      { panel: 0, sound: ["slam"] },
      { bubble: 0, shake: true, sound: ["yowl1"], hold: 1500 },
      { panel: 1, sound: ["slam"] },
      { bubble: 1, shake: true, sound: ["shing"], hold: 1600 },
      { hide: 0, bubble: 2, sound: ["yowl2"], hold: 900 },
      { hide: 1, bubble: 3, shake: true, sound: ["shing"], hold: 1700 },
    ],
  },
  {
    panels: [
      {
        background: "rays",
        color: "#ff8763",
        ray: "#fff3dc",
        rayAt: [50, 54],
        from: [0, 100],
        wide: FULL,
        tall: FULL,
        brawl: true,
      },
    ],
    effects: [
      {
        text: "Mrrrow!!",
        color: "lime",
        size: 4.6,
        turn: -10,
        wide: { x: 19, y: 50 },
        tall: { x: 40, y: 15 },
      },
      {
        text: "Bonk",
        color: "yellow",
        size: 4,
        turn: 9,
        wide: { x: 80, y: 49 },
        tall: { x: 25, y: 73 },
      },
      {
        text: "Ctrl + Z!!",
        color: "lime",
        size: 4.2,
        turn: -5,
        wide: { x: 68, y: 88 },
        tall: { x: 56, y: 84 },
      },
    ],
    beats: [
      {
        panel: 0,
        effect: 0,
        shake: true,
        music: "stop",
        sound: ["yowl3", "brawl"],
        hold: 800,
      },
      { effect: 1, sound: ["bonk"], hold: 750 },
      { effect: 2, shake: true, sound: ["shing"], hold: 1300 },
    ],
  },
  {
    panels: [
      {
        background: "floor",
        color: "#ffecd6",
        from: [0, -100],
        wide: FULL,
        tall: FULL,
        figures: [
          {
            image: "duo",
            idle: "breathe",
            wide: { x: 50, y: 6, h: 70, w: 80 },
            tall: { x: 50, y: 15, h: 50, w: 96 },
          },
        ],
      },
    ],
    bubbles: [
      {
        who: "Cat",
        text: "You know we’re the *same person,* right?",
        wide: { x: 25, y: 24, w: 330, to: [39, 52] },
        tall: { x: 30, y: 14, w: 42, to: [8, 60] },
      },
      {
        who: "Haneen",
        text: "Shh. They can hear us.",
        wide: { x: 77, y: 20, w: 270, to: [60, 37] },
        tall: { x: 72, y: 31, w: 56, to: [60, 45] },
      },
    ],
    beats: [
      { panel: 0, music: "soft", sound: ["purr"], hold: 1100 },
      { bubble: 0, sound: ["pop"], hold: 2100 },
      { bubble: 1, sound: ["piano"], hold: 1700 },
    ],
  },
  {
    panels: [
      {
        background: "tone",
        color: "#a9dc07",
        from: [0, 100],
        wide: FULL,
        tall: FULL,
        figures: [
          {
            image: "c-sit",
            idle: "breathe",
            wide: { x: 35, y: 11, h: 50, w: 40 },
            tall: { x: 23, y: 20.5, h: 24, w: 40 },
          },
          {
            image: "h-wave",
            idle: "breathe",
            wide: { x: 60, y: 11, h: 66, w: 50 },
            tall: { x: 66, y: 20, h: 40, w: 66 },
          },
        ],
      },
    ],
    bubbles: [
      {
        who: "Haneen",
        text: "So… hi. Want to make something together?",
        wide: { x: 75.5, y: 20, w: 300, to: [64, 40] },
        tall: { x: 34, y: 14, w: 46, to: [62, 38] },
      },
      {
        who: "Cat",
        text: "Say yes. I was promised tuna.",
        wide: { x: 17, y: 29, w: 270, to: [29, 55] },
        tall: { x: 22, y: 36, w: 38, to: [22, 56] },
      },
    ],
    beats: [
      { panel: 0, sound: ["slam", "flirty"], hold: 500 },
      { bubble: 0, sound: ["pop"], hold: 1700 },
      { bubble: 1, sound: ["pop", "slurp"], hold: 900 },
    ],
  },
];
