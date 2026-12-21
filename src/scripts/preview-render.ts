/* معاينة الأقسام: بترسم الموديل في المتصفح بنفس كلاسات الموقع. */
const KEY = 'plato-preview-pages';

type Sec = { id?: string; type: string; [k: string]: any };

const esc = (s: any) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const baseUrl = () => {
  const raw = document.documentElement.dataset.base || '/';
  return raw.endsWith('/') ? raw : `${raw}/`;
};

const head = (t: string) => (t ? `<div class="sec__head"><h2>${esc(t)}</h2><span class="rule" aria-hidden="true"></span></div>` : '');

const img = (p: any) => {
  const v = String(p || '');
  return v.startsWith('http') || v.startsWith('/') ? v : `${baseUrl()}assets/${v}`;
};

const paragraphs = (list: any[]) =>
  (list || [])
    .map((p) => (typeof p === 'string' ? `<p>${esc(p)}</p>` : `<p${p.q ? ' class="about__q"' : ''}>${esc(p.text || '')}</p>`))
    .join('');

function renderSection(s: Sec): string {
  const cls = (s.sectionClass as string) || 'sec';
  switch (s.type) {
    case 'hero':
      return `<section class="${cls}"><div class="wrap"><h1 class="hero__title wordmark">PLATO</h1><p class="hero__tagline">${esc(s.tagline)}</p><div class="hero__cta"><a class="btn btn--solid" href="#">${esc(s.primary?.label)}</a><a class="btn btn--ghost" href="#">${esc(s.secondary?.label)}</a></div></div></section>`;
    case 'textBlock':
      return `<section class="${cls}"><div class="wrap">${head(s.heading)}<div class="prose">${paragraphs(s.paragraphs)}</div></div></section>`;
    case 'numbers':
      return `<section class="${cls}"><div class="wrap">${head(s.heading)}<div class="numbers">${(s.items || []).map((n: any) => `<div class="num"><span class="num__value">${esc(n.value)}</span><span class="num__label">${esc(n.label)}</span></div>`).join('')}</div></div></section>`;
    case 'slogan':
      return `<div class="wrap wrap--slogan"><figure class="slogan"><blockquote class="slogan__text">${esc(s.text || '')}</blockquote><figcaption class="slogan__by">${esc(
        s.by || ''
      )}</figcaption></figure></div>`;
    case 'finale':
      return `<section class="${cls}"><div class="wrap"><p class="about__finale">${esc(s.text || '')}</p></div></section>`;
    case 'pullQuote':
      return `<section class="${cls}"><div class="wrap"><blockquote class="pull__text"><span class="pull__line">${esc(s.text || '')}</span></blockquote></div></section>`;
    case 'pullLines':
      return `<section class="pull"><div class="wrap"><p class="pull__text">${(s.lines || []).map((l: string) => `<span class="pull__line">${esc(l)}</span>`).join('')}</p></div></section>`;
    case 'doors':
      return `<section class="${cls}"><div class="wrap">${head(s.label)}<div class="cards">${(s.doors || []).map((d: any) => `<article class="card"><h3>${esc(d.title)}</h3></article>`).join('')}</div></div></section>`;
    case 'cardGrid':
    case 'albumGrid':
    case 'latestList':
      return `<section class="${cls}"><div class="wrap">${head(s.heading || s.label)}<div class="cards">${(s.cards || s.items || [])
        .map((c: any) => {
          const im = c.image || c.cover;
          return `<article class="card">${im ? `<div class="photo"><img src="${esc(img(im))}" alt=""></div>` : ''}<h3>${esc(c.title)}</h3><p>${esc(c.count || c.kind || c.role || '')}</p></article>`;
        })
        .join('')}</div></div></section>`;
    case 'photoFlow':
      return `<section class="${cls}"><div class="wrap">${head(s.heading)}<div class="flow">${(s.photos || []).map((p: string) => `<div class="photo flow__ph"><img src="${esc(img(p))}" alt=""></div>`).join('')}</div></div></section>`;
    case 'videoBlock':
      return `<section class="${cls}"><div class="wrap">${head(s.heading)}<div class="cards">${(s.videos || []).map((v: any) => `<article class="card"><h3>${esc(v.title)}</h3><p>${esc(v.note || '')}</p></article>`).join('')}</div></div></section>`;
    case 'stageList':
      return `<section class="${cls}"><div class="wrap">${(s.stages || []).map((st: any) => `<article class="stage"><h3>${esc(st.title)}</h3><div class="prose">${paragraphs(st.paragraphs)}</div></article>`).join('')}</div></section>`;
    case 'posterGrid':
      return `<section class="${cls}"><div class="wrap">${head(s.heading)}<div class="cards">${(s.cards || []).map((c: any) => `<article class="card"><h3>${esc(c.title)}</h3><p>${esc(c.nature || '')}</p></article>`).join('')}</div></div></section>`;
    case 'contactList':
      return `<section class="${cls}"><div class="wrap">${head(s.heading)}<ul class="contact">${(s.items || []).map((c: any) => `<li><span>${esc(c.label)}</span> <b>${esc(c.value)}</b></li>`).join('')}</ul></div></section>`;
    case 'generations':
    case 'shelfHero': {
      const items = (s.items || []).slice().reverse();
      const yearHtml = (g: any) =>
        g.yearTo ? `<span class="yrs" dir="ltr"><bdi>${esc(g.yearFrom)}</bdi><span class="yrs__waw">و</span><bdi>${esc(g.yearTo)}</bdi></span>` : `<bdi>${esc(g.yearFrom || g.year || '')}</bdi>`;
      return `<section class="gen-thread"><div class="wrap">${head(s.heading)}<ol class="gt">${items
        .map(
          (g: any) =>
            `<li class="gt__item${g.current ? ' is-current' : ''}"><span class="gt__node">${yearHtml(g)}</span><p class="gt__names"><b>${esc(g.head)}</b><span class="gt__sep">—</span><span class="gt__vice">${esc(g.vice)}</span></p></li>`
        )
        .join('')}</ol></div></section>`;
    }
    case 'mosaic':
    case 'examMosaic':
      return `<section class="${cls}"><div class="wrap">${head(s.heading)}<div class="flow">${(s.items || s.photos || [])
        .map((it: any) => {
          const im = it && it.cover ? it.cover : it;
          return `<div class="photo flow__ph">${typeof im === 'string' ? `<img src="${esc(img(im))}" alt="">` : ''}</div>`;
        })
        .join('')}</div></div></section>`;
    case 'applyBlock':
      return `<section class="${cls}"><div class="wrap">${head(s.title)}<p class="prose">${esc(s.line)}</p><p class="apply__closed">${esc(s.closedText || '')}</p></div></section>`;
    default:
      return `<section class="${cls}"><div class="wrap">${head(s.heading || s.label)}<p class="prose">${esc(s.line || '')}</p></div></section>`;
  }
}

