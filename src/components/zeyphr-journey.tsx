"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { featuredProjects, projectLink } from "@/data/featured-projects";
import {
  colours,
  drawn,
  findAnswer,
  joining,
  lost,
  nour,
  questions,
  spoken,
  sprint,
  zeyphrBehance,
  type Tone,
} from "@/data/zeyphr";
import { ZeyphrRing, type Spot } from "./zeyphr-ring";
import "./zeyphr-journey.css";

/*
 * The Zeyphr case study: a chat with the app itself. Scrolling asks the
 * questions in order, or visitors tap the ones they like. Zeyphr answers with
 * comic panels from the storyboard, the voice ring and the real screens.
 */

const next = featuredProjects.find((p) => p.slug === "zad")!;
const SEEN = "zeyphr-last-question";

const APART: Spot[] = [
  [0.17, 0.29, 0.19],
  [0.83, 0.26, 0.21],
  [0.14, 0.74, 0.17],
  [0.86, 0.73, 0.19],
];
const APART_PHONE: Spot[] = [
  [0.27, 0.15, 0.2],
  [0.75, 0.2, 0.18],
  [0.25, 0.8, 0.18],
  [0.73, 0.85, 0.2],
];
const APPS = ["Chat", "Voice", "Images", "Memory"];
const CENTRE: Spot = [0.5, 0.5, 0.41];

function Pic({
  name,
  alt,
  w,
  h,
  sizes = "(max-width: 900px) 92vw, 40vw",
  eager,
  className,
}: {
  name: string;
  alt: string;
  w: number;
  h: number;
  sizes?: string;
  eager?: boolean;
  className?: string;
}) {
  return (
    <Image className={className} src={`/assets/zeyphr/${name}.webp`} alt={alt} width={w} height={h} sizes={sizes} preload={eager} />
  );
}

function Bot() {
  return (
    <span className="zy-bot" aria-hidden="true">
      <svg viewBox="0 0 100 100" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 84V62a38 38 0 0 1 76 0v22zM25 32 12 17M75 32l13-15M40 56v8M60 56v8" />
      </svg>
    </span>
  );
}

