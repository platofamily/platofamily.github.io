import type { APIRoute } from 'astro';
import { site, BASE } from '../data/site';

const paths = [
  '',
  'philosophy/',
  'about/',
  'work/',
  'archive/',
  'archive/media/',
  'join/',
  'join/contact/',
  'apply/',
];

export const GET: APIRoute = () => {
  const body = paths
    .map((p) => `  <url><loc>${site}${BASE}${p}</loc><changefreq>monthly</changefreq></url>`)
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
