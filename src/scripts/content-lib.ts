/* محتوى قابل للتعديل: طبقة تجاوزات تُطبَّق على النصوص وقت العرض، من غير أي سيرفر. */

export const CONTENT_KEY = 'plato-content';
const SKIP = '#preloader, .search, dialog, .skip-link, .theme-toast, script, style';
const SEL = 'p, h1, h2, h3, h4, li, blockquote, figcaption, span, b, strong, a, button, label, small, em, i, td, th';

export type Editable = { key: string; value: string; el: HTMLElement; group: string; label: string };

const TYPE_LABEL: Record<string, string> = {
  h1: 'عنوان الصفحة',
  h2: 'عنوان قسم',
  h3: 'عنوان فرعي',
  h4: 'عنوان فرعي',
  p: 'فقرة',
  li: 'عنصر في قائمة',
  blockquote: 'اقتباس',
  figcaption: 'تعليق تحت صورة',
  a: 'رابط',
  button: 'زر',
  label: 'تسمية',
  small: 'نص صغير',
  b: 'نص بارز',
  strong: 'نص بارز',
  em: 'نص مميز',
  i: 'نص مميز',
  td: 'خلية جدول',
  th: 'عنوان عمود',
  span: 'نص',
};

function headingNear(el: Element, stop: Element | null): string {
  let node: Element | null = el;
  let steps = 0;
  while (node && node !== stop && steps < 6) {
    let sib: Element | null = node.previousElementSibling;
    while (sib) {
      const h = sib.matches('h2, h3, h4') ? sib : sib.querySelector('h2, h3, h4');
      if (h) return (h.textContent || '').replace(/\s+/g, ' ').trim();
      sib = sib.previousElementSibling;
    }
    node = node.parentElement;
    steps += 1;
  }
  return '';
}

function pathOf(el: Element, root: Element) {
  const parts: string[] = [];
  let node: Element | null = el;
  while (node && node !== root) {
    const parent: Element | null = node.parentElement;
    if (!parent) break;
    const idx = Array.prototype.indexOf.call(parent.children, node);
    parts.unshift(`${node.tagName.toLowerCase()}${idx}`);
    node = parent;
  }
  return parts.join('/');
}

/* مفتاح كل نص لازم يحمل اسم الصفحة، وإلا نصين في نفس المكان في صفحتين
   مختلفتين بيتلخبطوا في نفس المفتاح. */
export const pageOf = () => {
  const base = document.documentElement.dataset.base || '/';
  const b = base.endsWith('/') ? base : `${base}/`;
  let path = location.pathname;
  if (path.startsWith(b)) path = `/${path.slice(b.length)}`;
  path = path.replace(/\/index\.html$/, '/').replace(/\/$/, '');
  return path || '/';
};

export function collectEditable(root: Element, prefix: string, page = ''): Editable[] {
  const out: Editable[] = [];
  root.querySelectorAll<HTMLElement>(SEL).forEach((el) => {
    /* عنصر جواه عناصر تانية ومفيش نص مباشر = حاوية، مش نص.
       لكن فقرة فيها «PLATO» ملفوفة في span هي نص واحد، فبتتاخد كلها. */
    const ownText = Array.prototype.filter
      .call(el.childNodes, (n: Node) => n.nodeType === 3)
      .map((n: Node) => n.nodeValue || '')
      .join('')
      .trim();
    if (el.children.length > 0 && !ownText) return;
    if (el.parentElement && el.parentElement.closest('[data-edit-unit]')) return;
    if (el.closest(SKIP)) return;
    const value = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (value.length < 2) return;
    if (/^[\d\s/.,:%+-]+$/.test(value)) return;
    let groupEl = el.closest('section, footer, article');
    let group = '';
    if (groupEl) {
      const h = groupEl.querySelector('h1, h2, h3');
      group = h ? (h.textContent || '').trim() : '';
    }
    const type = TYPE_LABEL[el.tagName.toLowerCase()] || 'نص';
    const near = headingNear(el, groupEl);
    /* اسم الصف اللي العنصر جواه: اسم المقرر في الأجيال، اسم الحكيم في الحكماء،
       وعنوان العمود في الجداول. من غير كده كل حقل بيبقى «نص» ومش معروف لمين. */
    const rowEl = el.closest('li, tr, article, .sages__card, .card, figure');
    let rowName = '';
    if (rowEl) {
      const mark = rowEl.querySelector('b, strong, h3, h4');
      const text = mark ? (mark.textContent || '').replace(/\s+/g, ' ').trim() : '';
      const own = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (text && text !== own) rowName = text.slice(0, 30);
    }
    if (!rowName && el.tagName.toLowerCase() === 'td') {
      const row = el.closest('tr');
      const table = el.closest('table');
      if (row && table) {
        const idx = Array.prototype.indexOf.call(row.children, el);
        const head = table.querySelectorAll('thead th')[idx];
        if (head) rowName = (head.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30);
      }
    }
    const parts = [near && near !== group ? near : group, rowName, type].filter(Boolean);
    const label = parts.join(' — ');
    const raw = prefix + pathOf(el, root);
    el.dataset.editUnit = '1';
    out.push({ key: page ? `${page}|${raw}` : raw, value, el, group, label });
  });
  return out;
}

