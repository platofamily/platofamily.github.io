# PLATO — website

الموقع الرسمي لأسرة PLATO — أسرة قسم الفلسفة، كلية الآداب، جامعة الإسكندرية.

The site is built with Astro and published to GitHub Pages by
`.github/workflows/deploy.yml` on every push to `main`. `dist/` is not committed: it
is whatever `npm run build` last produced on your machine, so treat it as build
output, not as a copy of the live site.

## Build and run locally

```bash
npm ci
npm run dev      # local server, http://localhost:4321/
npm run build    # static output in dist/
npm run preview  # serve the built output
```

Node 22. Nothing else is needed; there is no database and no server.

## The admin

The editor is at `/admin/` on the live site. Text lives in `public/data/site.json`,
and the admin page writes `site.json` and any uploaded media straight to this
repository with a fine-grained GitHub token that has `Contents: Read and write` on
this repository only; the site then rebuilds. The token is kept in the editor's own
browser, never in this repository. The password gate on `/admin/` is a browser-side
curtain: it hides the editor, it does not protect the site. What protects publishing
is the token. The admin's export button saves `plato-content-backup.json`, and the
import button reads it back as a preview. To change the password, replace the hash in
`public/data/admin-auth.json`; the password itself is never stored anywhere.

## What is hand-written and what is generated

Hand-written:

- `src/pages`, `src/components`, `src/layouts`, `src/styles`, `src/data` — the site itself
- `public/assets` — images, video, fonts, logo
- `public/data/site.json`, `pages.json`, `albums.json`, `team.json`, `admin-auth.json` — the content
- `scripts/arify.mjs`, `scripts/assets-index.mjs`
- `DESIGN.md` — the design identity: fonts, palette, the gold rule, spacing

Generated, safe to delete and rebuild:

- `dist/` — the built site, including `dist/data/assets-index.json` (the asset manifest,
  written by `scripts/assets-index.mjs`)
- `.astro/` — Astro's cache

`node_modules/` and `.astro/` are not part of this delivery.

## Layout

- `src/pages` — one entry per page
- `src/components` — shared UI
- `src/data` — page structure and media
- `public/assets` — media
- `public/data` — content the admin edits
- `scripts` — build steps: Arabic-numeral conversion of the built pages, and the asset index
