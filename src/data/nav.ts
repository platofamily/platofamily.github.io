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

/* ------------------------------------------------------------------
   التنقل على مستويين: صفحة عامة (المستوى الأول) وجوّه القسم (المستوى الثاني).
   القاعدة: الاتنين في الباجر دايمًا نفس نوع الخطوة. لو الخطوة بتعدّي مستوى،
   بتقول كده بلافتتها: «القسم اللي قبله / القسم اللي بعده».
   ------------------------------------------------------------------ */
export type SubPage = { href: string; hash: string; label: string };
export type SectionModel = { root: string; label: string; subs: SubPage[] };

/* الأقسام اللي ليها صفحة وعنوانها في القائمة. «القيادات» مش قسم: هي مدخل
   بيوصل لبلوك جوه الأرشيف، فمش داخلة هنا. */
export const sectionModels: SectionModel[] = navSections
  .filter((section) => !section.href.includes('#'))
  .map((section) => ({
    root: section.href,
    label: pageName(section.href, section.label),
    subs: section.children
      .filter((child) => !child.href.startsWith('http'))
      .map((child) => {
        const [, hash = ''] = child.href.split('#');
        return { href: child.href, hash: hash ? `#${hash}` : '', label: sectionMenuLabel(child.href, child.label) };
      }),
  }));

export const topLevels: { href: string; label: string }[] = [
  { href: '/', label: pageName('/', 'الرئيسية') },
  ...sectionModels.map((section) => ({ href: section.root, label: section.label })),
];

export const pagerLabels = {
  page: { prev: 'الصفحة اللي قبلها', next: 'الصفحة اللي بعدها' },
  section: { prev: 'القسم اللي قبله', next: 'القسم اللي بعده' },
  up: { prev: 'القسم', next: 'القسم' },
};

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
export const arDigits = (value: number) =>
  String(value)
    .split('')
    .map((d) => AR_DIGITS[Number(d)] ?? d)
    .join('');

export function sectionFor(path: string): SectionModel | null {
  return (
    sectionModels.find(
      (section) => section.root === path || section.subs.some((sub) => sub.href.split('#')[0] === path),
    ) || null
  );
}

/* الجزء الثابت: صفحة فرعية بمسارها الخاص (زي ميديا PLATO)، مش جزء بالهاش */
export function fixedIndexFor(path: string): number {
  const section = sectionFor(path);
  if (!section) return -1;
  return section.subs.findIndex((sub) => !sub.hash && sub.href.split('#')[0] === path);
}

export type PagerItem = { kind: 'page' | 'section' | 'up'; href: string; title: string };
export type PagerState = { level: 'top' | 'sub'; meta: string; prev: PagerItem | null; next: PagerItem | null };

export function pagerState(path: string, activeIndex: number): PagerState {
  const section = sectionFor(path);
  const inSection = !!section && activeIndex >= 0;

  if (!section || !inSection) {
    const i = topLevels.findIndex((entry) => entry.href === path);
    return {
      level: 'top',
      meta: '',
      prev: i > 0 ? { kind: 'page', href: topLevels[i - 1].href, title: topLevels[i - 1].label } : null,
      next:
        i >= 0 && i < topLevels.length - 1
          ? { kind: 'page', href: topLevels[i + 1].href, title: topLevels[i + 1].label }
          : null,
    };
  }

  const subs = section.subs;
  const i = activeIndex;
  const rootAt = topLevels.findIndex((entry) => entry.href === section.root);
  const nextTop = rootAt >= 0 ? topLevels[rootAt + 1] : undefined;

  return {
    level: 'sub',
    meta: `${section.label} · ${arDigits(i + 1)} من ${arDigits(subs.length)}`,
    prev:
      i > 0
        ? { kind: 'page', href: subs[i - 1].href, title: subs[i - 1].label }
        : { kind: 'up', href: section.root, title: section.label },
    next:
      i < subs.length - 1
        ? { kind: 'page', href: subs[i + 1].href, title: subs[i + 1].label }
        : nextTop
          ? { kind: 'section', href: nextTop.href, title: nextTop.label }
          : null,
  };
}
