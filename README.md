# Backend Developer Portfolio

A plain HTML/CSS/JS portfolio site. No build step, no framework, no dependencies —
open it and it works.

## Run it

Double-click `index.html`, or for the best experience serve it locally:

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
  variables.css         Design tokens (color, type, spacing)
  base.css              Global typography, buttons, layout primitives
  layout.css            Section-level layout (grids, header, hero)
  components.css         Cards, badges, status terminal, tags, nav
  animations.css          Reveal-on-scroll states, reduced-motion overrides
  responsive.css          Mobile/tablet breakpoints
js/
  scrollProgress.js       Fills the top progress bar as you scroll the page
  revealOnScroll.js        Fades/slides sections in as they enter the viewport
  navActive.js             Tracks the active section and slides the nav underline to it
  typewriter.js            Types/deletes the rotating hero tagline
  statusTerminal.js         Jitters the hero "status.sh" widget's live-looking metrics
  heroTilt.js               Subtle cursor tilt on the hero status card
  main.js                   Mobile nav toggle, footer year, header scroll state
assets/
  favicon.svg
```

Every JS file is self-contained and only touches its own piece of the page —
delete or rework any single effect without touching the others. Everything
is vanilla JS/CSS, no CDN dependency, so nothing breaks offline.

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

- Top progress bar that fills as you scroll the page
- Nav underline that slides to whichever section is active (scroll-driven,
  via IntersectionObserver)
- Typewriter effect cycling through a few taglines in the hero
- The hero "status.sh" card updates its latency numbers and requests/sec
  every couple of seconds, and a subtle cursor-tilt on that card
- Sections and cards fade/slide in as they scroll into view, with a light
  stagger across siblings
- All of it respects `prefers-reduced-motion` — animations settle to their
  end state instantly for anyone with that preference on

No `.git` folder is included — this is just the file tree, ready for you to
`git init` yourself.
