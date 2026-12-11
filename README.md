# Mayank Singh — Portfolio

A one-page portfolio in Next.js 14, statically exported and deployed to GitHub Pages by `.github/workflows/nextjs.yml` on every push to `master`.

The hero is a live Three.js scene driven by GSAP: an exploded view of the stack Mayank builds, **Interface → API → Model**. Requests fall through the layers and responses climb back, under Overcast, Dusk or Night light. Below it, a sticky identity column sits beside About, Experience and Work, and a project index shows a cursor-following preview. The navigation stays fixed at the top of the page.

## Develop

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # static export to ./out
```

## Where things live

| Path | What |
| --- | --- |
| `src/data/projects.js` | Profile, stack layers, about, experience, featured project and projects. Edit content here. |
| `src/app/page.js` | Page sections |
| `src/app/globals.css` | The whole visual system (tokens, sections, responsive) |
| `src/components/Hero.jsx` | Hero: name, lede, CTAs, guides, loader, light switcher, projected layer labels |
| `src/components/stack/scene.js` | The Three.js stack and its GSAP choreography |
| `src/components/swarm/` | Cursor swarm: engine (build tasks, flocking), Web Audio soundtrack, overlay and nav controls |
| `src/components/SiteNav.jsx` | Fixed glass navigation (light on the cover, dark below) |
| `src/components/Reveals.jsx` | GSAP ScrollTrigger reveals |
| `src/components/WorkList.jsx` | Project index, hover preview and the viewer dialog |
| `docs/moult/` | The earlier 2D generative piece: philosophy, engine and a p5.js seed explorer |

After changing the engine, regenerate the explorer with `node docs/moult/build-viewer.mjs`.

On desktop, a visitor's first visit starts blank: a swarm of named cursors (one per tool in the stack) rebuilds the whole page as you scroll, with boxes, typing, pen lines, duplicates and guides, then flocks around your cursor. A tour scrolls along with the crew at 1.5× (on by default); later visits skip the swarm, and speed, sound, replay and off sit in the nav. It has its own synthesised soundtrack (on by default, starting at your first click or key; M toggles it) that follows the build and your scroll speed. The idea comes from [Swarm Rebuild](https://github.com/DhvanilPatel/swarm-cursors) and Joel Califa's [Swarm](https://califa.github.io/swarm-site/); the code here is written from scratch.

See `PRODUCT.md` for product truth and `DESIGN.md` for the design system.
