/* نصوص الواجهة القابلة للتعديل: بتتقرأ وقت البناء من public/data/site.json.
   أي مفتاح مش موجود بيرجع للنص الأصلي المكتوب هنا، فالموقع مايفضلش فاضي أبدًا. */
import fs from 'node:fs';
import path from 'node:path';

const FILE = path.join(process.cwd(), 'public', 'data', 'site.json');

type Raw = { text?: Record<string, string>; preload?: Record<string, unknown>; sign?: Record<string, string> };

let cache: Raw | null = null;

function load(): Raw {
  if (cache) return cache;
  try {
    cache = JSON.parse(fs.readFileSync(FILE, 'utf8')) || {};
  } catch {
    cache = {};
  }
  return cache as Raw;
}

const clean = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : '');

/** نص من الخريطة، وإلا النص الأصلي. */
export function copy(key: string, fallback: string): string {
  const text = load().text || {};
  return clean(text[key]) || fallback;
}

/** رابط من الخريطة، وإلا الرابط الأصلي. */
export function link(key: string, fallback: string): string {
  return copy(key, fallback);
}

/** عنوان الصفحة ووصفها للتاب والمشاركة.
    لو الوصف متولّد من نص الصفحة نفسه (derived)، مش بنسمح لملف النصوص يزوّد نسخة تانية منه. */
export function seo(pathname: string, fallbackTitle: string, fallbackDescription: string, derived = false) {
  const k = pathname.replace(/\/$/, '') || '/';
  return {
    title: copy(`seo.${k}.title`, fallbackTitle),
    description: derived ? fallbackDescription : copy(`seo.${k}.desc`, fallbackDescription),
  };
}

/* أول فقرة حقيقية في الصفحة: نص من بلوك نص، مش عنوان ولا شعار ولا مسار ولا صورة.
   الوصف بياخده من هنا عشان ما يبقاش في نسخة تانية منه تتفرّع عن الأصل. */
export function firstParagraph(sections: unknown): string {
  const list = Array.isArray(sections) ? (sections as Record<string, any>[]) : [];
  for (const section of list) {
    const type = section?.type;
    let text = '';
    if (type === 'textBlock') text = section?.paragraphs?.[0]?.text || '';
    else if (type === 'applyBlock' || type === 'natureBlock') text = section?.line || '';
    else if (type === 'stageList') text = section?.stages?.[0]?.paragraphs?.[0] || '';
    else if (type === 'finale') text = section?.text || '';
    const t = String(text).trim();
    if (t.length >= 40) return t;
  }
  return '';
}

/** اسم الصفحة كما يظهر في المسار والتابات والتنقل.
    الاسم من الهيكل نفسه (site.ts / pages.json)، مش من نص مخزّن،
    عشان أي نسخة قديمة في التخزين ما ترجّعش اسم مختصر أو غلط. */
export function pageName(_href: string, fallback: string): string {
  return fallback;
}

/** تسمية عنصر في الشريط السفلي: من قائمة الدوك نفسها، مش من نص مخزّن. */
export function dockName(_href: string, fallback: string): string {
  return fallback;
}

/** إعدادات شاشة الدخول: النصوص من الملف، والتشغيل من مفتاح gate. */
export function preloadCopy() {
  const pre = load().preload || {};
  const gateLabel = clean(pre.gateLabel) || 'ادخل';
  return {
    gate: pre.gate === true,
    gateLabel,
    quote: clean(pre.quote) || 'γνῶθι σεαυτόν',
    quoteTr: clean(pre.quoteTr) || 'اعرف نفسك',
    quoteBy: clean(pre.quoteBy) || 'نقش معبد أبولو في دلفي',
    entry: clean(pre.entry) || 'الدهشة بداية الفلسفة، هيَّا بنا نكتشف منابع الحكمة معًا.',
  };
}

/** خانة التوقيع في الفوتر. */
export function signData() {
  const s = load().sign || {};
  return {
    name: clean(s.name) || 'شهد وليد',
    label: clean(s.label),
    facebook: clean(s.facebook) || 'https://facebook.com/shahd.walid.911062',
    whatsapp: clean(s.whatsapp) || 'https://wa.me/201274574555',
  };
}

/* ---------- أسماء أقسام القائمة الجانبية ----------
   الاسم في القائمة بيتبع عنوان القسم نفسه من ملف الأقسام (pages.json)،
   ولو فيه «اسم قصير» مكتوب في القسم بياخده بدل العنوان.
   كده لو اتغيّر عنوان القسم، القائمة بتتغيّر معاه ومفيش اسم قديم بيفضل. */
const PAGE_KEY: Record<string, string> = {
  '/': 'home',
  '/philosophy': 'philosophy',
  '/about': 'about',
  '/work': 'work',
  '/archive': 'archive',
  '/archive/media': 'media',
  '/join': 'join',
  '/apply': 'apply',
};

let pagesCache: Record<string, any[]> | null = null;

function loadPages(): Record<string, any[]> {
  if (pagesCache) return pagesCache;
  try {
    const file = path.join(process.cwd(), 'public', 'data', 'pages.json');
    pagesCache = JSON.parse(fs.readFileSync(file, 'utf8')) || {};
  } catch {
    pagesCache = {};
  }
  return pagesCache as Record<string, any[]>;
}

function findById(nodes: any[], id: string): any | null {
  for (const node of nodes) {
    if (!node || typeof node !== 'object') continue;
    if (node.id === id && (node.title || node.heading || node.label)) return node;
    for (const key of Object.keys(node)) {
      const value = (node as any)[key];
      if (Array.isArray(value)) {
        const hit = findById(value, id);
        if (hit) return hit;
      }
    }
  }
  return null;
}

/** اسم القسم كما يظهر في القائمة الجانبية: الاسم القصير، وإلا عنوان القسم. */
export function sectionMenuLabel(href: string, fallback: string): string {
  const [pathPart, hash] = href.split('#');
  if (!hash) return fallback;
  const key = PAGE_KEY[pathPart] || '';
  const list = loadPages()[key] || [];
  const sec = list.find((s: any) => s && s.anchor === hash);
  if (sec) {
    return clean(sec.menuLabel) || clean(sec.heading) || clean(sec.title) || clean(sec.label) || fallback;
  }
  /* بعض المراسي جوه عناصر متداخلة (مراحل «بنعمل إيه»): بندوّر عليها بالمعرّف */
  const nested = findById(list, hash);
  if (nested) return clean(nested.menuLabel) || clean(nested.title) || clean(nested.heading) || fallback;
  return fallback;
}

/** سطور اقتباس القائمة الجانبية. */
export function sidebarLines(): string[] {
  return [
    copy('side.quote1', 'من يهتم، يسأل.'),
    copy('side.quote2', 'ومن يسأل، يبدأ.'),
    copy('side.quote3', 'ومن يبدأ، يصل.'),
  ];
}
