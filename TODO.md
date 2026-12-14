# Current outcomes

- [x] The hero section is full-height on mobile screens without the reported lagging behavior. Keep the scroll animation; fix its behavior rather than disabling it. Preserve the desktop animation, reduced-motion support and the site-wide pause control.

Implemented native scroll-driven parallax with lighter, stable mobile travel and a compositor-ready transform. Typecheck and production build pass. Verified forward and reverse scrolling at 360×640, 390×844, 412×915, 430×932, 844×390 and 1440×900, including stable hero height, preserved desktop travel, no horizontal overflow, reduced-motion support and the pause control.

- [x] Make the `[/projects]` tag match the attached About-tag reference using Inter, while preserving the main Projects heading.

Section tags explicitly use the locally loaded Inter family, avoiding inheritance from display-font headings. Verified Projects and About tags share the same regular weight, gray color and letter spacing at mobile and desktop sizes. The main Projects heading retains Newake. Typecheck and production build pass.

- [x] Center the Projects carousel's previous/next arrows and pagination beneath the cards on mobile and desktop, without an off-center pause button or phone-only horizontal offset.

Removed the phone-only left shift and positioned the desktop pause control outside the centered navigation group's layout. Verified exact arrow and pagination centering at 360px, 390px, 900px and 1440px viewport widths, plus working previous/next navigation and desktop pause. Typecheck and production build pass.

- [x] Remove the duplicate Projects link from desktop and mobile navigation, leaving Work and the remaining links unchanged. Keep the Projects section itself.

Verified desktop navigation is About / Work / Contact and the mobile menu is Home / Work / About / Contact. Work still links to `/work`, and the Projects carousel remains on the homepage. Typecheck and production build pass.

- [x] Add a full-screen pixel-sort loading animation of Haneen and her cat that plays on every page load for about two seconds, on the site's dark background, with blocks settling from the lime accent and grays into the real photo colors.

Added a canvas loader that pixel-sorts each row of the photo by brightness, slides the blocks back into place, sharpens the mosaic and fades out once the page has loaded (capped at six seconds). The photo fills the screen edge to edge. Reduced-motion and the site's Pause motion setting show the photo with a short fade instead. With JavaScript off, the loader never appears. Verified at 1440×900 and 390×844. Typecheck and production build pass.

- [x] Rework the loader after review: smaller photo (fits inside 60% of the screen height, whole photo visible, cat included on phones), slower (about four seconds), and forming out of drifting pixel dust like a reversed disintegration.

Particles start as lime and grey specks to the right of the photo, blow in on a ragged left-to-right front, grow from 1 px to 3 px as they land and take on the photo's colours, then the sharp photo fades in. Verified at 1440×900 and 390×844 with no console errors. Typecheck and production build pass.

- [x] Make the loader's particles fly in from every direction, revolve around the photo and spiral into place, a bit faster (about three seconds).

Each speck starts at a random point around the screen edge and spirals one or two full turns around the photo's centre while closing in, so the dust reads as one swirl that tightens into the silhouette. Verified at 1440×900 and 390×844 with no console errors. Typecheck and production build pass.

- [x] Add a 0% to 100% counter and a random line under it on each visit, and bring the loader's dust in as separate streams from different directions that whirl into one.

The counter follows the animation and reaches 100% with the sharp photo; the line is picked from `LOADER_LINES` in `pixel-loader.tsx`. Five streams start from different sides a little after one another and merge into one counter-clockwise whirl. Verified at 1440×900 and 390×844 with no console errors. Typecheck and production build pass.

- [x] Make the loader photo smaller and move a small counter and the random line right under it, as wide as the photo, using Haneen's own lines.

The photo now fits inside 42% of the screen height. The caption row (line left, counter right) is positioned from the photo's measured size, so it stays attached on every screen. Verified at 1440×900 and 390×844 with no console errors. Typecheck and production build pass.

- [x] Fix the rough, badly cropped-looking edges of the loader photo and make it high quality.

Re-exported the loader portrait at 1600 px from the original PNG with a cleaned cut-out (faint matte noise removed, edge pulled in 1 px and softened, light fringe colours replaced from the inside) and full-quality alpha. The square dust particles now fade out as the sharp photo fades in, so none stick out past its outline, and they land on exact pixels. Checked at 2× pixel density. Typecheck and production build pass.

- [x] Add raindrops to the hero that look like they're running down the visitor's screen: a light drizzle of clear water, sliding drops only, no splashes.

