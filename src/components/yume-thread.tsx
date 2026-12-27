"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";

/*
 * The strand of yarn that runs through the Yume page. It starts at the loose
 * end of the ball in the logo and is pulled out by scrolling, with a ball
 * rolling at its tip that gets smaller as it unwinds.
 *
 * The route is a list of points tied to elements marked with data-a, so it
 * follows the real layout at any size. "back" stretches pass behind the
 * photos and text (z-index 2), "front" ones pass over them.
 */

const PHONE = "(max-width: 900px)";
/** Design sizes: a 1440 stage on wide screens, a 390 one on phones. */
const STAGE_MAX = 1728;
/** Most curves in one piece of thread. */
const PIECE = 4;

type Point = [x: number, y: number];
type Stretch = { front?: boolean; points: Point[] };
type Piece = {
  front: boolean;
  d: string;
  box: { x: number; y: number; w: number; h: number };
  length: number;
  /** Length of thread before this piece. */
  from: number;
  /** Points along the piece: x, y, distance from its start. */
  samples: [number, number, number][];
};
type Thread = {
  width: number;
  height: number;
  stroke: number;
  ball: number;
  length: number;
  pieces: Piece[];
  /** Lowest point reached, and how much thread it takes to get there. */
  reach: [y: number, length: number][];
};

/* ---------- Shapes ---------- */

/** A row of loops from one point to another. */
function loops(a: Point, b: Point, count: number, r: number, side = 1): Point[] {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / length;
  const uy = (b[1] - a[1]) / length;
  const points: Point[] = [];
  /* Starts and ends half a loop in, where the yarn is heading forwards. */
  for (let i = 5; i <= count * 10 - 5; i++) {
    const angle = (i / 10) * 2 * Math.PI;
    const along = (i / (count * 10)) * length - r * Math.sin(angle) * 1.25;
    const out = side * r * (1 - Math.cos(angle));
    points.push([a[0] + ux * along - uy * out, a[1] + uy * along + ux * out]);
  }
  return points;
}

function tangle([cx, cy]: Point, r: number): Point[] {
  return Array.from({ length: 151 }, (_, i) => {
    const t = (i / 150) * 2 * Math.PI;
    return [
      cx + r * (0.72 * Math.sin(5 * t + 0.3) + 0.28 * Math.sin(8 * t + 1.1)),
      cy + r * 0.86 * (0.7 * Math.sin(4 * t + 1.2) + 0.3 * Math.cos(9 * t)),
    ];
  });
}

/** One small loop standing on a horizontal line. */
function knot([x, y]: Point, r: number): Point[] {
  const ring = Array.from({ length: 9 }, (_, i): Point => {
    const t = (i * Math.PI) / 4;
    return [x + r * Math.sin(t) + (i - 4) * r * 0.12, y - r + r * Math.cos(t)];
  });
  return [[x - 3 * r, y], ...ring, [x + 3 * r, y]];
}

/* ---------- Route ---------- */

