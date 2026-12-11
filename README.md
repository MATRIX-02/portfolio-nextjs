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
| `src/components/SiteNav.jsx` | Fixed glass navigation (light on the cover, dark below) |
| `src/components/Reveals.jsx` | GSAP ScrollTrigger reveals |
| `src/components/WorkList.jsx` | Project index, hover preview and the viewer dialog |
| `docs/moult/` | The earlier 2D generative piece: philosophy, engine and a p5.js seed explorer |

After changing the engine, regenerate the explorer with `node docs/moult/build-viewer.mjs`.

See `PRODUCT.md` for product truth and `DESIGN.md` for the design system.
