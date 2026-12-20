/* محتوى قابل للتعديل: طبقة تجاوزات تُطبَّق على النصوص وقت العرض، من غير أي سيرفر. */

export const CONTENT_KEY = 'plato-content';
const SKIP = '#preloader, .search, .sidebar, .dock, #site-header, dialog, .skip-link, .theme-toast, .footer__nav, .footer__sign, script, style';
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

export function collectEditable(root: Element, prefix: string): Editable[] {
  const out: Editable[] = [];
  root.querySelectorAll<HTMLElement>(SEL).forEach((el) => {
    if (el.children.length > 0) return;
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
    const label = near && near !== group ? `${near} — ${type}` : type;
    out.push({ key: prefix + pathOf(el, root), value, el, group, label });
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

export async function fetchPublished(): Promise<Record<string, string>> {
  const raw = document.documentElement.dataset.base || '/';
  const base = raw.endsWith('/') ? raw : `${raw}/`;
  try {
    const res = await fetch(`${base}content.json`, { cache: 'no-cache' });
    if (!res.ok) return {};
    const data = await res.json();
    return data && typeof data === 'object' ? (data as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function applyMap(map: Record<string, string>) {
  if (!Object.keys(map).length) return;
  const main = document.getElementById('main');
  const footer = document.querySelector('footer');
  const nodes: Editable[] = [];
  if (main) nodes.push(...collectEditable(main, 'm:'));
  if (footer) nodes.push(...collectEditable(footer, 'f:'));
  nodes.forEach((node) => {
    const next = map[node.key];
    if (typeof next === 'string' && next.trim() && next !== node.value) {
      node.el.textContent = next;
    }
  });
}

export async function applyContent() {
  const published = await fetchPublished();
  applyMap({ ...published, ...readLocal() });
}