function route(root: HTMLElement, phone: boolean) {
  const base = root.getBoundingClientRect();
  const width = base.width;
  const u = phone ? 1 : Math.min(width, STAGE_MAX) / 1440;
  const boxes = new Map<string, DOMRect>();
  const box = (name: string) => {
    let found = boxes.get(name);
    if (!found) {
      const el = root.querySelector(`[data-a="${name}"]`);
      if (!el) throw new Error(`Yume thread: no element marked "${name}"`);
      found = el.getBoundingClientRect();
      boxes.set(name, found);
    }
    return found;
  };
  const column = phone ? box("logo") : null;
  /** Design x to page x. On phones 20–370 is the text column. */
  const across = (x: number) => {
    if (!column) return width / 2 + (x - 720) * u;
    const left = column.left - base.left;
    if (x < 20) return left + x - 20;
    if (x > 370) return left + column.width + x - 370;
    return left + ((x - 20) / 350) * column.width;
  };
  /** Page y: a share of the way down an element, plus design pixels. */
  const down = (name: string, share: number, extra = 0) =>
    box(name).top - base.top + share * box(name).height + extra * u;
  const at = (x: number, name: string, share: number, extra = 0): Point => [
    across(x),
    down(name, share, extra),
  ];
  const left = (name: string) => box(name).left - base.left;

  const logo = box("logo");
  const tail: Point = [
    left("logo") + logo.width * 0.4557,
    down("logo", 0.94),
  ];
  /* The washing line crosses the whole window and sags in the middle, by the
     same curve that places the photos in the CSS. */
  const sag = phone ? 24 : 78 * u;
  const half = phone ? width / 2 : 720 * u;
  const washing = Array.from({ length: 13 }, (_, i): Point => {
    const x = (width * i) / 12;
    return [x, down("line", 0) + sag * (1 - ((x - width / 2) / half) ** 2)];
  });
  /** For stretches along the window's edges: x is already a page x. */
  const edge = (x: number, name: string, share: number, extra = 0): Point => [
    x,
    down(name, share, extra),
  ];

  const stretches: Stretch[] = phone
    ? [
        {
          front: true,
          points: [
            tail,
            at(230, "logo", 1, 8),
            at(320, "logo", 1, 24),
            at(368, "title", 0, 30),
            at(377, "title", 1, 10),
            at(376, "intro", 1, -20),
            at(374, "picker", 0.5),
            at(377, "hero", 1, -60),
            at(330, "hero", 1, 14),
            at(262, "maker", 0, 8),
          ],
        },
        {
          points: [
            at(200, "maker", 0.3),
            at(200, "maker", 0.8),
            at(340, "maker", 1, 20),
            at(378, "maker", 1, 90),
            at(378, "first", 1, -30),
            at(376, "knots", 0, 110),
            at(377, "knots-text", 1, -10),
            at(300, "tangle", 0, 6),
            at(215, "tangle", 0, 90),
          ],
        },
        { points: tangle([across(195), down("tangle", 0, 205)], 108) },
        {
          points: [
            at(290, "tangle", 0, 310),
            at(377, "tangle", 1, -10),
            at(379, "choose", 0, 70),
            at(376, "mood", 0, -40),
            at(380, "mood", 1),
            at(378, "palette", 0),
            at(379, "palette", 1, -20),
            at(368, "loops", 0, 6),
          ],
        },
        {
          points: loops(
            at(350, "loops", 0.5),
            at(40, "loops", 0.5),
            Math.round(box("logo").width / 42),
            17,
          ),
        },
        {
          points: [
            at(10, "loops", 1, 26),
            at(9, "draft", 0, 90),
            at(8, "draft-text", 1),
            at(9, "make", 0.4),
            at(7, "make", 1, 6),
            [left("phone") - 34, down("phone", 0, 26)],
          ],
        },
        {
          front: true,
          points: loops(
            [left("phone") - 2, down("phone", 0, 34)],
            [left("phone") - 2, down("phone", 1, -60)],
            10,
            11,
          ),
        },
        {
          points: [
            at(90, "phone", 1, 0),
            at(200, "phone", 1, 40),
            at(330, "phone", 1, 38),
            at(379, "size", 0, 70),
            at(377, "size-text", 1, -70),
            at(340, "size-text", 1, 6),
            at(180, "size-text", 1, 16),
            at(40, "size-text", 1, 26),
            /* Beside the cut-out: its background would hide the thread. */
            at(9, "figure", 0, 40),
            at(8, "figure", 0.4),
            at(10, "figure", 0.75),
            at(9, "figure", 1, 20),
            at(8, "built-title", 1),
            at(9, "lap", 0.6),
            ...[0, 1, 2, 3].flatMap((i) => [
              at(32, `step-${i}`, 0, 8),
              at(10, `step-${i}`, 0, 60),
            ]),
            at(12, "built", 1, 10),
            at(8, "check-text", 0.8),
            edge(12, "checkout", 0, 10),
          ],
        },
        {
          front: true,
          points: [
            edge(13, "checkout", 0, 80),
            edge(16, "checkout", 0.6),
            edge(9, "touch", 0, 40),
            edge(8, "touch-text", 1),
            edge(-14, "line", 0, -46),
            edge(-20, "line", 0),
            ...washing,
            edge(width + 30, "line", 0, 20),
            edge(width + 36, "line", 1, -40),
            at(376, "end", 0, 16),
            at(312, "end", 0, 26),
            at(290, "selfie", 0, 10),
          ],
        },
      ]
    : [
        {
          front: true,
          points: [
            tail,
            at(700, "logo", 1, -5),
            at(775, "logo", 1, 22),
            at(830, "title", 0, 30),
            at(826, "title", 0.6),
            at(800, "hero", 1, -110),
            at(740, "hero", 1, -10),
            at(610, "maker", 0, -40),
            at(500, "maker", 0, -8),
          ],
        },
        {
          points: [
            at(340, "maker", 0, 110),
            at(260, "maker", 0.5),
            at(300, "maker", 1, -80),
            at(440, "maker", 1, 32),
            at(680, "maker", 1, 36),
            at(900, "maker", 1, 10),
            at(1050, "first", 1, -20),
            at(1090, "tangle", 0, -10),
            at(1010, "tangle", 0, 60),
          ],
        },
        { points: tangle([across(1010), down("tangle", 0, 240)], 205 * u) },
        {
          points: [
            at(1080, "tangle", 0, 470),
            at(1040, "knots", 1, -110),
            at(900, "knots", 1, -40),
            at(700, "knots", 1, 10),
            at(590, "mood", 0, -10),
            at(615, "mood", 0.45),
            at(760, "mood", 0.9),
            at(920, "pair", 1, 20),
            at(1100, "pair", 1, 32),
            at(1280, "pair", 1, 22),
            at(1390, "palette", 0, -56),
            at(1408, "palette", 0, 60),
            at(1390, "palette", 1, -20),
            at(1370, "loops", 0.3),
          ],
        },
        { points: loops(at(1340, "loops", 0.3), at(140, "loops", 0.3), 17, 26 * u) },
        {
          points: [
            at(70, "loops", 1, 0),
            at(42, "draft", 0, 60),
            at(44, "draft-text", 1),
            at(80, "make", 0, -40),
            at(230, "make", 0.35),
            at(400, "make", 0.75),
            at(420, "make", 1, 40),
            at(410, "make", 1, 140),
            at(470, "home", 1, 50),
            at(580, "home", 1, 70),
            at(680, "home", 1, 50),
          ],
        },
        {
          front: true,
          points: loops(at(730, "home", 1, 26), at(1320, "home", 1, 26), 10, 14 * u, -1),
        },
        {
          points: [
            at(1385, "home", 1, 10),
            at(1396, "home", 1, 130),
            at(1300, "draft", 1, -50),
            at(1050, "draft", 1),
            at(760, "size", 0, 40),
            at(590, "size-text", 0, -30),
            at(540, "size-text", 0, 40),
            at(540, "size-text", 1, -60),
            at(600, "product", 0, -38),
            at(850, "product", 0, -30),
            at(1200, "product", 0, -44),
            at(1378, "product", 0, -30),
            at(1404, "product", 0, 80),
            at(1400, "product", 0.6),
            at(1400, "size", 1),
            at(1330, "lap", 0, -10),
            at(1150, "lap", 0.4),
            at(960, "lap", 1, -5),
            at(780, "lap", 1, 45),
            at(450, "lap", 1, 30),
            at(120, "lap", 1, 36),
            at(56, "steps", 0, -70),
            at(56, "steps", 0, -20),
            ...[0, 1, 2, 3].flatMap((i) => knot(at(116 + i * 320, "steps", 0), 15 * u)),
            at(1240, "steps", 0),
            at(1370, "steps", 0, 10),
            at(1408, "steps", 0, 100),
            at(1404, "check", 0, 20),
            at(1340, "checkout", 0, -100),
            at(1060, "checkout", 0, -26),
            at(700, "checkout", 0, -40),
            at(300, "checkout", 0, -28),
            edge(70 * u, "checkout", 0, 40),
          ],
        },
        {
          front: true,
          points: [
            edge(38 * u, "checkout", 0.27),
            edge(50 * u, "checkout", 0.6),
            edge(34 * u, "checkout", 0.85),
            edge(44 * u, "touch", 0, 40),
            edge(60 * u, "touch", 0, 200),
            edge(50 * u, "touch", 0, 360),
            edge(-20, "line", 0, -110),
            edge(-60, "line", 0, -30),
            ...washing,
            edge(width + 60, "line", 0, 30),
            edge(width + 60, "line", 1, -120),
            at(1380, "end", 0, -40),
            at(1080, "end", 0, 50),
            at(800, "end", 0, 90),
            at(690, "end", 0, 150),
            at(660, "selfie", 0, 10),
          ],
        },
        {
          points: [
            at(680, "selfie", 0.4),
            at(760, "selfie", 0.62),
            at(815, "tag", 0, 250),
            at(826, "tag", 0, 269),
          ],
        },
      ];

  return {
    width,
    height: base.height,
    stroke: phone ? 6 : 9 * u,
    ball: phone ? 46 : 104 * u,
    stretches,
  };
}

