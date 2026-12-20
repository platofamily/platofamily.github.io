# PLATO — website

الموقع الرسمي لأسرة PLATO — أسرة قسم الفلسفة، كلية الآداب، جامعة الإسكندرية.

The site is built with Astro and deployed to GitHub Pages by the workflow in
`.github/workflows/deploy.yml` on every push to `main`.

## Local

```bash
npm ci
npm run dev      # http://localhost:4321/website/
npm run build    # static output in dist/
```

## Editing content

Content lives in `public/data/site.json` and is edited through `/admin/` on the
live site. That file is the only place text lives: the admin page pushes
`site.json` (and any uploaded media) to this repository with a fine-grained token
that has `Contents: Read and write` on this repository only, and the site rebuilds
from it. The token is stored in the editor's own browser. The gate on `/admin/` is a
browser-side curtain: it hides the editor, it does not protect the site. What
protects publishing is the GitHub token; nothing on the site changes without it. The admin's export
button saves a backup of what it publishes (`plato-content-backup.json`), and the
import button reads that same file back as a preview.

## Layout

- `src/pages` — one entry per page
- `src/components` — shared UI
- `src/data` — page content and media manifests
- `public/assets` — images, video, fonts, logo
- `public/data/site.json` — the one place the site's text lives