export function readLocal(): Record<string, string> {
  try {
    const raw = localStorage.getItem(CONTENT_KEY);
    const data = raw ? JSON.parse(raw) : {};
    return data && typeof data === 'object' ? (data as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function writeLocal(map: Record<string, string>) {
  try {
    localStorage.setItem(CONTENT_KEY, JSON.stringify(map));
  } catch {
    /* التخزين مقفول */
  }
}

/* اسم PLATO بيفضل بشكله في اللوجو حتى لو النص اتكتب من الإدارة:
   بنلفّه في نفس الـ span اللي البناء بيحطه. */
const setRichText = (el: HTMLElement, text: string) => {
  if (!text.includes('PLATO')) {
    el.textContent = text;
    return;
  }
  const parts = text.split('PLATO');
  el.textContent = '';
  parts.forEach((part, i) => {
    if (part) el.appendChild(document.createTextNode(part));
    if (i < parts.length - 1) {
      const mark = document.createElement('span');
      mark.className = 'wordmark';
      mark.textContent = 'PLATO';
      el.appendChild(mark);
    }
  });
};

function applyMap(map: Record<string, string>, page = '') {
  if (!map || !Object.keys(map).length) return;
  const nodes: Editable[] = [];
  /* محتوى الصفحة والفوتر بس. التنقل (القائمة، الهيدر، الدوك، الباجر)
     مش بيتعدّل من نص مخزّن، عشان مايقدرش يكتب على نفسه اسم قديم. */
  const zones: [string, string][] = [
    ['#main', 'm:'],
    ['footer', 'f:'],
  ];
  zones.forEach(([sel, prefix]) => {
    const zone = document.querySelector(sel);
    if (zone) nodes.push(...collectEditable(zone, prefix, page));
  });
  nodes.forEach((node) => {
    /* التنقل جوّه المحتوى (الباجر، المسار، أي nav) مش بيتعدّل من نص مخزّن. */
    if (node.el.closest('[data-pager], .pager, .navbar, .crumbs, .tabs')) return;
    /* المنشور في site.json مفاتيحه من غير اسم الصفحة (الصفحة هي الحاوية)،
       والمحلي على المتصفح مفتاحه بالصفحة. بنجرب الاتنين. */
    const bare = page && node.key.startsWith(`${page}|`) ? node.key.slice(page.length + 1) : null;
    const next = map[node.key] ?? (bare ? map[bare] : undefined);
    if (typeof next === 'string' && next.trim() && next !== node.value) {
      setRichText(node.el, next);
    }
  });
}

export async function applyContent() {
  /* ترتيب الأولوية: اللي على المتصفح (معاينة) يغلب اللي منشور،
     والمنشور (site.json → pageText) يغلب النص الأصلي في الصفحة. */
  const page = pageOf();
  try {
    const base = document.documentElement.dataset.base || '/';
    const b = base.endsWith('/') ? base : `${base}/`;
    const res = await fetch(`${b}data/site.json`, { cache: 'no-cache' });
    if (res.ok) {
      const data = await res.json();
      const all = (data && data.pageText) || {};
      /* تعديلات الصفحات اللي اتكتبت في خريطة النصوص (مفاتيحها «/صفحة|مفتاح»)
         بتتطبق برضه، مش بس اللي في pageText. */
      const legacy = (data && data.text) || {};
      const split: Record<string, Record<string, string>> = {};
      Object.keys(legacy).forEach((key) => {
        const bar = key.indexOf('|');
        if (bar <= 0 || !key.startsWith('/') && !key.startsWith('*')) return;
        const pageKey = key.slice(0, bar);
        const field = key.slice(bar + 1);
        if (!field) return;
        split[pageKey] = { ...(split[pageKey] || {}), [field]: legacy[key] };
      });
      const merged: Record<string, Record<string, string>> = { ...all };
      Object.keys(split).forEach((pageKey) => {
        merged[pageKey] = { ...(split[pageKey] || {}), ...(merged[pageKey] || {}) };
      });
      const shared = merged['*'];
      const published = merged[page];
      if (shared && typeof shared === 'object') applyMap(shared as Record<string, string>, '*');
      if (published && typeof published === 'object') applyMap(published as Record<string, string>, page);
    }
  } catch {
    /* مفيش شبكة: النص الأصلي بيفضل */
  }
  applyMap(readLocal(), page);
  applyMap(readLocal(), '*');
}

