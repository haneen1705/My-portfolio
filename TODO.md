# Current outcomes

- [x] The hero section is full-height on mobile screens without the reported lagging behavior. Keep the scroll animation; fix its behavior rather than disabling it. Preserve the desktop animation, reduced-motion support and the site-wide pause control.

Implemented native scroll-driven parallax with lighter, stable mobile travel and a compositor-ready transform. Typecheck and production build pass. Verified forward and reverse scrolling at 360×640, 390×844, 412×915, 430×932, 844×390 and 1440×900, including stable hero height, preserved desktop travel, no horizontal overflow, reduced-motion support and the pause control.

- [x] Make the `[/projects]` tag match the attached About-tag reference using Inter, while preserving the main Projects heading.

Section tags explicitly use the locally loaded Inter family, avoiding inheritance from display-font headings. Verified Projects and About tags share the same regular weight, gray color and letter spacing at mobile and desktop sizes. The main Projects heading retains Newake. Typecheck and production build pass.

- [x] Center the Projects carousel's previous/next arrows and pagination beneath the cards on mobile and desktop, without an off-center pause button or phone-only horizontal offset.

Removed the phone-only left shift and positioned the desktop pause control outside the centered navigation group's layout. Verified exact arrow and pagination centering at 360px, 390px, 900px and 1440px viewport widths, plus working previous/next navigation and desktop pause. Typecheck and production build pass.

- [x] Remove the duplicate Projects link from desktop and mobile navigation, leaving Work and the remaining links unchanged. Keep the Projects section itself.

Verified desktop navigation is About / Work / Contact and the mobile menu is Home / Work / About / Contact. Work still links to `/work`, and the Projects carousel remains on the homepage. Typecheck and production build pass.

- [x] Add raindrops to the hero that look like they're landing on the visitor's screen: a light drizzle of clear water, mostly small beads with a few bigger drops mixed in.

A canvas over the hero photo (below the heading) lands a drop every couple of seconds. Each hit is animated as a splash on the screen: the drop flattens and wobbles back, a shock ring races out and a crown of droplets sprays across the glass, then settles as tiny beads. Each drop refracts a blurred, upside-down patch of the photo; small drops bead and evaporate, bigger ones slide down in stop-start runs, leave droplets behind and absorb drops in their path. Verified at 1440×900 and iPhone 13: the Pause motion control freezes the drops and Resume restarts them, reduced motion shows a still, rain-beaded window, and the loop stops when the hero is off screen or the tab is hidden. Typecheck and production build pass.
