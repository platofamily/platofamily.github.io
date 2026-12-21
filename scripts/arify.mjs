// توحيد الأرقام: عربي-هندي في كل نص ظاهر في الصفحات العامة.
// بيشتغل على HTML المبني بعد البيلد، على عُقد النص بس — مش على السمات ولا السكربتات.
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');
const AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
const PHONE = '+20 127 457 4555'; // رقم بيتطلب: يفضل لاتيني

const arify = (t) => {
  // نحمي أي رقم طويل فيه مسافات (رقم تليفون بيتطلب) قبل التحويل
  const held = [];
  let s = t.replace(/\+?\d[\d\s\u00a0-]{9,}\d/g, (m) => {
    held.push(m);
    return `\uE000${String.fromCharCode(0xe100 + held.length - 1)}\uE001`;
  });
  s = s.replace(/[0-9]/g, (d) => AR[+d]);
  return s.replace(/\uE000([\uE100-\uE1FF])\uE001/g, (_, c) => held[c.charCodeAt(0) - 0xe100]);
};

const TOK = /<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]*>|[^<]+/gi;

// النص المعلَّم lang="en" بيفضل زي ما هو: زي «الرقم في الشهادة» في جدول التقديرات،
// الرقم مكتوب في الشهادة نفسها باللاتيني، وبالأرقام العربي-هندية بيبقى نقط مش رقم.
const HOLD = /<([a-z][a-z0-9]*)[^>]*(?:\blang="en"|\bdata-digits="latin")[^>]*>[\s\S]*?<\/\1>/gi;

const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.html')) run(p);
  }
};

let changed = 0;
const run = (file) => {
  const rel = path.relative(DIST, file);
  if (rel.startsWith('admin') || rel.startsWith('preview')) return; // شاشة تشغيل
  const html = fs.readFileSync(file, 'utf8');
  const held = [];
  const kept = html.replace(HOLD, (m) => {
    held.push(m);
    return `\uE002${String.fromCharCode(0xe300 + held.length - 1)}\uE003`;
  });
  const out = kept
    .replace(TOK, (m) => (m.startsWith('<') ? m : arify(m)))
    .replace(/\uE002([\uE300-\uE3FF])\uE003/g, (_, c) => held[c.charCodeAt(0) - 0xe300]);
  if (out !== html) {
    fs.writeFileSync(file, out);
    changed++;
  }
};

if (fs.existsSync(DIST)) walk(DIST);
console.log(`arify: ${changed} page(s) converted`);
