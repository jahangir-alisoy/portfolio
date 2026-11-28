# Backend Developer Portfolio

A plain HTML/CSS/JS portfolio site. No build step, no framework, no dependencies —
open it and it works.

## Run it

Serve it locally (the 3D hero uses ES modules, which browsers block when
`index.html` is opened straight from disk):

```
npx serve .
```

or

```
python3 -m http.server 8000
```

then open `http://localhost:8000` (or whatever port your tool prints).

## Structure

```
index.html            All page content and section markup
css/
  reset.css            Minimal modern CSS reset
  variables.css         Design tokens for the dark and light themes (color, depth, 3D scene)
  base.css              Global typography, buttons, layout primitives
  layout.css            Section-level layout (grids, header, hero)
  components.css         Cards, chips, timeline, galleries, glass surfaces, 3D tilt
  animations.css          Reveal-on-scroll states, theme cross-fade, reduced-motion overrides
  responsive.css          Mobile/tablet breakpoints
js/
  themeInit.js            Applies the saved or system theme before first paint
  themeToggle.js          Dark/light switch, remembers the choice in localStorage
  scrollProgress.js       Fills the top progress bar as you scroll the page
  revealOnScroll.js        Fades/slides sections in as they enter the viewport
  navActive.js             Tracks the active section and springs the liquid glass nav pill to it; drag the pill across tabs to pick one
  typewriter.js            Types/deletes the rotating hero tagline
  tilt.js                  Subtle cursor tilt and glare on cards marked with data-tilt
  backToTop.js             Floating back-to-top button
  projectGallery.js        Project screenshot carousel
  showcaseGallery.js       Honors photo showcase with full-screen lightbox; an image's data-full, if set, is what the lightbox shows instead
  main.js                  Mobile nav toggle, footer year, header scroll state
  scene/                   Three.js hero scene (ES modules)
    heroScene.js            Wires everything together, pauses when off-screen or hidden
    stage.js                Renderer, camera, lights and soft floor shadows
    serviceMesh.js          The service cluster: core, nodes, links and travelling packets
    sceneLabels.js          Keeps the HTML tech labels pinned to their 3D nodes
    scenePalette.js         Reads scene colors from CSS tokens, cross-fades on theme change
    pointerParallax.js      Gentle pointer-driven parallax
    animationLoop.js        requestAnimationFrame loop
    frameBudget.js          Falls back to a still frame on devices that cannot keep up
  vendor/three/            Three.js r186 (MIT), served locally
assets/
  favicon.svg, photos, project screenshots, resume.pdf
  teknofest.pdf            Source of teknofest-certificate.jpg (the certificate, cropped) and teknofest-certificate-full.jpg (the whole page)
cv/
  resume.html              Resume source; `npm run cv` rebuilds assets/resume.pdf from it
  fonts/                   Gelasio (SIL OFL), embedded in the PDF
```

Every JS file is self-contained and only touches its own piece of the page —
delete or rework any single effect without touching the others. Three.js is
vendored under `js/vendor/three`, so the site has no JS CDN dependency.

## Personalize this

Per your instructions, this pass is about design, layout and motion — content
is intentionally left as bracketed placeholders (search `index.html` for `[`)
for you to fill in:

- [ ] `[Your Name]` — hero heading, `<title>`, footer, resume filename
- [ ] Hero description paragraph
- [ ] About bio paragraphs
- [ ] Education entry (degree, institution, dates, bullet, tags)
- [ ] Experience entry (title, company, dates, bullet, tags) — duplicate the
      `.entry-card` block if you have more than one of either
- [ ] The second Projects card — it's an empty template (dashed border) with
      the same structure as the Shopery card; fill in your own project or
      delete the `<article class="project-card project-card--empty">` block
      if you'd rather have just one
- [ ] Add your own `assets/resume.pdf` — the "Download Resume" / "View
      Resume" buttons (hero + Experience section) already point at
      `assets/resume.pdf`, it just doesn't exist yet
- [ ] Swap the dashed "Add your photo" box in About for a real `<img>`
- [ ] Confirm the GitHub/LinkedIn links in Contact and on the Shopery card

Already filled in with real, verifiable content: the Shopery project card
(pulled from the actual `shopery-core-ms` repo — controllers, entities, and
`build.gradle`), the six proficiency cards in About, and the contact email.

## What's animated

- A Three.js hero scene: a slowly rotating cluster of service blocks around a
  core, linked by lines with small packets travelling along them, soft floor
  shadows, and pointer parallax. It pauses when scrolled off-screen or when the
  tab is hidden, and settles into a still frame on slow devices
- Dark and light themes with a smooth cross-fade, including the 3D scene;
  defaults to the system preference until a choice is saved
- Cards with layered depth that tilt slightly toward the cursor
- Top progress bar, sliding nav pill, typewriter tagline, scroll reveals
- All of it respects `prefers-reduced-motion` — animations settle to their
  end state and the 3D scene renders a single still frame

No `.git` folder is included — this is just the file tree, ready for you to
`git init` yourself.
