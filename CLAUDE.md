# LAARKO website

- Read `README.md` for structure and publishing, and `docs/design-brief.md` before any visual change.
- Publish (`npm run deploy`) only when the owner explicitly asks for it. Commit the source to `main` first, so `main` always matches the live site.
- Never edit the `gh-pages` branch directly.
- After publishing, remind the owner to purge the Cloudflare cache, then check that laarko.com serves the new `assets/index-*.js`.
- Run `npm run check` before committing.
- Transition clips must have a width and height divisible by 16 (padding otherwise shows as a dark bar on some laptops), and their first and last frames must line up exactly with the still images.
