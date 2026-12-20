// فهرس الصور والفيديوهات: بيتولد وقت البيلد عشان لوحة الإدارة تعرض الصور وتختار منها.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve('public/assets');
const OUT = path.resolve('dist/data/assets-index.json');
const EXT = new Set(['.webp', '.jpg', '.jpeg', '.png', '.avif', '.gif', '.svg', '.mp4', '.webm', '.mov']);

const out = [];
const walk = (dir, rel = '') => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const r = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) walk(path.join(dir, entry.name), r);
    else if (EXT.has(path.extname(entry.name).toLowerCase())) out.push(r);
  }
};
if (fs.existsSync(ROOT)) walk(ROOT);
out.sort((a, b) => a.localeCompare(b));
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(out));
console.log(`assets-index: ${out.length} ملف`);