/* الأرقام في المعاينة زي الموقع: عربية-هندية، إلا جوّه أي حاجة متحدّدة ltr */
const AR = '٠١٢٣٤٥٦٧٨٩';
function arabicDigits(root: HTMLElement) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  nodes.forEach((node) => {
    if (node.parentElement?.closest('[dir="ltr"], .yrs')) return;
    node.nodeValue = (node.nodeValue || '').replace(/[0-9]/g, (d) => AR[Number(d)]);
  });
}

export const PREVIEW_PAGES_KEY = KEY;

export const PREVIEW_LABELS: Record<string, string> = {
  home: 'الرئيسية',
  about: 'احنا مين',
  work: 'بنعمل ايه',
  philosophy: 'قسم الفلسفة',
  archive: 'أرشيف PLATO',
  media: 'ميديا PLATO',
  join: 'خليك معانا',
  apply: 'التقديمات لأسرة PLATO',
};

export function readPreviewModel(): Record<string, Sec[]> | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Record<string, Sec[]>) : null;
  } catch {
    return null;
  }
}

/** بترسم معاينة نظام صفحة جوّه أي حاوية (نافذة الإدارة مثلًا). */
export function renderPreview(root: HTMLElement, model: Record<string, Sec[]> | null, page: string) {
  const sections = model && model[page] ? model[page] : null;
  if (!sections) {
    root.innerHTML = '<p class="prose">مفيش معاينة محفوظة للنظام ده.</p>';
    return;
  }
  root.innerHTML = sections.map(renderSection).join('');
  root.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in'));
  root.querySelectorAll<HTMLElement>('.sec, .gen-thread, .pull').forEach((el) => {
    el.classList.add('is-in');
    el.style.opacity = '1';
  });
  arabicDigits(root);
}