A canvas over the hero photo (below the heading) brings in a drop every couple of seconds. Each drop gathers softly on the glass, then slides down in stop-start runs, leaves small droplets behind and absorbs drops in its path. Drops refract a blurred, upside-down patch of the photo like real water. Clicking or tapping a drop bursts it (links and buttons in the hero still take their own clicks); while paused or with reduced motion the drop just disappears. Verified at 1440×900 and iPhone 13: the Pause motion control freezes the drops and Resume restarts them, reduced motion shows a still window with a few drops, and the loop stops when the hero is off screen or the tab is hidden. Typecheck and production build pass.

- [x] Bring the Projects section's background in line with the rest of the page.

The deck used its own darker, green-tinted background (#121311 with a radial glow), which read as a separate band. It now uses the page background (`var(--background)`, #191918) with no divider line between About and Projects. Cards keep their own border and shadow, so they still stand out. Verified with before/after screenshots at 1440×1000 and 390×844. Production build passes.

- [x] Show an "Open" cursor when hovering the front project card.

The active card in the Projects deck uses a white-outlined "Open ↗" pill (white text, faint dark fill for legibility on light covers) as its native cursor (`public/assets/open-cursor.svg`, text drawn as Inter 500 outlines so it renders the same on every OS), centred on the pointer. Side cards keep the paw cursor, dragging shows `grabbing`, and touch screens are unaffected. Verified the computed cursors in Chromium at 1440×1000. Production build passes.

- [x] Make the front project card respond to the mouse, like the reference site's featured-work cards.

While the mouse is over the front card, a soft lime radial glow follows the pointer, the card tilts up to 6° towards it, and its border and shadow pick up a lime tint. Styles are set as CSS variables on the element, so mouse moves never re-render the deck. Side cards, dragging and touch are unaffected; reduced motion and the site's pause switch keep the glow but drop the tilt. A card that leaves the front resets its tilt. Verified in Chromium at 1440×1000 with and without reduced motion. Typecheck and production build pass.

- [x] Redesign the About page (opened by "Learn more about me") as a pinned hero that floods lime as you scroll, then reveals the About copy.

Uses the home page's header unchanged and its contact footer (with Pause motion). Act 1 is a pinned hero: a giant running discipline word behind a black-and-white cut-out of Haneen, her six disciplines (Product Design, UI / UX Design, Web Design, Graphic Design, Branding, Vibe Coding) cycling every 3.6 s with a counter and a line for each, clickable. Each discipline has its own photo, from the six Haneen chose (`public/assets/about/`; the Product Circles one is cropped above where her leg is covered); switching scrambles the word letter by letter and swaps the photo square by square on a canvas. Act 2: scrolling lights up lime squares in a shuffled order until the screen is solid lime, then the About copy fades in ink-on-lime with five project frames drifting up, and the header turns dark over a lime-tinted scrim so text never mixes. Reduced motion or a screen shorter than 520 px gets the two parts stacked as plain sections with straight cuts. Pause motion stops the running word, the cycling, the scramble, the pixel swap and the drift; the flood still follows the scroll. Keyboard focus on the copy's links scrolls the copy into view. Verified at 1440×900 and 390×844 with no console errors. Typecheck and production build pass.

- [x] Add a "dropping cards stack" of Haneen's skills to the About page, after the lime About section, centred as the only focal point.

Four cards in her colours (lime, off-white, ink, soft grey) on the page background: Product & UX, UI & Visual, Branding & Graphic, Code & AI, each with a project cover, a short skill list and a big title (`src/components/skill-stack.tsx`, GSAP 3.12.5). Next drops the front card out of the bottom, the others step forward, and it rises back in at the back; Prev reverses it. The front card can be dragged or thrown down (past a quarter of its height it drops, otherwise it springs back). Cards rise in from below with alternating tilts the first time the section is on screen; autoplay every 2.4 s while visible, paused on hover or focus; arrow keys work while it's on screen. Reduced motion: no intro or autoplay, cards change in place. Pause motion: no intro or autoplay. Verified at 1440×900 and 390×844 with no console errors.

- [x] Add a footer with Haneen's name set huge and a hazy, moving film playing inside the letters, plus a "Work with me" call to action and grouped quick links.

The footer now has the "Have a project? Let's talk." heading with a "Work with me ↗" button in the site's shared skeuomorphic button style, three link columns ([/explore], [/projects], [/follow]), the name "HANEEN AL-METWALLY" edge to edge (two lines on phones) with a warm, motion-blurred night-city film inside the letters, and a bottom row with the copyright, Pause motion and "Back to top ↑". A blurred copy of the film glows behind and below the name, and the same film plays behind the whole footer, like brainstory.app: it fades in from the page colour at the top and is clearly visible by the bottom, with soft text shadows for legibility. The film (`public/assets/footer/name-reel.*`) is slowed to 0.7×, softly blurred and brightened, muted, ~0.8 MB WebM / 1.1 MB MP4, and only loads when the footer comes near. It is drawn into a canvas (`src/components/name-reel.tsx`) so the clipping looks the same in every browser; it pauses off screen, in a hidden tab, with reduced motion and with Pause motion, showing a still frame. Verified at 1440×900 and iPhone 13 with no console errors. Typecheck and production build pass.

- [x] Swap the footer film for a calm street time-lapse with a cinematic green and lime grade, and add the line "stillness in motion" above the name.

The new film is Haneen's crosswalk time-lapse (one continuous shot, no flashes; frame-to-frame brightness changes stay under 1%), slowed to 0.8×, with a 1.2 s crossfade so the loop has no jump. Graded teal shadows, green midtones and lime highlights, with a horizontal motion blur, a 5-frame motion trail and light grain, inspired by her film-still reference. MP4 0.5 MB is served first, WebM as a fallback. "stillness in motion" sits above the name in the hero's lowercase tagline style. Verified at 1440×900 and iPhone 13 with no console errors.

- [x] Make the name a mask onto the footer's background film instead of a second video playing inside it.

The letters now copy exactly the patch of the background film behind them, so the name reads as a cut-out in the dark wash. A lime-white lift inside the letters and a darker pool around the name keep it readable when dark figures pass behind. The separate blurred glow is removed. Verified at 1440×900 and iPhone 13 with no console errors.

- [x] Add a Services section after Projects with the pinned scroll animation from Haneen's reference video.

`src/components/services-scroll.tsx` with data in `src/data/services.ts`. The section pins while you scroll: on the left `[/services]`, "what i can do for you" and a 01 / 08 counter; in the middle a ticked ring that fills in lime as you go, with a 9×9 lime dot icon that dissolves and re-forms dot by dot for each service; on the right the eight services slide up past a reading line, the one on the line turns white and shows its description (others fade out). Phones keep the pin with a smaller ring beside the list. Reduced motion gets a plain list with every description and no pinning. Verified at 1440×900, iPhone 13 and with reduced motion, no console errors.

- [x] Add WhatsApp and email next to "Work with me" in the footer.

`site.email` is now haneenalmetwally.wrk@gmail.com (so "Work with me", the floating Let's talk button and the mobile menu open email), plus `site.whatsapp` for a WhatsApp button (wa.me link, opens in a new tab) and the address shown as a link under the buttons.
- [x] Footer WhatsApp button is now a secondary button (`.button.button-secondary`: flat, outlined, same size as `.button`), so "Work with me" stays the main action. Checked with tsc, next build and desktop/iPhone 13 screenshots (no console errors).
- [x] Services spacing: desktop scroll distance per service 46vh → 72vh and list rows 150 → 200px, so each service holds longer with more room between them. Phones: gap between Projects and Services cut from ~216px to ~96px (deck bottom padding 0 before Services, pin top padding 96px, still clears the fixed nav). Checked with tsc, next build, desktop and iPhone 13 recordings, no console errors.
- [x] Footer on every page: the home footer now lives in `src/components/site-footer.tsx` (`<SiteFooter home="#main" />` on home, `<SiteFooter />` elsewhere) and replaces /about's old plain footer; /work and /work/[slug] get it too, and their <main> has id="main" so Back to top works. Checked with tsc, next build and desktop/iPhone 13 screenshots of /, /about and /work (one footer per page, film plays, no console errors).
- [x] Footer [/explore] gets a Services link (#services on home, /#services elsewhere); checked it lands on the section from / and /about.
- [x] Desktop gap between Projects and Services tightened from ~510px to ~115px (deck bottom padding 0 before Services, Services pulled up by calc(180px - 50svh); the section ignores clicks so the deck arrows and dots under it stay clickable, verified with elementFromPoint).
- [x] Footer film is now her pick F (Pexels 853884 "Blurry footage of people walking", free Pexels licence, 1080p source): same teal/lime grade, 10 s crossfade loop at 960×540 (mp4 0.48 MB, webm 0.33 MB). Max frame-to-frame luma change 2.1/255, no flashes. Overlay darkened (f5/d1/b3/9e stops, was f2/bf/99/80) at her ask. Checked /, /about, /work on desktop and phone; film plays, no console errors.
- [x] Work experience on /about as a vertical timeline (her reference: deeb.design/about, which the container can't load). `src/components/experience-timeline.tsx` + `.css`, data in `src/data/experience.ts`, placed after the About scene. `[/experience]` "where i've worked" stays pinned on the left; on the right a rail fills lime as you scroll and each role's dot and name light up when reached. Roles: Orpeaks (teyra.co, kwn.tax, Al Khaleej Gate), Freelance (tadawena.com, yume-crochetes.store), Azzrk internship. Dates show a dashed "Dates to confirm" tag until she sends them (`dates: null`); job titles and summaries are drafts for her review. Reduced motion / Pause motion: full rail, all lit, no movement. Checked with tsc, next build, 1440×900 and 390×844 screenshots.
- [x] "Outside of work" on /about (her ref: faizur.com/work hero strip): `src/components/outside-work.tsx` + `.css`, 13 of her photos in `public/assets/life/` (600×800 WebP, HEIC converted). Endless strip of slightly tilted cards drifting left; page scroll pushes it faster in the scroll direction, hover slows it. Reduced motion / Pause motion: still strip you can swipe. Orpeaks title set to her "UI / UX Designer". Checked with tsc, next build, desktop and phone screenshots, no console errors.
- [x] Timeline dates from her LinkedIn: Orpeaks Sep 2026 – Present (part-time, remote; title per Haneen: UI / UX Designer), Freelance / Upwork Feb 2025 – Present (User Experience Designer), Azzrk Oct – Dec 2025 (User Experience Design internship). Each role shows type · place under its date. Photo strip: faster drift (70 px/s), drag / swipe / trackpad by hand with a fling that keeps going in the thrown direction. Checked with tsc, next build, a scripted drag test and desktop/phone screenshots.
- [x] "Words from the people" testimonials on the home page, after Services (her ref: a centre-focused card carousel video). `src/components/testimonials.tsx` + `.css`, data in `src/data/testimonials.ts`: her 3 LinkedIn recommendations (Shaza Ali, Eng. Mohamed Kamar, Sara Wagdy) copied word for word; initials tiles stand in for portraits (add `photo` to use one). Centre card opens wide with quote + portrait tile, others stand as slips that shrink toward the edges; autoplay 5.5 s (paused on hover/focus/Pause motion/reduced motion), arrows, keyboard, swipe, click a slip. Checked with tsc, next build, desktop and phone screenshots.
- [x] Footer "View resume ↗" secondary button next to WhatsApp, linking to the same Drive resume as the nav (RESUME_URL from resume-link.tsx), new tab. Checked on /about desktop and iPhone 13 (buttons wrap to rows on phone), no console errors.
- [x] Testimonials by hand + project-card hover: cards follow a mouse drag or touch swipe and step one or more places on release (vertical page scroll still works on phones); the open card tilts up to 5° toward the cursor with the same lime glow, border and shadow as the front project card. Checked with tsc, next build, a scripted mouse drag both ways and a hover screenshot, no console errors.
- [x] /work shows the projects as a 3D card cluster, modelled on Haneen's Pinterest reference (QClay "All Purpose" card burst).

`src/components/work-cluster.tsx`: a dark stage with corner brackets, `[/selected work]` and a project count. Once the page loader leaves and the stage is on screen, the cards burst out of one card into an overlapping cloud at different depths (GSAP, expo-out, staggered). The cloud leans toward the pointer; hovering a project brings it forward with a lime edge, dims the rest and shows a small white tag with its name and type next to the cursor ("Open ↗" cursor). Grey echo cards far back only add depth (aria-hidden). Below it, a numbered index (number, title, type, one-liner, ↗) that highlights the matching card on hover. Cards and rows open the Behance case study. Uses the five featured projects from `src/data/featured-projects.ts`. Phones get a shallower cloud and a stacked index; reduced motion / Pause motion skip the burst and lean. Verified at 1440×900 and iPhone 13, no console errors; typecheck and build pass.
- [x] /work cluster now has 8 projects: added Tadawena (tadawena.com), FocusLens (focuslens-frontend.vercel.app) and Ophelia (Behance) in `src/data/work-projects.ts`, kept apart from the home deck's `featured-projects.ts`. Their covers are placeholder title cards in her palette (public/assets/projects/{tadawena,focuslens,ophelia}.webp) until she sends real ones; descriptions come only from each project's own page (Ophelia's Behance page wasn't reachable, so it uses its title). Checked desktop and iPhone 13, no console errors.
- [x] FocusLens card on /work now uses her "00 · Cover" (Red Flags) post from her FocusLens Drive folder, cropped to 3:4 (public/assets/projects/focuslens-cover.webp). Tadawena and Ophelia still wait for their Behance covers.
- [x] Phones (≤700px): footer WhatsApp and View resume sit side by side on one row under Work with me (2-column grid, 12px side padding, 16px text). Checked iPhone 13 and iPhone SE (no overflow) and desktop unchanged; no console errors.
