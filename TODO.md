# Current outcomes

- [x] The hero section is full-height on mobile screens without the reported lagging behavior. Keep the scroll animation; fix its behavior rather than disabling it. Preserve the desktop animation, reduced-motion support and the site-wide pause control.

Implemented native scroll-driven parallax with lighter, stable mobile travel and a compositor-ready transform. Typecheck and production build pass. Verified forward and reverse scrolling at 360×640, 390×844, 412×915, 430×932, 844×390 and 1440×900, including stable hero height, preserved desktop travel, no horizontal overflow, reduced-motion support and the pause control.

- [x] Make the `[/projects]` tag match the attached About-tag reference using Inter, while preserving the main Projects heading.

Section tags explicitly use the locally loaded Inter family, avoiding inheritance from display-font headings. Verified Projects and About tags share the same regular weight, gray color and letter spacing at mobile and desktop sizes. The main Projects heading retains Newake. Typecheck and production build pass.

- [x] Center the Projects carousel's previous/next arrows and pagination beneath the cards on mobile and desktop, without an off-center pause button or phone-only horizontal offset.

Removed the phone-only left shift and positioned the desktop pause control outside the centered navigation group's layout. Verified exact arrow and pagination centering at 360px, 390px, 900px and 1440px viewport widths, plus working previous/next navigation and desktop pause. Typecheck and production build pass.

- [x] Remove the duplicate Projects link from desktop and mobile navigation, leaving Work and the remaining links unchanged. Keep the Projects section itself.

Verified desktop navigation is About / Work / Contact and the mobile menu is Home / Work / About / Contact. Work still links to `/work`, and the Projects carousel remains on the homepage. Typecheck and production build pass.

- [x] Bring the Projects section's background in line with the rest of the page.

The deck used its own darker, green-tinted background (#121311 with a radial glow), which read as a separate band. It now uses the page background (`var(--background)`, #191918) with the same 1px `#ffffff20` hairline that separates the footer. Cards keep their own border and shadow, so they still stand out. Verified with before/after screenshots at 1440×1000 and 390×844. Production build passes.

- [x] Show an "Open" cursor when hovering the front project card.

The active card in the Projects deck uses a lime "Open ↗" pill as its native cursor (`public/assets/open-cursor.svg`, text drawn as Inter 500 outlines so it renders the same on every OS), centred on the pointer. Side cards keep the paw cursor, dragging shows `grabbing`, and touch screens are unaffected. Verified the computed cursors in Chromium at 1440×1000. Production build passes.
