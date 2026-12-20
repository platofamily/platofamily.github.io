// خريطة التنقل: عناوين الصفحات، مسار كل صفحة، تابات القسم، وترتيب «الصفحة اللي بعدها».
import { pageName } from './copy';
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
    { label: pageName('/archive/media', 'الصور والفيديو'), href: '/archive/media' },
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
