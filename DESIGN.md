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
