import type { APIRoute } from 'astro';
import fs from 'node:fs';
import path from 'node:path';
import { searchIndex } from '../data/search';
import { philosophy } from '../data/philosophy';
import { about } from '../data/about';
import { work } from '../data/work';
import { archive } from '../data/archive';
import { activities, followCards, generations } from '../data/content';
import { loadAlbums } from '../data/albums';
import { matcherCopy, gradesCopy, mediaCopy, joinCopy, contactCopy, applyCopy, numbersCopy } from '../data/search-copy';

/* المفاتيح دي مش كلام بيتقري: مسارات وألوان وأنواع وأرقام. بتتشال من نص البحث. */
const STRUCTURAL = new Set([
  'id', 'href', 'src', 'thumb', 'poster', 'tone', 'color', 'colour', 'kind', 'type',
  'slug', 'icon', 'hash', 'url', 'image', 'video', 'count', 'w', 'h', 'year',
  'yearFrom', 'yearTo', 'date', 'theme', 'mode', 'class', 'key',
]);

/* توكِن لاتيني بحت زي مسار أو اسم لون أو معرّف: مش جملة، فمش بيدخل البحث */
const TOKEN = /^[a-z0-9#\-_.\/]+$/i;

/* على الموقع مفيش أرقام لاتينية، فمفيش أرقام لاتينية في نص البحث كمان */
const HAS_LATIN_DIGIT = /[0-9]/;

function collect(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') {
    const t = value.trim();
    if (t.length > 1 && !HAS_LATIN_DIGIT.test(t) && !(TOKEN.test(t) && !/[A-Z]/.test(t))) out.push(t);
  } else if (Array.isArray(value)) {
    value.forEach((v) => collect(v, out));
  } else if (value && typeof value === 'object') {
    Object.entries(value as Record<string, unknown>).forEach(([k, v]) => {
      if (!STRUCTURAL.has(k)) collect(v, out);
    });
  }
  return out;
}

const body = (v: unknown) => collect(v).join(' ').slice(0, 1400);

const workSection = (id: string) => work.sections.find((s) => (s as { id: string }).id === id);

/* كل مدخل بياخد نصه هو بس. المدخل العام للصفحة مكانه النص اللي فوق الأقسام،
   ومش بينسخ نص الأقسام، وإلا المدخل العام والمدخل المرساة يطلعوا بنفس المقتطف. */
const pageLevel = (o: Record<string, unknown>, children: string[]) =>
  Object.fromEntries(Object.entries(o).filter(([k]) => !children.includes(k)));

const bodies: Record<string, string> = {
  '/': body({ followCards }),
  '/philosophy': body({ introTitle: philosophy.introTitle }),
  '/philosophy#general': body(philosophy.sections[0]),
  '/philosophy#science': body(philosophy.sections[1]),
  '/philosophy#politics': body(philosophy.sections[2]),
  '/philosophy#nature': body({ line: philosophy.introLine }),
  '/philosophy#system': body({ note: philosophy.note }),
  '/about': body(pageLevel(about, ['sections'])),
  '/about#name': body(about.sections[0]),
  '/about#who': body(about.sections[1]),
  '/about#system': body(about.sections[2]),
  '/about#ambition': body(about.sections[3]),
  '/about#promise': body(about.sections[4]),
  '/work': body({ intro: work.intro }),
  '/work#activities': body(activities),
  '/work#seminars': body(workSection('seminars')),
  '/work#workshops': body(workSection('workshops')),
  '/work#union': body(workSection('union')),
  '/work#trips': body(workSection('trips')),
  '/work#events': body(workSection('events')),
  '/work#iftar': body(workSection('iftar')),
  '/archive': body(pageLevel(archive, ['identity', 'impact'])),
  '/archive#shelf': body(archive.leadership),
  '/archive#timeline': body(generations),
  '/archive#identity': body(archive.identity),
  '/archive#impact': body(archive.impact),
  /* نص المكوّنات: منسوخ حرفيًا من مكانه في المكوّن */
  '/philosophy#matcher': matcherCopy.join(' '),
  '/philosophy#grades': gradesCopy.join(' '),
  '/archive/media': mediaCopy.join(' '),
  '/join': joinCopy.join(' '),
  '/join/contact': contactCopy.join(' '),
  '/apply': applyCopy.join(' '),
  '/#numbers': numbersCopy.join(' '),
  /* صفوف الأجيال والألبومات والفيديوهات: نص كل مدخل من صفّه هو */
  ...Object.fromEntries(generations.map((g, i) => [`gen:${i}`, body(g)])),
  ...Object.fromEntries(loadAlbums().map((a) => [`alb:${a.id}`, body(a)])),
  ...Object.fromEntries(
    loadAlbums().flatMap((a) => (a.videos || []).map((v, j) => [`vid:${a.id}:${j}`, body(v)] as const)),
  ),
};

/* تعديلات النصوص اللي بتتنشر من لوحة الإدارة بتتطبق في المتصفح، والفهرس بيتولد
   من الأصل — فبيفضل يدوّر على الكلمة اللي اتشالت. هنا بنعمل العكس: بنشيل النص
   القديم ونحط الجديد، عشان البحث يلاقي اللي على الصفحة مش اللي كان. */
type Overrides = { pageText: Record<string, Record<string, string>>; pageTextOld: Record<string, Record<string, string>> };

const readOverrides = (): Overrides => {
  try {
    const file = path.join(process.cwd(), 'public', 'data', 'site.json');
    const data = JSON.parse(fs.readFileSync(file, 'utf8')) as Record<string, any>;
    const pageText: Record<string, Record<string, string>> = { ...(data.pageText || {}) };
    /* المفاتيح القديمة شكلها «/صفحة|مفتاح» — بنفكّها لنفس الشكل. */
    Object.keys(data.text || {}).forEach((key) => {
      const bar = key.indexOf('|');
      if (bar <= 0) return;
      const page = key.slice(0, bar);
      const field = key.slice(bar + 1);
      if (!page.startsWith('/') && !page.startsWith('*')) return;
      pageText[page] = { ...(pageText[page] || {}), [field]: data.text[key] };
    });
    return { pageText, pageTextOld: data.pageTextOld || {} };
  } catch {
    return { pageText: {}, pageTextOld: {} };
  }
};

const pageOfKey = (key: string) => {
  const bare = key.split('#')[0] || '/';
  return bare === '/' ? '/' : bare.replace(/\/$/, '');
};

const applyOverrides = (body: string, page: string, ov: Overrides) => {
  let out = body;
  for (const pageKey of [page, `${page}/`, page === '/' ? '/' : page]) {
    const fields = ov.pageText[pageKey];
    const olds = ov.pageTextOld[pageKey];
    if (!fields) continue;
    Object.keys(fields).forEach((field) => {
      const next = (fields[field] || '').trim();
      const prev = olds ? (olds[field] || '').trim() : '';
      if (!next || !prev || prev === next) return;
      out = out.split(prev).join(next);
    });
  }
  return out;
};

export const GET: APIRoute = () =>
  new Response(
    JSON.stringify(
      (() => {
        const ov = readOverrides();
        return searchIndex.map((item) => {
          const key = item.k || item.h;
          const raw = bodies[key] || bodies[item.h] || '';
          return { t: item.t, s: item.s, h: item.h, b: applyOverrides(raw, pageOfKey(key), ov) };
        });
      })(),
    ),
    { headers: { 'content-type': 'application/json; charset=utf-8' } },
  );
