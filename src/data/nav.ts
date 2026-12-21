// خريطة التنقل: عناوين الصفحات، مسار كل صفحة، تابات القسم، وترتيب «الصفحة اللي بعدها».
import { pageName, sectionMenuLabel } from './copy';
import { navSections } from './site';
export type PageInfo = { title: string; section?: string; sectionHref?: string };

export const pages: Record<string, PageInfo> = {
  '/': { title: 'الرئيسية' },
  '/philosophy': { title: 'قسم الفلسفة', section: 'قسم الفلسفة', sectionHref: '/philosophy' },
  '/about': { title: 'اتعرف علينا' },
  '/work': { title: 'بنعمل ايه', section: 'بنعمل ايه', sectionHref: '/work' },
  '/archive': { title: 'أرشيف PLATO', section: 'أرشيف PLATO', sectionHref: '/archive' },
  '/archive/media': { title: 'ميديا PLATO', section: 'أرشيف PLATO', sectionHref: '/archive' },
  '/join': { title: 'خليك معانا', section: 'خليك معانا', sectionHref: '/join' },
  '/join/contact': { title: 'تواصل مع مقرر الأسرة', section: 'خليك معانا', sectionHref: '/join' },
  '/apply': { title: 'التقديمات لأسرة PLATO', section: 'خليك معانا', sectionHref: '/join' },
  '/404': { title: 'الصفحة مش موجودة' },
};


/* أرقام الأقسام الرئيسية بترتيب القائمة (الشريط الجانبي) — نفس الأرقام في كل مكان */
const AR_NUM = '٠١٢٣٤٥٦٧٨٩';
export const arNum = (n: number) => String(n).replace(/[0-9]/g, (d) => AR_NUM[+d]);
/* «تواصل مع مقرر الأسرة» مش قسم رئيسي: آخر عنصر في القائمة، من غير رقم */
export const UNNUMBERED = ['/join/contact'];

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
    label: UNNUMBERED.includes(section.href)
      ? pageName(section.href, section.label)
      : `${arNum(navSections.filter((x) => !UNNUMBERED.includes(x.href)).indexOf(section) + 1)} ${pageName(section.href, section.label)}`,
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

export type PagerStep = { kind: 'page' | 'section'; href: string; title: string };
export type PagerState = {
  level: 'top' | 'sub';
  meta: string;
  pagePrev: PagerStep | null;
  pageNext: PagerStep | null;
  secPrev: PagerStep | null;
  secNext: PagerStep | null;
};

const stepOf = (kind: 'page' | 'section', href: string, title: string): PagerStep => ({ kind, href, title });

/* أربع خانات ثابتة، واللافتة بتتبع الوجهة مش الموضع:
   - الوجهة جزء تاني جوّه القسم اللي انت واقف فيه: «الصفحة اللي قبلها / بعدها».
   - الوجهة صفحة دخول قسم: «القسم اللي قبله / بعده»، سواء كنت جوّه قسم أو على صفحة عامة.
   - مفيش خانتين بيروحوا نفس المكان، والخانة اللي ملهاش وجهة مش بتترسم. */
export function pagerState(path: string, activeIndex: number): PagerState {
  const section = sectionFor(path);
  const inSection = !!section && activeIndex >= 0;
  let pagePrev: PagerStep | null = null;
  let pageNext: PagerStep | null = null;
  let secPrev: PagerStep | null = null;
  let secNext: PagerStep | null = null;
  let meta = '';

  if (inSection && section) {
    const subs = section.subs;
    const i = activeIndex;
    if (i > 0) pagePrev = stepOf('page', subs[i - 1].href, subs[i - 1].label);
    if (i < subs.length - 1) pageNext = stepOf('page', subs[i + 1].href, subs[i + 1].label);
    meta = `${section.label} · ${arDigits(i + 1)} من ${arDigits(subs.length)}`;
    const sIndex = sectionModels.findIndex((entry) => entry.root === section.root);
    if (sIndex > 0) secPrev = stepOf('section', sectionModels[sIndex - 1].root, sectionModels[sIndex - 1].label);
    if (sIndex >= 0 && sIndex < sectionModels.length - 1)
      secNext = stepOf('section', sectionModels[sIndex + 1].root, sectionModels[sIndex + 1].label);
  } else {
    /* صفحة عامة: الجار هو صفحة دخول قسم تاني، فبيتقري كخطوة قسم */
    const tIndex = topLevels.findIndex((entry) => entry.href === path);
    if (tIndex >= 0) {
      for (let j = tIndex - 1; j >= 0; j -= 1) {
        if (sectionModels.some((entry) => entry.root === topLevels[j].href)) {
          secPrev = stepOf('section', topLevels[j].href, topLevels[j].label);
          break;
        }
      }
      for (let j = tIndex + 1; j < topLevels.length; j += 1) {
        if (sectionModels.some((entry) => entry.root === topLevels[j].href)) {
          secNext = stepOf('section', topLevels[j].href, topLevels[j].label);
          break;
        }
      }
    }
  }

  /* جذر القسم صفحة كمان: أول صفحة جوّاه هي اللي بعده، وأول صفحة جوّاه ترجع له.
     الفراغ ده هو اللي كان بيقطّع السلسلة عند /join. */
  if (section) {
    const key = (v: string) => v.replace(/\/$/, '') || '/';
    const inner = section.subs.filter((sub) => sub.href.startsWith('/'));
    if (key(path) === key(section.root) && !pageNext && inner.length) {
      pageNext = stepOf('page', inner[0].href, inner[0].label);
    }
    const at = inner.findIndex((sub) => key(sub.href.split('#')[0]) === key(path));
    if (at === 0 && !pagePrev) pagePrev = stepOf('page', section.root, section.label);
  }

  /* لو الخانتين بيروحوا نفس المكان، القسم مش بيتكرّر: خانة الصفحة هي اللي بتحمله */
  if (secPrev && pagePrev && secPrev.href === pagePrev.href) secPrev = null;
  if (secNext && pageNext && secNext.href === pageNext.href) secNext = null;

  return { level: inSection ? 'sub' : 'top', meta, pagePrev, pageNext, secPrev, secNext };
}
