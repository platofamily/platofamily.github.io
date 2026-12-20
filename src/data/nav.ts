// خريطة التنقل: عناوين الصفحات، مسار كل صفحة، تابات القسم، وترتيب «الصفحة اللي بعدها».
import { pageName, sectionMenuLabel } from './copy';
import { navSections } from './site';
export type PageInfo = { title: string; section?: string; sectionHref?: string };

export const pages: Record<string, PageInfo> = {
  '/': { title: 'الرئيسية' },
  '/philosophy': { title: 'قسم الفلسفة', section: 'قسم الفلسفة', sectionHref: '/philosophy' },
  '/about': { title: 'احنا مين' },
  '/work': { title: 'بنعمل ايه', section: 'بنعمل ايه', sectionHref: '/work' },
  '/archive': { title: 'أرشيف PLATO', section: 'أرشيف PLATO', sectionHref: '/archive' },
  '/archive/media': { title: 'ميديا PLATO', section: 'أرشيف PLATO', sectionHref: '/archive' },
  '/join': { title: 'خليك معانا', section: 'خليك معانا', sectionHref: '/join' },
  '/join/contact': { title: 'تواصل مع مقرر الأسرة', section: 'خليك معانا', sectionHref: '/join' },
  '/apply': { title: 'التقديمات' },
  '/404': { title: 'الصفحة مش موجودة' },
};

export type Tab = { label: string; href: string };

export const sectionTabs: Record<string, Tab[]> = {
  '/archive': [
    { label: pageName('/archive', 'أرشيف PLATO'), href: '/archive' },
    { label: pageName('/archive/media', 'ميديا PLATO'), href: '/archive/media' },
  ],
  '/join': [
    { label: pageName('/join', 'خليك معانا'), href: '/join' },
    { label: pageName('/join/contact', 'تواصل مع مقرر الأسرة'), href: '/join/contact' },
  ],
};

export const order: string[] = [
  '/',
  '/philosophy',
  '/about',
  '/work',
  '/archive',
  '/archive/media',
  '/join',
  '/join/contact',
  '/apply',
];

export function cleanPath(pathname: string, base: string) {
  let p = pathname.startsWith(base) ? pathname.slice(base.length) : pathname;
  if (!p.startsWith('/')) p = `/${p}`;
  p = p.replace(/\/index\.html$/, '/');
  if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
  return p || '/';
}

export function crumbsFor(path: string) {
  const info = pages[path];
  const list: Tab[] = [{ label: 'الرئيسية', href: '/' }];
  if (!info || path === '/' || path === '/404') return path === '/' ? [] : list;
  if (info.section && info.sectionHref && info.sectionHref !== path) {
    list.push({ label: pageName(info.sectionHref, info.section), href: info.sectionHref });
  }
  list.push({ label: pageName(path, info.title), href: path });
  return list;
}

export function tabsFor(path: string): Tab[] {
  for (const root of Object.keys(sectionTabs)) {
    if (path === root || path.startsWith(`${root}/`)) return sectionTabs[root];
  }
  return [];
}

export function nextFor(path: string): Tab | null {
  const i = order.indexOf(path);
  if (i < 0 || i >= order.length - 1) return null;
  const next = order[i + 1];
  const info = pages[next];
  if (!info) return null;
  return { label: pageName(next, info.title), href: next };
}

export function prevFor(path: string): Tab | null {
  const i = order.indexOf(path);
  if (i <= 0) return null;
  const prev = order[i - 1];
  const info = pages[prev];
  if (!info) return null;
  return { label: pageName(prev, info.title), href: prev };
}

/* ------------------------------------------------------------------
   ترتيب واحد للتنقل: نفس ترتيب القائمة الجانبية بالحرف.
   جذر كل قسم بييجي الأول، وبعده أجزاؤه بترتيب القائمة، والروابط
   اللي بتطلع بره الموقع مش داخلة في الترتيب.
   ------------------------------------------------------------------ */
export type SeqEntry = { key: string; href: string; label: string; path: string; hash: string };

const buildSequence = (): SeqEntry[] => {
  const raw: { href: string; label: string }[] = [{ href: '/', label: pageName('/', 'الرئيسية') }];
  for (const section of navSections) {
    if (!section.href.includes('#')) raw.push({ href: section.href, label: pageName(section.href, section.label) });
    for (const child of section.children) {
      if (child.href.startsWith('http')) continue;
      raw.push({ href: child.href, label: sectionMenuLabel(child.href, child.label) });
    }
  }
  const byPath = new Map<string, { href: string; label: string }[]>();
  const pathOrder: string[] = [];
  const seen = new Set<string>();
  for (const entry of raw) {
    const path = entry.href.split('#')[0] || '/';
    if (!byPath.has(path)) {
      byPath.set(path, []);
      pathOrder.push(path);
    }
    if (seen.has(entry.href)) continue;
    seen.add(entry.href);
    byPath.get(path)!.push(entry);
  }
  const out: SeqEntry[] = [];
  for (const path of pathOrder) {
    const list = byPath.get(path)!;
    /* جذر الصفحة قبل مراسيها، والمراسي بترتيب القائمة */
    list.sort((a, b) => Number(a.href.includes('#')) - Number(b.href.includes('#')));
    for (const entry of list) {
      const [, hash = ''] = entry.href.split('#');
      out.push({ key: entry.href, href: entry.href, label: entry.label, path, hash: hash ? `#${hash}` : '' });
    }
  }
  return out;
};

export const sequence: SeqEntry[] = buildSequence();

export function partsFor(path: string): SeqEntry[] {
  return sequence.filter((entry) => entry.path === path);
}
