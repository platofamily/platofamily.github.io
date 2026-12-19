import type { APIRoute } from 'astro';
import { searchIndex } from '../data/search';
import { philosophy } from '../data/philosophy';
import { about } from '../data/about';
import { work } from '../data/work';
import { archive } from '../data/archive';
import { activities, followCards, generations } from '../data/content';

function collect(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') {
    const t = value.trim();
    if (t.length > 1) out.push(t);
  } else if (Array.isArray(value)) {
    value.forEach((v) => collect(v, out));
  } else if (value && typeof value === 'object') {
    Object.values(value as Record<string, unknown>).forEach((v) => collect(v, out));
  }
  return out;
}

const body = (v: unknown) => collect(v).join(' ').slice(0, 1400);

const workSection = (id: string) => work.sections.find((s) => (s as { id: string }).id === id);

const bodies: Record<string, string> = {
  '/': body({ followCards }),
  '/philosophy': body(philosophy),
  '/philosophy/general': body(philosophy.sections[0]),
  '/philosophy/science': body(philosophy.sections[1]),
  '/philosophy/politics': body(philosophy.sections[2]),
  '/about': body(about),
  '/work': body(work),
  '/work#activities': body(activities),
  '/work/seminars': body(workSection('seminars')),
  '/work/workshops': body(workSection('workshops')),
  '/work/union': body(workSection('union')),
  '/work/trips': body(workSection('trips')),
  '/work/events': body(workSection('events')),
  '/work/iftar': body(workSection('iftar')),
  '/archive': body(archive),
  '/archive#timeline': body(generations),
  '/archive/identity': body(archive.identity),
  '/archive/impact': body(archive.impact),
};

export const GET: APIRoute = () =>
  new Response(
    JSON.stringify(
      searchIndex.map((item) => ({
        t: item.t,
        s: item.s,
        h: item.h,
        b: bodies[item.h] || bodies[item.h.split('#')[0]] || '',
      })),
    ),
    { headers: { 'content-type': 'application/json; charset=utf-8' } },
  );
