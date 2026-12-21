// خريطة التنقل: عناوين الصفحات، مسار كل صفحة، تابات القسم، وترتيب «الصفحة اللي بعدها».
import { pageName, sectionMenuLabel } from './copy';
import { navSections } from './site';
export type PageInfo = { title: string; section?: string; sectionHref?: string };

/* الصفحات والترتيب من الهيكل الوحيد (navSections): نفس اللي القائمة الجانبية
   والدوك بيقروا منه. مفيش خريطة تانية ولا ترتيب مكتوب هنا. */
const isPageHref = (href: string) => !href.includes('#') && !href.startsWith('http');

type DerivedPage = { href: string; label: string; section?: string; sectionHref?: string };
const derivedPages: DerivedPage[] = [];
for (const section of navSections) {
  if (isPageHref(section.href)) {
    derivedPages.push({ href: section.href, label: section.label, sectionHref: section.href });
  }
  for (const child of section.children) {
    if (!isPageHref(child.href)) continue;
    derivedPages.push({
      href: child.href,
      label: sectionMenuLabel(child.href, child.label),
      section: section.label,
      sectionHref: section.href,
    });
  }
}

export const pages: Record<string, PageInfo> = {
  '/': { title: 'الرئيسية' },
  ...Object.fromEntries(
    derivedPages.map((page) => [page.href, { title: page.label, section: page.section, sectionHref: page.sectionHref }]),
  ),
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

export const order: string[] = ['/', ...derivedPages.map((page) => page.href)];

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

/* الأقسام كلها بترتيب القائمة، بما فيها اللي مدخلها مرساة (زي «القيادات والأجيال»).
   السلسلة بتمشي عليها، بس بتتخطى أي وجهة على نفس الصفحة اللي انت واقف عليها. */
export const pagerSections: SectionModel[] = navSections.map((section, index) => {
  const known = sectionModels.find((model) => model.root === section.href);
  if (known) return known;
  const numbered = navSections.filter((x) => !UNNUMBERED.includes(x.href));
  return {
    root: section.href,
    label: UNNUMBERED.includes(section.href)
      ? pageName(section.href, section.label)
      : `${arNum(numbered.indexOf(section) + 1)} ${pageName(section.href, section.label)}`,
    subs: section.children
      .filter((child) => !child.href.startsWith('http'))
      .map((child) => {
        const [, hash = ''] = child.href.split('#');
        return { href: child.href, hash: hash ? `#${hash}` : '', label: sectionMenuLabel(child.href, child.label) };
      }),
  };
});

export const topLevels: { href: string; label: string }[] = [
  { href: '/', label: pageName('/', 'الرئيسية') },
  ...sectionModels.map((section) => ({ href: section.root, label: section.label })),
];

export const pagerLabels = {
  page: { prev: 'الصفحة اللي قبلها', next: 'الصفحة اللي بعدها' },
  section: { prev: 'القسم اللي قبله', next: 'القسم اللي بعده' },
};

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
export const bareTitle = (t: string) => t.replace(/^[\u0660-\u0669]+\s*/, '');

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
  let pagePrev: PagerStep | null = null;
  let pageNext: PagerStep | null = null;
  let secPrev: PagerStep | null = null;
  let secNext: PagerStep | null = null;
  let meta = '';
  const key = (v: string) => v.replace(/\/$/, '') || '/';
  const section = sectionFor(path);

  if (!section) {
    /* صفحة بره الأقسام (الرئيسية): اللي بعدها أول قسم، ومفيش اللي قبلها */
    const tIndex = topLevels.findIndex((entry) => entry.href === path);
    if (tIndex >= 0) {
      for (let j = tIndex + 1; j < topLevels.length; j += 1) {
        if (sectionModels.some((entry) => entry.root === topLevels[j].href)) {
          secNext = stepOf('section', topLevels[j].href, topLevels[j].label);
          break;
        }
      }
    }
    return { level: 'top', meta, pagePrev, pageNext, secPrev, secNext };
  }

  const here = key(path.split('#')[0] || '/');
  const pageOfRoot = (root: string) => key(root.split('#')[0] || '/');
  const sIndex = pagerSections.findIndex((entry) => entry.root === section.root);
  const prevSection = (() => {
    for (let j = sIndex - 1; j >= 0; j -= 1) {
      if (pageOfRoot(pagerSections[j].root) !== here) return pagerSections[j];
    }
    return null;
  })();
  const nextSection = (() => {
    for (let j = sIndex + 1; j < pagerSections.length; j += 1) {
      if (pageOfRoot(pagerSections[j].root) !== here) return pagerSections[j];
    }
    return null;
  })();
  /* المراسي مش صفحات: السلسلة بتمشي على الصفحات اللي ليها مسار بس */
  const fixed = section.subs.filter((sub) => !sub.hash && sub.href.startsWith('/'));
  const isRoot = key(path) === key(section.root);
  const at = fixed.findIndex((sub) => key(sub.href.split('#')[0]) === key(path));

  if (isRoot) {
    if (fixed.length) pageNext = stepOf('page', fixed[0].href, fixed[0].label);
    else if (nextSection) secNext = stepOf('section', nextSection.root, nextSection.label);
    /* الرجوع لآخر صفحة في القسم اللي قبله، ولو مفيش، لجذر القسم.
       وأول قسم بيرجع للرئيسية، مش بيفضل من غير رجوع. */
    if (prevSection) {
      const prevFixed = prevSection.subs.filter((sub) => !sub.hash && sub.href.startsWith('/'));
      const last = prevFixed[prevFixed.length - 1];
      secPrev = last
        ? stepOf('page', last.href, last.label)
        : stepOf('section', prevSection.root, prevSection.label);
    } else if (sIndex === 0) {
      secPrev = stepOf('section', '/', pageName('/', 'الرئيسية'));
    }
    return { level: 'sub', meta, pagePrev, pageNext, secPrev, secNext };
  }

  if (at >= 0) {
    pagePrev =
      at > 0
        ? stepOf('page', fixed[at - 1].href, fixed[at - 1].label)
        : stepOf('page', section.root, section.label);
    if (at < fixed.length - 1) pageNext = stepOf('page', fixed[at + 1].href, fixed[at + 1].label);
    else if (nextSection) secNext = stepOf('section', nextSection.root, nextSection.label);
    meta = `${section.label} · ${arDigits(at + 1)} من ${arDigits(fixed.length)}`;
  }

  return { level: 'sub', meta, pagePrev, pageNext, secPrev, secNext };
}

/* المسار اللي انت ماشي فيه: صفحات القسم اللي انت جوّاه (أو الأقسام الرئيسية لو انت برّه).
   ده اللي بيترسم كعلامات في البيجر، ورقم الموضع بيتحسب منه. */
export type Chain = {
  title: string;
  items: { href: string; label: string; current: boolean }[];
  index: number;
  total: number;
};

export function chainFor(path: string): Chain | null {
  const key = (v: string) => v.replace(/\/$/, '') || '/';
  const section = sectionFor(path);
  if (section) {
    const fixed = section.subs.filter((sub) => !sub.hash && sub.href.startsWith('/'));
    const items = [{ href: section.root, label: section.label }, ...fixed];
    const index = items.findIndex((item) => key(item.href.split('#')[0]) === key(path));
    return {
      title: section.label,
      items: items.map((item, i) => ({ ...item, current: i === index })),
      index: index < 0 ? 0 : index,
      total: items.length,
    };
  }
  const index = topLevels.findIndex((entry) => key(entry.href) === key(path));
  if (index < 0) return null;
  return {
    title: pageName('/', 'الرئيسية'),
    items: topLevels.map((entry, i) => ({ ...entry, current: i === index })),
    index,
    total: topLevels.length,
  };
}
