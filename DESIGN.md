# Design

The visual language follows ThreeUI's **Exuvia**: a pale ruled stage, ink type, one lacquer red and glass controls. The structure comes from well-known developer portfolios:
- an interactive 3D hero beside the name;
- a sticky identity column beside a scrolling story, after Brittany Chiang;
- a hover-preview project index with one featured project, the Awwwards/Rauno pattern.

The old site (dock, clock, particles, marquees, rainbow buttons) is retired and kept only as an anti-reference.

## World
- **Hero**: the name, a one-line lede and CTAs sit on the left. The Three.js stack (`src/components/stack/scene.js`) is on the right: an exploded view of the work, with three dark rounded slabs labelled **Interface → API → Model**.
  - Each slab top is printed with line-work: a browser wireframe, FastAPI-style endpoint rows, and an attention grid with prompt tokens. A red point-cloud core hovers over the Model slab.
  - Requests (cool blue) fall through dashed lanes and responses (red) climb back. Each layer flashes as a packet passes.
  - **Light**: Overcast, Dusk and Night (a glass switch at the bottom of the hero) tween the backdrop, lights, reflections and shadow with GSAP. Night also flips the hero type to light and the nav to dark glass. The choice is remembered in localStorage.
  - HTML labels are projected beside each slab. They are hidden on phones, where the same list appears in the identity column.
- **Navigation**: fixed for the whole page: Home, About, Work, Contact. Light glass over a light hero, dark glass over Night and the sections. The active section is the last one past 40% of the viewport, and Contact wins at the bottom of the page.
- **Body**: a dark split grid. The left column (name, role, the three-layer legend, links) is sticky. About, Experience and Work scroll on the right. Contact runs full width below.
- **Colours**: ground `#100d10`, ink `#fff8ed`, mute `#c5b9b8`, hairlines `rgb(255 239 232 / .16)`. Lacquer `#fa4f43` is used only for marks, POST badges and responses.

## Stack hover
- Hovering a slab raycasts it: the slab lifts and slides out towards the viewer, its print brightens while the other two dim, a coloured point light follows the pointer across its surface, and its label steps forward while the others recede. Entering a slab sends a short burst of packets through that layer; the Model layer swells and spins the core. Clicking a slab sends a bigger burst through the whole stack. The hero's own words, links and buttons take priority over the slabs behind them.

## Cursor swarm
- **Cast**: eighteen Figma-style cursors with name tags, one per tool in the stack (React, FastAPI, Prompt, Next.js, Python, Tailwind, Node.js, Three.js, GSAP, MongoDB, TypeScript, Redux, Firebase, Express, Jest, shadcn/ui, LLM, JavaScript). Arrow, ⌥-duplicate, crosshair, pen and I-beam shapes are drawn for this site.
- **Intro** (a visitor's first visit only, or Replay / the Swarm button): the page blanks, rulers slide in, and the cursors circle the site mark before fanning out.
- **Build**: the engine reads the live page into a task list (boxes, text, images, one-side borders, repeated siblings) and the crew rebuilds the whole page top-down. Crosshair boxes show a gray placeholder and live W × H; images sweep in from the top; borders are drawn with the pen tool; text is typed with an I-beam, and big headings are typed at 18px then stepped up to size; repeated items are ⌥-dragged copies with red spacing; red guides are dragged to the column edges. Work unlocks as you scroll, more cursors join the faster you scroll, and anything scrolled past finishes at once. Element rects are read at most once per frame.
- **First visit only**: before first paint a boot script in `layout.js` checks `localStorage["swarm-visited"]`. On the first visit it records the visit, sets `html.swarm-build` (removed after 5s if the swarm never starts). While building, unbuilt elements carry `data-sw` and stay hidden until they get `data-sw-on`; state lives in data attributes because React rewrites `className`.
- **Tour**: on by default. The camera follows the work: it brings the next unstarted piece to a third of the way down and never scrolls a piece still being worked on above a quarter of the screen, and while touring the crew only starts work that is on screen. Scrolling yourself (wheel, keys, touch) takes the camera; the tour picks up again 2.5s after you stop, and trackpad jitter under 4px is ignored. Only the Tour button or **T** stops it for good.
- **Return visits**: the swarm stays closed and the page loads normally; the nav keeps a single Swarm button to watch the build again.
- **Controls**: Tour (**T**), speed 1×/1.5×/2×/3× (default 1.5×, keys **1 2 3**), Sound (**M**), Replay, and off. **Esc** skips the build. When done, the crew flocks to your cursor (orbit, separation, mouse avoidance).
- **Sound**: Web Audio only, D Dorian on a 92 BPM grid. Each placed element plays a note whose register comes from its size and whose step comes from its x position; typing ticks, presses click, the pen scratches with speed, headings rise as they grow. Scroll speed opens the pad's filter and adds wind. An arpeggio plays as the crew fans out, and a rolled Dm9 when the page is finished. On by default: the audio context is only created at the first click or key, since browsers block sound before that.
- **Scope**: desktop with a fine pointer, wider than 700px, and no reduced motion; otherwise the normal scroll reveals run.

## Type
- Display: **Unbounded** 200/300, tracking −0.02 to −0.03em. `em` drops to weight 200 in `#c7cece`.
- Body: **Geist** (local variable font). Labels are 0.75rem uppercase with 0.13em tracking.

## Components
- Section line (red diamond, label, aside)
- Identity column with the stack legend (`dl`)
- Prose
- Experience timeline row
- Featured project card
- Project index rows (year, name, kind, stack, arrow): the other rows dim on hover and a cursor-following preview appears. On phones each row shows an inline thumbnail.
- Viewer `dialog` (media and notes, previous/next, arrow keys)
- Contact block and footer signature

## Motion
GSAP throughout:
- **Assembly**: the slabs drop in with a stagger, the camera dollies in, and the gap settles.
- **Pointer**: tilt and parallax via `quickTo`.
- **Traffic**: packets on randomised `delayedCall`s.
- **Scroll**: a scrub opens the stack and turns it as the hero leaves.
- **Reveals**: masked heading lines and staggered fade-ups.
- **Hover preview**: follows the cursor via `quickTo`.

CSS handles the guide rules and the wordmark trace, which wait until the scene is ready. `prefers-reduced-motion` gets a still frame and no reveals. If WebGL fails, the hero falls back to a gradient and all the copy stays.

## Earlier 2D piece
The philosophy is in `docs/moult/philosophy.md`. `docs/moult/viewer.html` is a p5.js seed explorer built from the same engine by `node docs/moult/build-viewer.mjs`.
