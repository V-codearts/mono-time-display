# LAARKO

The website at [laarko.com](https://laarko.com). React, TypeScript, Vite and Tailwind.

```
npm install       # once
npm run dev       # local preview at http://localhost:8080
npm run check     # type check and lint
npm run deploy    # check, build and publish to laarko.com
```

## How it is published

- `main` holds the source code. Edit this.
- `gh-pages` holds the built website, which GitHub Pages serves. Never edit it by hand: the next publish overwrites it.
- `npm run deploy` builds the site and pushes the result to `gh-pages`. `public/CNAME` keeps the laarko.com domain attached.
- Cloudflare sits in front and keeps its own copy of the pages. After publishing, purge its cache (Caching > Configuration > Purge Everything) or visitors keep seeing the old version.

## Where things are

- `src/data/archive-items.ts`: what the ARCHIVE page shows
- `src/data/featured-items.ts`: items for the FEATURED page, not shown yet
- `src/components/Hud.tsx`: menu and theme dot
- `src/components/Gallery.tsx`, `ImageViewer.tsx`, `InfoPanel.tsx`: item list, item view, info rows
- `docs/design-brief.md`: the design rules
