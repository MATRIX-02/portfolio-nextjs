# Mayank Singh, portfolio

Next.js 14, statically exported and deployed to GitHub Pages by `.github/workflows/nextjs.yml` on every push to `master`.

One set of dots draws every picture on the page. It starts as a portrait and rearranges into each project as you scroll. See `DESIGN.md` for the idea and `PRODUCT.md` for what the site may claim.

## Develop

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static export to ./out
npm run resume   # after a build: prints /resume to public/Mayank-Singh-Resume.pdf
```

`npm run resume` needs Playwright with Chromium: `npm i --no-save playwright && npx playwright install chromium`.

## Change something

| To change | Edit |
| --- | --- |
| Any fact, project, job or skill | `src/data/site.js`, then rebuild the resume PDF and commit it |
| A project's screenshot | Add it to `src/assets/shots` and set `shot`, `shotAlt` and `shotNote` on the project |
| The guide cursor's notes | `guide` and `shotGuide` in `src/data/site.js`; the hero's and contact's are in `src/app/page.js` |
| Colours and layout | `src/app/globals.css` |
| What the dots draw | `src/components/dots/shapes.js` |

`docs/moult/` is an earlier 2D generative piece, kept for reference.