/* ---------- Drawing ---------- */

/** Smooth curve through every stretch, with no corner where two meet. */
function spin({ stretches, ...page }: ReturnType<typeof route>): Thread {
  const points: Point[] = [];
  /* Short pieces, because only the one being pulled out is redrawn. */
  const cuts: { front: boolean; start: number; end: number }[] = [];
  for (const s of stretches) {
    let start = Math.max(0, points.length - 1);
    points.push(...s.points);
    while (start < points.length - 1) {
      const end = Math.min(points.length - 1, start + PIECE);
      cuts.push({ front: !!s.front, start, end });
      start = end;
    }
  }
  const last = points.length - 1;
  const tangents = points.map((_, i): Point => {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(last, i + 1)];
    return [b[0] - a[0], b[1] - a[1]];
  });
  const handle = (i: number, sign: number, gap: number): Point => {
    const [tx, ty] = tangents[i];
    const size = Math.hypot(tx, ty) || 1;
    const k = (sign * Math.min(gap / 3, size / 6)) / size;
    return [points[i][0] + tx * k, points[i][1] + ty * k];
  };
  const n = (v: number) => v.toFixed(1);

  let from = 0;
  let lowest = 0;
  const reach: Thread["reach"] = [];
  const pieces = cuts.map(({ front, start, end }): Piece => {
    /* Starts a hair early, so no gap shows between two pieces. */
    const [tx, ty] = tangents[start];
    const early = (start ? 0.7 : 0) / (Math.hypot(tx, ty) || 1);
    const [sx, sy] = points[start];
    let d = `M${n(sx - tx * early)} ${n(sy - ty * early)}L${n(sx)} ${n(sy)}`;
    let length = 0;
    const samples: Piece["samples"] = [[...points[start], 0]];
    for (let i = start; i < end; i++) {
      const p = points[i];
      const q = points[i + 1];
      const gap = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const a = handle(i, 1, gap);
      const b = handle(i + 1, -1, gap);
      d += `C${[...a, ...b, ...q].map(n).join(" ")}`;
      const cuts = Math.min(24, Math.max(3, Math.ceil(gap / 12)));
      for (let c = 1; c <= cuts; c++) {
        const t = c / cuts;
        const s = 1 - t;
        const curve = (k: 0 | 1) =>
          s ** 3 * p[k] + 3 * s * s * t * a[k] + 3 * s * t * t * b[k] + t ** 3 * q[k];
        const [x0, y0] = samples[samples.length - 1];
        const x = curve(0);
        const y = curve(1);
        length += Math.hypot(x - x0, y - y0);
        samples.push([x, y, length]);
        lowest = Math.max(lowest, y);
        reach.push([lowest, from + length]);
      }
    }
    const xs = samples.map((s) => s[0]);
    const ys = samples.map((s) => s[1]);
    const x = Math.min(...xs) - 20;
    const y = Math.min(...ys) - 20;
    const piece = {
      front,
      d,
      length,
      from,
      samples,
      box: { x, y, w: Math.max(...xs) + 20 - x, h: Math.max(...ys) + 20 - y },
    };
    from += length;
    return piece;
  });
  return { ...page, pieces, length: from, reach };
}

