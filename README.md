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

Content lives in `public/content.json` and is edited through `/admin/` on the
live site. The admin page pushes `content.json` (and any uploaded media) to this
repository with a fine-grained token that has `Contents: Read and write` on this
repository only. The token is stored in the editor's own browser.

## Layout

- `src/pages` — one entry per page
- `src/components` — shared UI
- `src/data` — page content and media manifests
- `public/assets` — images, video, fonts, logo
- `public/content.json` — editable text overrides
