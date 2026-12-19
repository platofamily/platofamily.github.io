import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://platofamily.github.io',
  base: '/website',
  build: { format: 'directory' },
});