/** First index whose value (read by `get`) is at least `v`. */
function search<T>(list: T[], v: number, get: (item: T) => number) {
  let lo = 0;
  let hi = list.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (get(list[mid]) < v) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** How much of the thread to show for a page depth. */
function threadAt(reach: Thread["reach"], y: number) {
  const i = search(reach, y, (r) => r[0]);
  const b = reach[i];
  const a = reach[i - 1] ?? [0, 0];
  const t = b[0] > a[0] ? Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0]))) : 1;
  return a[1] + (b[1] - a[1]) * t;
}

function Strand({ piece, w }: { piece: Piece; w: number }) {
  const { d, from } = piece;
  return (
    <>
      <path d={d} stroke="#2b1113" strokeOpacity=".28" strokeWidth={w + 2.5} />
      <path d={d} className="ym-yarn" strokeWidth={w} />
      <path
        d={d}
        stroke="#fff"
        strokeOpacity=".34"
        strokeWidth={w * 0.62}
        strokeDasharray={`${w * 0.42} ${w * 0.85}`}
        strokeDashoffset={from}
      />
      <path
        d={d}
        stroke="#2b1113"
        strokeOpacity=".26"
        strokeWidth={w * 0.8}
        strokeDasharray={`${w * 0.2} ${w * 1.07}`}
        strokeDashoffset={from + w * 0.5}
      />
    </>
  );
}

