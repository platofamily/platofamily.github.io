import type { APIRoute } from 'astro';
import { searchIndex } from '../data/search';
import { philosophy } from '../data/philosophy';
import { about } from '../data/about';
import { work } from '../data/work';
import { archive } from '../data/archive';
import { activities, followCards, generations } from '../data/content';
import { albums, videos } from '../data/media';

/* المفاتيح دي مش كلام بيتقري: مسارات وألوان وأنواع وأرقام. بتتشال من نص البحث. */
const STRUCTURAL = new Set([
  'id', 'href', 'src', 'thumb', 'poster', 'tone', 'color', 'colour', 'kind', 'type',
  'slug', 'icon', 'hash', 'url', 'image', 'video', 'count', 'w', 'h', 'year',
  'yearFrom', 'yearTo', 'date', 'theme', 'mode', 'class', 'key',
]);

/* توكِن لاتيني بحت زي مسار أو اسم لون أو معرّف: مش جملة، فمش بيدخل البحث */
const TOKEN = /^[a-z0-9#\-_.\/]+$/i;

function collect(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') {
    const t = value.trim();
    if (t.length > 1 && !(TOKEN.test(t) && !/[A-Z]/.test(t))) out.push(t);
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
  /* صفوف الأجيال والألبومات والفيديوهات: نص كل مدخل من صفّه هو */
  ...Object.fromEntries(generations.map((g, i) => [`gen:${i}`, body(g)])),
  ...Object.fromEntries(albums.map((a, i) => [`alb:${i}`, body(a)])),
  ...Object.fromEntries(videos.map((v, i) => [`vid:${i}`, body(v)])),
};

export const GET: APIRoute = () =>
  new Response(
    JSON.stringify(
      searchIndex.map((item) => ({
        t: item.t,
        s: item.s,
        h: item.h,
        b: bodies[item.k || item.h] || bodies[item.h] || '',
      })),
    ),
    { headers: { 'content-type': 'application/json; charset=utf-8' } },
  );
