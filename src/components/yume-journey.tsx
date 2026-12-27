"use client";

import Image from "next/image";
import {
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { knots, links, palette, pieces, steps, yarns } from "@/data/yume";
import { featuredProjects, projectLink } from "@/data/featured-projects";
import { YumeThread } from "./yume-thread";
import "./yume-journey.css";

/*
 * The Yume case study as one thread, from the ball of yarn in the logo to the
 * finished shop. Elements marked data-a are where the thread is tied
 * (yume-thread.tsx). Visitors choose its colour with the yarn buttons.
 */

const commerza = featuredProjects.find((p) => p.slug === "commerza")!;

function Photo({
  name,
  alt,
  w,
  h,
  sizes,
  a,
  className = "",
  caption,
}: {
  name: string;
  alt: string;
  w: number;
  h: number;
  sizes: string;
  a?: string;
  className?: string;
  caption?: string;
}) {
  return (
    <figure className={`ym-shot ${className}`}>
      <div data-a={a}>
        <Image src={`/assets/yume/${name}.webp`} alt={alt} width={w} height={h} sizes={sizes} />
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

function Yarns({
  yarn,
  onPick,
}: {
  yarn: string;
  onPick: (color: string) => void;
}) {
  return (
    <div className="ym-yarns" role="group" aria-label="Yarn colour of the thread">
      {yarns.map((y) => (
        <button
          key={y.name}
          type="button"
          aria-pressed={y.color === yarn}
          style={{ "--dye": y.color } as CSSProperties}
          onClick={() => onPick(y.color)}
        >
          <i aria-hidden="true" />
          {y.name}
        </button>
      ))}
    </div>
  );
}

function Swatch({ name, color, stitch }: (typeof palette)[number]) {
  const id = `ym-stitch-${name}`;
  return (
    <li>
      <svg aria-hidden="true" style={{ background: color }}>
        <defs>
          <pattern id={id} width="22" height="17" patternUnits="userSpaceOnUse">
            <path
              d="M11 17C4 14 1 8 1.5 1C7 2 10.5 7 11 13C11.5 7 15 2 20.5 1C21 8 18 14 11 17Z"
              fill={stitch}
              fillOpacity=".1"
              stroke={stitch}
              strokeOpacity=".34"
              strokeWidth="1.3"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} />
      </svg>
      <strong>{name}</strong>
      {color.toUpperCase()}
    </li>
  );
}

function Out({
  href,
  className,
  children,
}: {
  href: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <a className={className} href={href} target="_blank" rel="noreferrer">
      {children} <span aria-hidden="true">↗</span>
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  );
}

export function YumeJourney() {
  const page = useRef<HTMLDivElement>(null);
  const [yarn, setYarn] = useState<string>(yarns[0].color);

  return (
    <div className="ym">
      <div className="ym-page" ref={page} style={{ "--yarn": yarn } as CSSProperties}>
        <YumeThread page={page} />

        <section className="ym-hero" aria-label="Yume" data-a="hero">
          <Image
            className="ym-logo"
            data-a="logo"
            src="/assets/yume/logo.webp"
            alt="Yume"
            width={2480}
            height={598}
            sizes="86vw"
            preload
          />
          <h1 data-a="title">My sister makes the bags. I made her the shop.</h1>
          <div className="ym-intro">
            <p data-a="intro">
              Yume is Youmna’s handmade brand of bags and accessories. I’m a
              UI/UX designer who doesn’t code, and this is how her online shop
              got made.
            </p>
            <div data-a="picker">
              <p className="ym-label">Pick your yarn</p>
              <Yarns yarn={yarn} onPick={setYarn} />
            </div>
          </div>
          <Image
            className="ym-cat"
            src="/assets/yume/cplay.webp"
            alt="A white cat with a dark tail, playing with yarn"
            width={640}
            height={386}
            sizes="250px"
            loading="eager"
          />
        </section>

        <section className="ym-first ym-dark" aria-label="How it began" data-a="first">
          <div className="ym-maker">
            <Photo
              a="maker"
              name="youmna"
              alt="The red Rose bag, worn on the shoulder outside a cafe"
              w={1200}
              h={1600}
              sizes="(max-width: 900px) 92vw, 38vw"
            />
            <Image src="/assets/yume/cpeek.webp" alt="" width={300} height={640} sizes="120px" />
          </div>
          <div className="ym-copy">
            <h2>First, Youmna opened Yume</h2>
            <p>
              Youmna crochets every Yume piece by hand in El&#8209;Mansoura,
              Egypt. When she decided to open her own business, I decided to
              help.
            </p>
          </div>
        </section>

        <section className="ym-knots" aria-label="The brief" data-a="knots">
          <div className="ym-copy" data-a="knots-text">
            <h2>Making the shop came with a few knots</h2>
            <p>
              Every strong brand has its own online store, so that was my part.
              It had to suit handmade pieces and custom orders, and feel easy
              for the people buying them.
            </p>
          </div>
          <ul className="ym-tangle" data-a="tangle">
            {knots.map((k) => (
              <li key={k}>{k}</li>
            ))}
          </ul>
        </section>

        <section className="ym-choose" aria-label="Choosing the direction" data-a="choose">
          <div className="ym-copy">
            <h2>I brought the ideas, she chose</h2>
            <p>
              I made a mood board of the directions I had in mind, so Youmna
              could pick. Then we settled the brand’s voice, the fonts and the
              overall look together.
            </p>
          </div>
          <div className="ym-pair">
            <Photo a="mood" name="mood" alt="The mood board in Figma, open on a laptop" w={720} h={960} sizes="(max-width: 900px) 45vw, 23vw" />
            <Photo a="pair" name="pair" alt="The two sisters at a laptop, one of them pointing at the design" w={720} h={960} sizes="(max-width: 900px) 45vw, 25vw" />
          </div>
          <div className="ym-fonts">
            <p>
              <span>Bentham</span> <b>Manrope</b>
            </p>
            <p>One for headings, one for everything else.</p>
          </div>
          <ul className="ym-palette" data-a="palette">
            {palette.map((s) => (
              <Swatch key={s.name} {...s} />
            ))}
          </ul>
          <div className="ym-loops" data-a="loops" aria-hidden="true" />
        </section>

        <section className="ym-draft" aria-label="From draft to design" data-a="draft">
          <h2>A quick first draft, then the slow part</h2>
          <p data-a="draft-text">
            I gave Claude our colours, our fonts and the mood board examples we
            liked, and it wrote prompts for Figma Make. That gave us a first
            draft to look at. Once we agreed on the home page, I took it into
            Figma and worked on it myself until we were both happy.
          </p>
          <Photo
            a="make"
            className="ym-make"
            name="draft"
            alt="The first draft in Figma Make, with empty grey boxes where photos will go"
            w={720}
            h={580}
            sizes="(max-width: 900px) 92vw, 27vw"
            caption="First draft, in Figma Make"
          />
          <div className="ym-home" data-a="home">
            <Image
              src="/assets/yume/home.webp"
              alt="Yume home page: hands crocheting by the sea, with the line Handmade crochet bags, crafted slowly, made to last"
              width={1800}
              height={1251}
              sizes="54vw"
            />
          </div>
          <div className="ym-phone" data-a="phone">
            <Image src="/assets/yume/homephone.webp" alt="The finished home page on a phone" width={720} height={1557} sizes="(max-width: 900px) 240px, 15vw" />
          </div>
        </section>

        <section className="ym-size" aria-label="Made to order" data-a="size">
          <div className="ym-order" data-a="size-text">
            <div className="ym-copy">
              <h2>Your colour, your size</h2>
              <p>
                Buyers choose a store colour or ask for their own at no extra
                cost. A custom size adds 10%, and the page says so up front.
              </p>
            </div>
            <Yarns yarn={yarn} onPick={setYarn} />
          </div>
          <Image
            className="ym-figure"
            data-a="figure"
            src="/assets/yume/figure.webp"
            alt="Looking back over a shoulder, wearing the red Rose bag"
            width={900}
            height={1532}
            sizes="(max-width: 900px) 88vw, 32vw"
          />
          <div className="ym-product" data-a="product">
            <Image
              src="/assets/yume/pc.webp"
              alt="The Rose bag product page, with three yarn colours and options for a custom colour or size"
              width={1600}
              height={1223}
              sizes="(max-width: 900px) 92vw, 52vw"
            />
          </div>
        </section>

        <section className="ym-built" aria-label="Building it" data-a="built">
          <h2 data-a="built-title">Then I built&nbsp;it, with zero coding experience</h2>
          <Photo
            a="lap"
            className="ym-lap"
            name="lap"
            alt="Haneen working behind a laptop covered in stickers, one of them the Figma logo"
            w={720}
            h={670}
            sizes="(max-width: 900px) 92vw, 32vw"
          />
          <ol data-a="steps">
            {steps.map((s, i) => (
              <li key={s.title} data-a={`step-${i}`}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="ym-check ym-dark" aria-label="Checkout" data-a="check">
          <h2>Quick enough to keep the feeling</h2>
          <p data-a="check-text">
            A spontaneous “I want this” cools off quickly. So there is no
            account to make: delivery, contact, cash on delivery, done.
          </p>
          <div className="ym-seat" data-a="checkout">
            <Image
              src="/assets/yume/checkout.webp"
              alt="The Yume checkout on three phones and a laptop, resting on a dark leather seat"
              width={2000}
              height={1436}
              sizes="(max-width: 900px) 170vw, 100vw"
            />
          </div>
        </section>

        <section className="ym-touch" aria-label="A personal touch" data-a="touch">
          <div className="ym-copy" data-a="touch-text">
            <h2>Of course, I left my touch</h2>
            <p>Place an order and a cat waves back at you.</p>
          </div>
          <Photo
            className="ym-wave"
            name="wave"
            alt="The order confirmation page: a drawn cat waves above the words You successfully placed an order"
            w={690}
            h={780}
            sizes="(max-width: 900px) 40vw, 35vw"
          />
          <ul className="ym-line" data-a="line" aria-label="Yume pieces">
            {pieces.map((p) => (
              <li key={p.src} className={p.phone ? undefined : "ym-wide"}>
                <Image src={`/assets/yume/${p.src}.webp`} alt={p.alt} width={p.w} height={p.h} sizes="(max-width: 900px) 30vw, 17vw" />
              </li>
            ))}
          </ul>
        </section>

        <section className="ym-end ym-dark" aria-label="The end of the thread" data-a="end">
          <div className="ym-copy">
            <h2>One happy sister later</h2>
            <p>Yume is live, and full of Youmna’s pieces.</p>
          </div>
          <Photo
            a="selfie"
            className="ym-selfie"
            name="selfie"
            alt="A mirror selfie of the two sisters, both smiling"
            w={720}
            h={960}
            sizes="(max-width: 900px) 40vw, 22vw"
          />
          <div className="ym-tag" data-a="tag">
            <Image src="/assets/yume/tag.webp" alt="" width={1800} height={1292} sizes="67vw" />
          </div>
          <div className="ym-links">
            <Out className="ym-button is-solid" href={links.shop}>
              Visit the live shop
            </Out>
            <a className="ym-button" {...projectLink(commerza)}>
              Next journey: Commerza <span aria-hidden="true">↗</span>
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
            <Out className="ym-behance" href={links.behance}>
              See every board on Behance
            </Out>
          </div>
        </section>
      </div>
    </div>
  );
}