function Ball() {
  const wraps = (turn: number, first: number, gap: number, bend: number) => (
    <g transform={`rotate(${turn} 50 50)`}>
      {Array.from({ length: 13 }, (_, i) => first + i * gap)
        .filter((x) => x <= 104)
        .map((x) => (
          <path key={x} d={`M${x} -5Q${x + bend} 50 ${x} 105`} />
        ))}
    </g>
  );
  return (
    <svg viewBox="0 0 100 100" fill="none">
      <defs>
        <clipPath id="ym-round">
          <circle cx="50" cy="50" r="46" />
        </clipPath>
        <clipPath id="ym-wrap-a">
          <path d="M-5 62Q40 30 62 -5L-5 -5Z" />
        </clipPath>
        <clipPath id="ym-wrap-b">
          <path d="M105 70Q70 66 48 105L105 105Z" />
        </clipPath>
      </defs>
      <circle className="ym-dye" cx="50" cy="50" r="47" stroke="#2b1113" strokeOpacity=".4" strokeWidth="3" />
      <g clipPath="url(#ym-round)" stroke="#2b1113" strokeOpacity=".42" strokeWidth="2.6">
        {wraps(35, 6, 9, 16)}
        <path className="ym-dye" stroke="none" d="M-5 62Q40 30 62 -5L-5 -5Z" />
        <g clipPath="url(#ym-wrap-a)">{wraps(-48, 2, 9, -12)}</g>
        <path className="ym-dye" stroke="none" d="M105 70Q70 66 48 105L105 105Z" />
        <g clipPath="url(#ym-wrap-b)">{wraps(80, 0, 8, 10)}</g>
      </g>
    </svg>
  );
}