/** One comic panel: a white frame with slanted sides and an optional caption. */
function Panel({ shape, caption, children }: { shape: string; caption?: string; children: ReactNode }) {
  return (
    <figure className={`zy-panel is-${shape}`}>
      <div className="zy-panel-frame">
        <div className="zy-panel-art">{children}</div>
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

function Exchange({ index, tone, children }: { index: number; tone: Tone; children: ReactNode }) {
  const { id, ask, answer } = questions[index];
  return (
    <section className="zy-exchange" id={id} aria-labelledby={`${id}-ask`}>
      <h2 className="zy-ask" id={`${id}-ask`}>
        {ask}
      </h2>
      <div className="zy-reply">
        <Bot />
        <div className="zy-say">
          <span className="zy-typing" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          {/* Both tones share one cell, so switching never moves the page. */}
          <div className="zy-words">
            {(["friendly", "corporate"] as const).map((t) => (
              <p key={t} data-on={t === tone}>
                {answer[t]}
              </p>
            ))}
          </div>
        </div>
      </div>
      <div className="zy-shows">{children}</div>
    </section>
  );
}

const VOICE: [number, number, number] = [0.5, 0.5, 0.42];

/** Four apps, drawn as four rings, that join into one as the page scrolls. */
function Joining() {
  const scene = useRef<HTMLDivElement>(null);
  const joined = useRef(0);
  const [line, setLine] = useState(0);

  useEffect(() => {
    const el = scene.current;
    if (!el) return;
    const root = document.documentElement;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      frame = 0;
      const still = reduced.matches || root.dataset.motion === "off";
      const stage = el.firstElementChild as HTMLElement;
      const top = parseFloat(getComputedStyle(stage).top) || 0;
      const run = el.offsetHeight - stage.offsetHeight;
      const gone = run > 0 ? Math.min(1, Math.max(0, (top - el.getBoundingClientRect().top) / run)) : 1;
      const m = still ? 1 : Math.min(1, Math.max(0, (gone - 0.22) / 0.56));
      joined.current = m;
      el.style.setProperty("--apart", Math.max(0, 1 - m * 5).toFixed(3));
      setLine(m < 0.25 ? 0 : m < 0.82 ? 1 : 2);
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    wake();
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    reduced.addEventListener("change", wake);
    const motion = new MutationObserver(wake);
    motion.observe(root, { attributes: true, attributeFilter: ["data-motion"] });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
      reduced.removeEventListener("change", wake);
      motion.disconnect();
    };
  }, []);

  return (
    <div className="zy-join" ref={scene}>
      <div className="zy-join-stage">
        <ZeyphrRing label="Four rings, for chat, voice, images and memory, join into one ring" from={APART} phoneFrom={APART_PHONE} to={CENTRE} joined={joined} />
        {APPS.map((app, i) => (
          <span
            className="zy-app"
            key={app}
            style={
              {
                "--x": APART[i][0],
                "--y": APART[i][1],
                "--px": APART_PHONE[i][0],
                "--py": APART_PHONE[i][1],
              } as CSSProperties
            }
          >
            {app}
          </span>
        ))}
        <div className="zy-lines">
          {joining.map((text, i) => (
            <p key={text} data-on={i === line}>
              {text}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The voice screen, playing what people say on it. No microphone is used. */
function Voice() {
  const [said, setSaid] = useState(0);
  const [words, setWords] = useState<number | null>(null);
  const line = spoken[said].split(" ");
  const speaking = words !== null;

  useEffect(() => {
    if (words === null) return;
    const done = words >= line.length;
    const timer = setTimeout(() => setWords(done ? null : words + 1), done ? 900 : 210);
    return () => clearTimeout(timer);
  }, [words, line.length]);

  const press = () => {
    if (speaking) return setWords(null);
    setSaid((n) => (n + 1) % spoken.length);
    setWords(1);
  };

  return (
    <div className="zy-voice">
      <ZeyphrRing label="Zeyphr’s voice ring" ink="dark" speaking={speaking} to={VOICE} />
      <p>
        {line.map((word, i) => (
          <span key={`${said}-${i}`} data-on={words === null || i < words}>
            {word}{" "}
          </span>
        ))}
      </p>
      <button type="button" onClick={press} aria-label={speaking ? "Stop the voice demo" : "Play the voice demo"} data-on={speaking}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3" />
        </svg>
      </button>
    </div>
  );
}

function Lights() {
  const [cut, setCut] = useState(50);
  const phone = useRef<HTMLDivElement>(null);
  const start = useRef<[number, number] | null>(null);
  // iPhones only drag a range input by its tiny thumb, so the picture itself
  // follows the finger or mouse. The input stays for keyboards and screen readers.
  const follow = (e: MouseEvent<HTMLDivElement>) => {
    const box = phone.current?.getBoundingClientRect();
    if (box) setCut(Math.round(Math.min(100, Math.max(0, ((e.clientX - box.left) / box.width) * 100))));
  };
  return (
    <div
      className="zy-lights"
      style={{ "--cut": `${cut}%` } as CSSProperties}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        start.current = e.pointerType === "touch" ? [e.clientX, e.clientY] : null;
      }}
      onPointerMove={(e) => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
        if (start.current) {
          // A finger that moves up or down is scrolling the page.
          const across = Math.abs(e.clientX - start.current[0]);
          if (across < 5 || across < Math.abs(e.clientY - start.current[1])) return;
          start.current = null;
        }
        follow(e);
      }}
      onClick={follow}
    >
      <div className="zy-phone" ref={phone}>
        <Pic name="screen-dark" alt="Zeyphr’s home screen in dark mode" w={900} h={1948} sizes="(max-width: 900px) 74vw, 24vw" />
        <Pic className="zy-lit" name="screen-light" alt="The same home screen in light mode, in soft lilac" w={900} h={1948} sizes="(max-width: 900px) 74vw, 24vw" />
        <i aria-hidden="true" />
        <input type="range" min="0" max="100" value={cut} aria-label="How much of the screen is in light mode" onChange={(e) => setCut(+e.target.value)} />
      </div>
    </div>
  );
}

/** The sprint, on the endless loop from Haneen's process board. */
function Loop() {
  const spots = [[42, 100], [100, 42], [220, 158], [278, 100], [220, 42], [100, 158]];
  return (
    <svg className="zy-loop" viewBox="0 0 320 200" aria-hidden="true">
      <defs>
        <linearGradient id="zy-loop-ink" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a0da0" />
          <stop offset="1" stopColor="#a30aa8" />
        </linearGradient>
      </defs>
      <path
        d="M160 100C140 60 128 42 100 42a58 58 0 0 0 0 116c28 0 40-18 60-58s32-58 60-58a58 58 0 0 1 0 116c-28 0-40-18-60-58Z"
        fill="none"
        stroke="url(#zy-loop-ink)"
        strokeWidth="34"
      />
      {spots.map(([x, y], i) => (
        <text key={i} x={x} y={y + 7} textAnchor="middle" fill="#fff" fontSize="20" fontWeight="700">
          {i + 1}
        </text>
      ))}
    </svg>
  );
}

function ToneSwitch({ tone, onTone }: { tone: Tone; onTone: (tone: Tone) => void }) {
  return (
    <div className="zy-tone">
      <p>91% prefer a friendly AI.</p>
      <div role="group" aria-label="How Zeyphr talks">
        {(["friendly", "corporate"] as const).map((t) => (
          <button key={t} type="button" aria-pressed={t === tone} onClick={() => onTone(t)}>
            {t === "friendly" ? "Friendly" : "Corporate"}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Sends a question again, so every press gets typed and answered. */
function replay(id: string) {
  const section = document.getElementById(id);
  if (!section) return;
  section.classList.remove("is-in");
  void section.offsetWidth;
  section.classList.add("is-in");
}

/** The chat box: send the next question, tap another, or type your own. */
function Composer({ next, asked }: { next: number; asked: string[] }) {
  const form = useRef<HTMLFormElement>(null);
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState<{ said: string; link?: [string, string] } | null>(null);
  const upNext = questions[next];
  const fresh = questions.filter((q) => !asked.includes(q.id));
  const ideas = (fresh.length ? fresh : questions).slice(0, 4);

  const close = () => {
    setOpen(false);
    setNote(null);
  };
  const go = (id: string) => {
    close();
    setText("");
    (document.activeElement as HTMLElement | null)?.blur();
    document.getElementById(id)?.scrollIntoView();
    replay(id);
  };
  const send = () => {
    const typed = text.trim();
    if (!typed) return upNext ? go(upNext.id) : setOpen(true);
    const { question, talk } = findAnswer(typed);
    if (question !== undefined) return go(questions[question].id);
    setNote(talk ? { said: talk.answer, link: talk.link } : { said: lost });
    setText("");
    setOpen(true);
  };

  return (
    <div className="zy-composer">
      <form
        ref={form}
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        onBlur={(e) => {
          if (!form.current?.contains(e.relatedTarget)) close();
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") close();
        }}
      >
        <div className="zy-pop" hidden={!open}>
          <p role="status">
            {note?.said}
            {note?.link && (
              <a href={note.link[1]} onClick={close}>
                {note.link[0]}
              </a>
            )}
          </p>
          <ul className="zy-chips" aria-label="Questions to ask">
            {ideas.map((q) => (
              <li key={q.id}>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => go(q.id)}>
                  {q.ask}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <input
          type="text"
          value={text}
          maxLength={160}
          autoComplete="off"
          enterKeyHint="send"
          aria-label="Ask Zeyphr a question"
          placeholder={upNext ? upNext.ask : "Ask me anything about how I was made"}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onChange={(e) => {
            setText(e.target.value);
            setNote(null);
          }}
        />
        <button className="zy-send" type="submit" aria-label={text.trim() || !upNext ? "Send" : `Ask: ${upNext.ask}`}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
            <path d="M20.500 3.500 3.500 10l6.500 3.500m10.500-10L14 20.500 10 13.500m10.500-10L10 13.500" />
          </svg>
        </button>
      </form>
    </div>
  );
}

export function ZeyphrJourney() {
  const chat = useRef<HTMLDivElement>(null);
  const [tone, setTone] = useState<Tone>("friendly");
  const [live, setLive] = useState(false);
  const [asked, setAsked] = useState<string[]>([]);
  const [current, setCurrent] = useState(-1);
  const [shown, setShown] = useState(-1);
  const [back, setBack] = useState<number | null>(null);

  useEffect(() => {
    const root = chat.current;
    if (!root) return;
    const sections = [...root.querySelectorAll<HTMLElement>(".zy-exchange")];
    const composer = root.querySelector<HTMLElement>(".zy-composer");

    // Each question is sent, then answered, the first time it comes into view.
    const arrive = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in");
          arrive.unobserve(entry.target);
          setAsked((list) => (list.includes(entry.target.id) ? list : [...list, entry.target.id]));
        }
      },
      { rootMargin: "0px 0px -22% 0px" },
    );
    sections.forEach((s) => arrive.observe(s));

    let frame = 0;
    const update = () => {
      frame = 0;
      const line = innerHeight * 0.55;
      // The last question already on screen, so the chat box never repeats it.
      const edge = innerHeight - (composer?.offsetHeight ?? 0);
      let at = -1;
      let visible = -1;
      sections.forEach((s, i) => {
        if (s.getBoundingClientRect().top < line) at = i;
        if (s.firstElementChild!.getBoundingClientRect().bottom < edge) visible = i;
      });
      setCurrent(at);
      setShown(visible);
      if (at > 0) {
        try {
          localStorage.setItem(SEEN, questions[at].id);
        } catch {}
      }
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    // Zeyphr remembers: people who come back can carry on where they stopped.
    const start = requestAnimationFrame(() => {
      setLive(true);
      try {
        const at = questions.findIndex((q) => q.id === localStorage.getItem(SEEN));
        if (at > 0) setBack(at);
      } catch {}
      wake();
    });
    addEventListener("scroll", wake, { passive: true });
    return () => {
      arrive.disconnect();
      cancelAnimationFrame(start);
      cancelAnimationFrame(frame);
      removeEventListener("scroll", wake);
    };
  }, []);

  return (
    <div className="zy" data-live={live || undefined}>
      <section className="zy-hero" aria-labelledby="zy-title">
        <div className="zy-hero-copy">
          <Bot />
          <h1 id="zy-title">Hi, I’m Zeyphr. Ask me how I was made.</h1>
          <p>
            One friendly app in place of all your AI tools. Haneen designed me,
            and I’ll tell you the whole story.
          </p>
          <ul className="zy-chips" aria-label="Questions to ask">
            {back !== null && (
              <li>
                <a className="is-back" href={`#${questions[back].id}`} onClick={() => replay(questions[back].id)}>
                  Welcome back! Last time: {questions[back].ask}
                </a>
              </li>
            )}
            {questions.slice(0, back === null ? 4 : 3).map((q) => (
              <li key={q.id}>
                <a href={`#${q.id}`} onClick={() => replay(q.id)}>{q.ask}</a>
              </li>
            ))}
          </ul>
        </div>
        <div className="zy-hero-panel">
          <Panel shape="hero">
            <Pic name="overwhelm" alt="A comic panel: Nour at a desk covered in maps and papers, looking worn out" w={843} h={910} sizes="(max-width: 900px) 100vw, 55vw" eager />
          </Panel>
          <p className="zy-bubble">Wait. Which app did I ask that in?</p>
        </div>
      </section>

      <div className="zy-chat" ref={chat}>
        <aside className="zy-side">
          <nav aria-label="Your chats">
            <p>Your chats</p>
            <ul>
              {questions.map((q, i) => (
                <li key={q.id}>
                  <a href={`#${q.id}`} aria-current={i === current ? "true" : undefined} data-asked={asked.includes(q.id) || undefined} onClick={() => replay(q.id)}>
                    {q.short}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <ToneSwitch tone={tone} onTone={setTone} />
        </aside>

        <div className="zy-thread">
          <Exchange index={0} tone={tone}>
            <div className="zy-card zy-nour">
              <Pic name="nour" alt="Nour, in a white headscarf, looking up and thinking" w={648} h={620} />
              <div>
                <h3>Nour M.</h3>
                <dl>
                  {nour.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </Exchange>

          <Exchange index={1} tone={tone}>
            <Joining />
          </Exchange>

          <Exchange index={2} tone={tone}>
            <div className="zy-strip is-voice">
              <Panel shape="left" caption="On the bus, Nour skips the typing.">
                <Pic name="bus" alt="A comic panel: Nour on a bus, talking to Zeyphr on a phone" w={827} h={793} />
              </Panel>
              <Panel shape="right">
                <p className="zy-stat">
                  <strong>64%</strong> want voice, not just text
                </p>
              </Panel>
            </div>
            <Voice />
          </Exchange>

          <Exchange index={3} tone={tone}>
            <p className="zy-prompt">{drawn}</p>
            <div className="zy-strip is-draw">
              <Panel shape="left" caption="One app, many AI models.">
                <Pic name="campus" alt="A comic panel: Nour on campus, looking at a phone" w={531} h={768} />
              </Panel>
              <Panel shape="right" caption="And the picture Nour asked for.">
                <Pic className="zy-drawn" name="neon" alt="A rainy city street at night, lit by pink, purple and blue neon signs" w={880} h={648} />
              </Panel>
            </div>
          </Exchange>

          <Exchange index={4} tone={tone}>
            <div className="zy-strip is-memory">
              <Panel shape="left" caption="Last week’s chat, still here.">
                <Pic name="cafe" alt="A comic panel: Nour in a cafe, smiling at a phone" w={472} h={796} />
              </Panel>
              <Panel shape="right">
                <div className="zy-phone">
                  <Pic name="screen-history" alt="Chat history, with tabs for chats, images and recordings above a grid of saved images" w={900} h={1948} sizes="(max-width: 900px) 70vw, 24vw" />
                </div>
              </Panel>
            </div>
          </Exchange>

          <Exchange index={5} tone={tone}>
            <div className="zy-card zy-sprint">
              <Loop />
              <ol>
                {sprint.map(([name, text]) => (
                  <li key={name}>
                    <h3>{name}</h3>
                    <p>{text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </Exchange>

          <Exchange index={6} tone={tone}>
            <div className="zy-card zy-look">
              <Lights />
              <div className="zy-kit">
                <p className="zy-serif">DM Serif Text says hello.</p>
                <p className="zy-sans">Urbanist does the talking, in five weights.</p>
                <ul aria-label="Colours">
                  {colours.map((c) => (
                    <li key={c}>
                      <i style={{ background: c }} />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Exchange>

          <Exchange index={7} tone={tone}>
            <div className="zy-card zy-plan">
              <ul>
                <li>
                  <h3>Free</h3>
                  <p>A set number of messages every day.</p>
                </li>
                <li>
                  <h3>Students</h3>
                  <p>Free access, paid for by their university.</p>
                </li>
                <li>
                  <h3>Pro</h3>
                  <p>No limits, and a place at the front of the line.</p>
                </li>
              </ul>
              <Pic name="plan" alt="The Pro plan: 19.99 dollars a month, with unlimited GPT-5 and Claude Sonnet, and 4K images" w={900} h={993} />
            </div>
          </Exchange>

          <Composer next={shown + 1} asked={asked} />
        </div>
      </div>

      <section className="zy-end" aria-labelledby="zy-end-title">
        <Pic name="mockup" alt="The Zeyphr chat on a phone, standing in dark sand" w={2000} h={1422} sizes="100vw" />
        <div>
          <h2 id="zy-end-title">Talk soon?</h2>
          <p>I’ll remember where we stopped.</p>
          <div className="zy-links">
            <a className="button" {...projectLink(next)}>
              Next journey: {next.title} <span aria-hidden="true">↗</span>
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
            <a className="button button-secondary" href={zeyphrBehance} target="_blank" rel="noreferrer">
              See every board on Behance <span aria-hidden="true">↗</span>
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