export function YumeThread({ page }: { page: RefObject<HTMLDivElement | null> }) {
  const [thread, setThread] = useState<Thread | null>(null);
  const strands = useRef<(SVGGElement | null)[]>([]);
  const masks = useRef<(SVGPathElement | null)[]>([]);
  const ballRef = useRef<HTMLDivElement>(null);
  /** Share of the thread already out, kept when the layout changes. */
  const shown = useRef(0);

  /* Lay the route again whenever the page changes size. */
  useEffect(() => {
    const root = page.current;
    if (!root) return;
    const phone = matchMedia(PHONE);
    let frame = 0;
    const lay = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setThread(spin(route(root, phone.matches))));
    };
    const resize = new ResizeObserver(lay);
    resize.observe(root);
    document.fonts.ready.then(lay);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
    };
  }, [page]);

  useLayoutEffect(() => {
    const root = page.current;
    const ball = ballRef.current;
    if (!thread || !root || !ball) return;
    const { pieces, length, reach } = thread;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const isStill = () =>
      calm.matches || document.documentElement.dataset.motion === "off";
    let now = shown.current * length;
    let frame = 0;
    /** What each piece shows now, to touch only the ones that change. */
    const drawn: number[] = [];

    const target = () => {
      if (isStill()) return length;
      const box = root.getBoundingClientRect();
      if (box.bottom <= innerHeight + 6) return length;
      return threadAt(reach, innerHeight * 0.68 - box.top);
    };

    const draw = () => {
      shown.current = now / length;
      let tip: Piece | null = null;
      pieces.forEach((piece, i) => {
        const strand = strands.current[i];
        const mask = masks.current[i];
        if (!strand || !mask) return;
        const out = Math.min(piece.length, Math.max(0, now - piece.from));
        if (out > 0) tip = piece;
        if (drawn[i] === out) return;
        drawn[i] = out;
        strand.style.display = out > 0 ? "" : "none";
        /* Only the piece being pulled out needs its mask. */
        strand.style.mask = out >= piece.length ? "none" : "";
        mask.style.strokeDashoffset = String(piece.length - out);
      });
      const at = tip as Piece | null;
      if (!at || now >= length - 2) {
        ball.style.display = "none";
        return;
      }
      const out = now - at.from;
      const i = Math.max(1, search(at.samples, out, (s) => s[2]));
      const a = at.samples[i - 1];
      const b = at.samples[i];
      const t = (out - a[2]) / (b[2] - a[2] || 1);
      const size = 0.22 + 0.78 * (1 - now / length);
      const half = thread.ball / 2;
      ball.style.display = "block";
      ball.style.zIndex = at.front ? "4" : "1";
      ball.style.transform =
        `translate(${a[0] + (b[0] - a[0]) * t - half}px,${a[1] + (b[1] - a[1]) * t - half}px)` +
        ` rotate(${now / (half * size)}rad) scale(${size})`;
    };

    const tick = () => {
      const to = target();
      const gap = to - now;
      now = isStill() || Math.abs(gap) < 1 ? to : now + gap * 0.16;
      draw();
      frame = now === to ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    draw();
    wake();
    const motion = new MutationObserver(wake);
    motion.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-motion"],
    });
    calm.addEventListener("change", wake);
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(frame);
      motion.disconnect();
      calm.removeEventListener("change", wake);
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
    };
  }, [thread, page]);

  const layer = (front: boolean) =>
    thread && (
      <svg
        className={`ym-thread${front ? " is-front" : ""}`}
        aria-hidden="true"
        width={thread.width}
        height={thread.height}
        viewBox={`0 0 ${thread.width} ${thread.height}`}
        fill="none"
        /* Inline, so the thread can never stretch the page it measures. */
        style={{ position: "absolute" }}
      >
        {thread.pieces.map((piece, i) =>
          piece.front !== front ? null : (
            <g
              key={i}
              mask={`url(#ym-mask-${i})`}
              ref={(el) => {
                strands.current[i] = el;
              }}
            >
              <mask
                id={`ym-mask-${i}`}
                maskUnits="userSpaceOnUse"
                x={piece.box.x}
                y={piece.box.y}
                width={piece.box.w}
                height={piece.box.h}
              >
                <path
                  d={piece.d}
                  pathLength={piece.length}
                  stroke="#fff"
                  strokeWidth={thread.stroke + 6}
                  strokeDasharray={`${piece.length} ${piece.length + 20}`}
                  ref={(el) => {
                    masks.current[i] = el;
                  }}
                />
              </mask>
              <Strand piece={piece} w={thread.stroke} />
            </g>
          ),
        )}
      </svg>
    );

  return (
    <>
      {layer(false)}
      {layer(true)}
      <div
        className="ym-ball"
        ref={ballRef}
        aria-hidden="true"
        style={{ position: "absolute", width: thread?.ball, height: thread?.ball }}
      >
        <Ball />
      </div>
    </>
  );
}
