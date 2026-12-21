/* PLATO — تفاعل الصفحة. خفيف ومقصود. */

const root = document.documentElement;
const body = document.body;
const THEME_KEY = 'plato-theme';
const THEME_LABELS: Record<string, string> = { day: 'أنوار أثينا', night: 'ليالي روما' };
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------------------- الثيم ---------------------------- */
function syncThemeButtons(mode: string) {
  document.querySelectorAll<HTMLElement>('[data-theme-toggle]').forEach((btn) => {
    btn.setAttribute('aria-pressed', mode === 'night' ? 'true' : 'false');
  });
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', mode === 'night' ? '#0e0c0a' : '#f3eee4');
}

function showThemeName(mode: string) {
  const toast = document.getElementById('theme-toast');
  if (!toast) return;
  const label = toast.querySelector('span');
  if (!label) return;
  label.textContent = THEME_LABELS[mode] ?? '';
  toast.classList.add('is-on');
  window.setTimeout(() => toast.classList.remove('is-on'), 1300);
}

function setTheme(mode: string, announce = false) {
  root.setAttribute('data-theme', mode);
  try {
    localStorage.setItem(THEME_KEY, mode);
  } catch {
    /* التخزين مقفول */
  }
  syncThemeButtons(mode);
  if (announce) showThemeName(mode);
}

syncThemeButtons(root.getAttribute('data-theme') || 'day');

document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'night' ? 'day' : 'night';
    setTheme(next, true);
  });
});

/* --------------------------- الشريط السفلي --------------------------- */
const header = document.getElementById('site-header');
const dock = document.getElementById('dock');
let lastState = '';

function onScroll() {
  const y = window.scrollY;
  const stuck = y > 12;
  const compact = y > 90;
  const state = `${stuck}-${compact}`;
  if (state === lastState) return;
  lastState = state;
  header?.classList.toggle('is-stuck', stuck);
  dock?.classList.toggle('dock--compact', compact);
}

onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

/* الكارت بيخف وقت السكرول ويرجع لما الوقوف */
let scrollIdle = 0;
window.addEventListener(
  'scroll',
  () => {
    if (!dock) return;
    dock.classList.add('dock--scrolling');
    window.clearTimeout(scrollIdle);
    scrollIdle = window.setTimeout(() => dock.classList.remove('dock--scrolling'), 420);
  },
  { passive: true }
);

/* هابتيك قصير عند لمس عناصر الشريط السفلي (لو الجهاز والمتصفح بيدعموه) */
const dockEl = document.getElementById('dock');
if (dockEl) {
  dockEl.addEventListener(
    'pointerdown',
    (e) => {
      const target = e.target as HTMLElement | null;
      const item = target?.closest('.dock__item') as HTMLElement | null;
      if (!item) return;
      /* رد بصري خفيف بس — الاهتزاز محصور في زرار الدخول INTRA */
      item.classList.add('is-press');
      window.setTimeout(() => item.classList.remove('is-press'), 160);
    },
    { passive: true },
  );
}

/* --------------------------- القائمة الجانبية --------------------------- */
const sidebar = document.getElementById('sidebar');
const scrim = document.querySelector('.sidebar-scrim');
let lastFocused: HTMLElement | null = null;

function openSidebar() {
  if (!sidebar) return;
  lastFocused = document.activeElement as HTMLElement;
  sidebar.classList.add('is-open');
  sidebar.setAttribute('aria-hidden', 'false');
  scrim?.classList.add('is-open');
  body.classList.add('is-locked');
  window.setTimeout(() => sidebar.focus({ preventScroll: true }), 220);
}

function closeSidebar() {
  if (!sidebar || !sidebar.classList.contains('is-open')) return;
  sidebar.classList.remove('is-open');
  sidebar.setAttribute('aria-hidden', 'true');
  scrim?.classList.remove('is-open');
  body.classList.remove('is-locked');
  lastFocused?.focus({ preventScroll: true });
}

document.querySelectorAll('[data-sidebar-open]').forEach((btn) => {
  btn.addEventListener('click', openSidebar);
});
document.querySelectorAll('[data-sidebar-close]').forEach((el) => {
  el.addEventListener('click', closeSidebar);
});

/* ---------------------------- البحث ---------------------------- */
const searchEl = document.getElementById('search');
const searchInput = document.getElementById('search-input') as HTMLInputElement | null;
const resultsEl = document.getElementById('search-results');
const emptyEl = document.getElementById('search-empty');
let index: { t: string; s: string; h: string; b?: string }[] = [];
let indexLoaded = false;
let indexPromise: Promise<void> | null = null;

const BASE = root.dataset.base || '/';

function normalize(text: string) {
  return text
    .replace(/[\u0617-\u061A\u064B-\u0652\u0670\u06D6-\u06ED]/g, '')
    .replace(/\u0640/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function loadIndex() {
  if (indexPromise) return indexPromise;
  indexPromise = fetch(`${BASE}search-index.json`)
    .then((r) => (r.ok ? r.json() : []))
    .then((data: unknown) => {
      index = Array.isArray(data) ? (data as { t: string; s: string; h: string; b?: string }[]) : [];
    })
    .catch(() => {
      index = [];
    })
    .then(() => {
      indexLoaded = true;
    });
  return indexPromise;
}

/* المقتطف بيتقطع عند حد كلمة: مفيش كلمة بتطلع نصين */
function edge(text: string, at: number, dir: 1 | -1) {
  if (at <= 0) return 0;
  if (at >= text.length) return text.length;
  const stop = dir === 1 ? Math.min(text.length, at + 24) : Math.max(0, at - 24);
  for (let i = at; i !== stop; i += dir) if (text[i] === ' ') return i;
  return at;
}

function snippet(text: string, q: string) {
  const spans = locate(text, q);
  const i = spans.length ? spans[0][0] : -1;
  if (i < 0) {
    const end = edge(text, 90, 1);
    return text.slice(0, end).trim() + (end < text.length ? '…' : '');
  }
  const from = edge(text, Math.max(0, i - 34), -1);
  const to = edge(text, Math.min(text.length, i + q.length + 56), 1);
  return (from > 0 ? '…' : '') + text.slice(from, to).trim() + (to < text.length ? '…' : '');
}

/* الخريطة بترجّع مكان الكلمة في النص الأصلي: البحث بيشيل التشكيل ويوحّد الحروف،
   فالمكان في النص المنظّف مش هو المكان في النص المكتوب. */
function locate(text: string, word: string): [number, number][] {
  const spans: [number, number][] = [];
  const raw: number[] = [];
  let clean = '';
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (/[\u0617-\u061A\u064B-\u0652\u0670\u06D6-\u06ED\u0640]/.test(ch)) continue;
    const mapped = ch.replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ة/g, 'ه');
    if (/\s/.test(mapped)) {
      if (clean.endsWith(' ')) continue;
      clean += ' ';
      raw.push(i);
      continue;
    }
    clean += mapped;
    raw.push(i);
  }
  let at = clean.indexOf(word);
  while (at >= 0) {
    spans.push([raw[at], raw[Math.min(at + word.length - 1, raw.length - 1)] + 1]);
    at = clean.indexOf(word, at + word.length);
  }
  return spans;
}

function mark(text: string, q: string) {
  const frag = document.createDocumentFragment();
  const spans = locate(text, q);
  if (!spans.length) {
    frag.appendChild(document.createTextNode(text));
    return frag;
  }
  let cursor = 0;
  for (const [from, to] of spans) {
    if (from > cursor) frag.appendChild(document.createTextNode(text.slice(cursor, from)));
    const m = document.createElement('mark');
    m.textContent = text.slice(from, to);
    frag.appendChild(m);
    cursor = to;
  }
  if (cursor < text.length) frag.appendChild(document.createTextNode(text.slice(cursor)));
  return frag;
}

function render(query: string) {
  if (!resultsEl || !emptyEl) return;
  const q = normalize(query);
  resultsEl.innerHTML = '';
  if (!q) {
    emptyEl.hidden = true;
    return;
  }
  if (!indexLoaded) {
    void loadIndex().then(() => render(query));
    return;
  }
  // كل المطابقات، بعضها تحت بعض، من غير تجميع ولا قص
  const hits = index
    .map((item) => {
      const inTitle = normalize(item.t).includes(q);
      const inSection = normalize(item.s).includes(q);
      const inBody = item.b ? normalize(item.b).includes(q) : false;
      return { item, score: inTitle ? 3 : inSection ? 2 : inBody ? 1 : 0 };
    })
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score || a.item.t.localeCompare(b.item.t));

  // مطابقات العنوان/القسم كلها تظهر. مطابقة النص العام بتظهر مرة واحدة لكل صفحة
  // عشان الصفحة الواحدة ما تتكررش بنفس المقتطف أربع مرات.
  /* كل مطابق بيظهر: لو نفس النص متكرر في أكتر من مكان، بيتعرض كل مرة
     بمقتطفه هو، عشان الواحد يختار من بينهم. */
  const shown = hits.map((hit) => hit.item);

  emptyEl.hidden = shown.length > 0;

  shown.forEach((hit) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    /* الرابط بياخد الكلمة معاه، عشان الوجهة تنوّرها وتوقف عندها */
    const [targetPath, targetHash] = hit.h.split('#');
    a.href =
      BASE +
      targetPath.replace(/^\//, '') +
      (query.trim() ? `?q=${encodeURIComponent(query.trim())}` : '') +
      (targetHash ? `#${targetHash}` : '');
    a.className = 'search__row';

    const main = document.createElement('span');
    main.className = 'search__hit';
    if (normalize(hit.t).includes(q)) {
      main.appendChild(mark(hit.t, q));
    } else if (hit.b && normalize(hit.b).includes(q)) {
      main.appendChild(mark(snippet(hit.b, q), q));
    } else {
      main.appendChild(document.createTextNode(hit.t));
    }
    a.appendChild(main);

    // مسار المكان: القسم ← الصفحة/القسم الفرعي
    if (hit.s) {
      const where = document.createElement('small');
      where.className = 'search__where';
      where.textContent = normalize(hit.t).includes(q) && hit.s === hit.t ? hit.s : `${hit.s} ← ${hit.t}`;
      a.appendChild(where);
    }

    li.appendChild(a);
    resultsEl.appendChild(li);
  });
}

/* لمّا يوصل من نتيجة بحث: الكلمة نفسها بتتعلّم، والصفحة بتوقف عندها
   مش عند أول الصفحة. التمرير بيتكرر لحد ما الصفحة تستقر (الصور بتتمدّد). */
function landFromSearch() {
  const word = normalize(new URLSearchParams(window.location.search).get('q') || '');
  const hash = decodeURIComponent(window.location.hash.replace('#', ''));
  if (!word) return true;
  /* مفيش مرساة: بندوّر في الصفحة كلها، لأن مش كل حاجة جوه main */
  const root = (hash && document.getElementById(hash)) || document.querySelector('main') || document.body;
  if (!root) return false;

  /* الكلمة ممكن تكون متقسّمة على أكتر من عنصر: «لقطات PLATO» على صفحة الميديا
     «لقطات» في عقدة نص، و«PLATO» في عنصر العلامة جنبها. فلو الجملة كلها مش
     موجودة في عقدة واحدة، بننوّر أطول جزء منها موجود. */
  const needles = [word];
  const parts = word.split(' ').filter(Boolean);
  for (let n = parts.length - 1; n >= 1; n -= 1) needles.push(parts.slice(0, n).join(' '));

  let hit: HTMLElement | null = root.querySelector('mark.search__land');
  let needle = word;
  for (const candidate of hit ? [] : needles) {
    needle = candidate;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent || /^(SCRIPT|STYLE|MARK|TEXTAREA)$/.test(parent.tagName)) return NodeFilter.FILTER_REJECT;
        return normalize(node.nodeValue || '').includes(needle) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      },
    });
    let node = walker.nextNode() as Text | null;
    while (node && !hit) {
      const spans = locate(node.nodeValue || '', needle);
      if (spans.length) {
        const [from, to] = spans[0];
        const range = document.createRange();
        range.setStart(node, from);
        range.setEnd(node, to);
        const mark = document.createElement('mark');
        mark.className = 'search__land';
        try {
          range.surroundContents(mark);
          hit = mark;
        } catch {
          hit = null;
        }
      }
      node = walker.nextNode() as Text | null;
    }
  }
  if (!hit) return false;

  const header = document.querySelector('header');
  const offset = (header instanceof HTMLElement ? header.offsetHeight : 0) + 28;
  /* الكلمة ممكن تكون جوه خطوة مخفية (زي أسئلة اعرف القسم): بنوقف على البلوك نفسه */
  const box = hit.getBoundingClientRect();
  const anchor: HTMLElement = box.width === 0 && box.height === 0 ? root : hit;
  let tries = 0;
  const settle = () => {
    const top = anchor.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo(0, Math.max(0, top));
    if (++tries < 8) window.setTimeout(settle, 220);
  };
  settle();
  hit.classList.add('is-search-land');
  return true;
}

/* بعض الصفحات بتبني محتواها بعد التحميل (الأجيال، الميديا)، والبناء ده بيمسح
   العلامة. فالمحاولة بتتكرر شوية ثواني، وكل مرة بتحط العلامة لو مش موجودة. */
let landTries = 0;
let landRunning = false;
const tryLand = () => {
  if (landRunning) return;
  landRunning = true;
  landTries = 0;
  const again = () => {
    landFromSearch();
    landTries += 1;
    if (landTries < 16) window.setTimeout(again, 500);
    else landRunning = false;
  };
  again();
};
window.addEventListener('hashchange', tryLand);
window.addEventListener('load', tryLand);
if (document.readyState === 'complete') tryLand();

function openSearch() {
  if (!searchEl) return;
  loadIndex();
  lastFocused = document.activeElement as HTMLElement;
  searchEl.classList.add('is-open');
  searchEl.setAttribute('aria-hidden', 'false');
  body.classList.add('is-locked');
  window.setTimeout(() => searchInput?.focus(), 120);
}

function closeSearch() {
  if (!searchEl || !searchEl.classList.contains('is-open')) return;
  searchEl.classList.remove('is-open');
  searchEl.setAttribute('aria-hidden', 'true');
  body.classList.remove('is-locked');
  if (searchInput) searchInput.value = '';
  render('');
  lastFocused?.focus({ preventScroll: true });
}

document.querySelectorAll('[data-search-open]').forEach((btn) => {
  btn.addEventListener('click', openSearch);
});
document.querySelectorAll('[data-search-close]').forEach((el) => {
  el.addEventListener('click', closeSearch);
});
searchInput?.addEventListener('input', () => render(searchInput.value));

/* -------------------------- حوار الإدارة -------------------------- */
const adminDialog = document.getElementById('admin-dialog') as HTMLDialogElement | null;

document.querySelectorAll('[data-admin-open]').forEach((btn) => {
  btn.addEventListener('click', () => {
    closeSidebar();
    adminDialog?.showModal();
  });
});
document.querySelector('[data-admin-close]')?.addEventListener('click', () => adminDialog?.close());

/* --------------------------- شاشة الوداع --------------------------- */
const farewell = document.getElementById('farewell');

const logoutDialog = document.getElementById('logout-dialog') as HTMLDialogElement | null;

document.querySelectorAll('[data-farewell]').forEach((btn) => {
  btn.addEventListener('click', () => {
    closeSidebar();
    logoutDialog?.showModal();
  });
});
document.getElementById('logout-no')?.addEventListener('click', () => logoutDialog?.close());
document.getElementById('logout-yes')?.addEventListener('click', () => {
  logoutDialog?.close();
  try {
    ['plato-admin-tries', 'plato-admin-lock', 'plato-admin-session'].forEach((k) => localStorage.removeItem(k));
  } catch {
    /* التخزين مقفول */
  }
  farewell?.classList.add('is-open');
  farewell?.setAttribute('aria-hidden', 'false');
  body.classList.add('is-locked');
});

/* ------------------- سؤال الافتتاح والطريق ------------------- */
const PATH_KEY = 'plato-path';
const pathValue = (() => {
  try {
    return sessionStorage.getItem(PATH_KEY) || '';
  } catch {
    return '';
  }
})();

const applyPath = (value: string) => {
  document.body.dataset.path = value;
  document.querySelectorAll<HTMLElement>('[data-path]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.path === value));
  });
};

if (pathValue) applyPath(pathValue);

/* خيارات «أنت من شُعبة إيه؟» بس. body و nav بيحملوا data-path كحالة،
   ولو اتسمع لهم أي كليك في أي حتة في الصفحة بيودّي على قسم الفلسفة. */
document.querySelectorAll<HTMLElement>('button[data-path]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const value = btn.dataset.path || '';
    try {
      sessionStorage.setItem(PATH_KEY, value);
    } catch {
      /* التخزين مقفول */
    }
    applyPath(value);
    const ask = document.getElementById('ask');
    if (ask) ask.classList.add('is-answered');
    if (value === 'branch') {
      window.location.href = `${BASE}philosophy/#matcher`;
      return;
    }
    if (value === 'family') {
      window.location.href = `${BASE}about/`;
      return;
    }
    if (value === 'ask') {
      const panel = document.getElementById('ask-panel');
      if (panel) {
        panel.hidden = false;
        panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  });
});

/* ------------------- «أنت من شُعبة إيه؟» ------------------- */
const matcher = document.querySelector<HTMLElement>('[data-matcher]');
if (matcher) {
  const steps = [...matcher.querySelectorAll<HTMLElement>('.matcher__step')];
  const result = matcher.querySelector<HTMLElement>('[data-result]');
  const link = matcher.querySelector<HTMLElement>('[data-result-link]');
  const names: Record<string, string> = {
    general: 'الشُّعبة العامة',
    science: 'شُعبة تاريخ العلوم وفلسفتها',
    politics: 'شُعبة فلسفة السياسة',
  };
  const scores: Record<string, number> = {};
  let index = 0;
  const show = (i: number) => {
    steps.forEach((el, n) => (el.hidden = n !== i));
    if (result) result.hidden = true;
  };
  matcher.querySelectorAll<HTMLElement>('.matcher__opt').forEach((opt) => {
    opt.addEventListener('click', () => {
      const key = opt.dataset.key || '';
      scores[key] = (scores[key] || 0) + 1;
      index += 1;
      if (index < steps.length) {
        show(index);
        return;
      }
      const best = Object.entries(scores).sort((a, b) => b[1] - a[1])[0]?.[0] || 'general';
      steps.forEach((el) => (el.hidden = true));
      if (link) {
        link.setAttribute('href', `#${best}`);
        link.textContent = names[best] || '';
        link.setAttribute('aria-label', `افتح صفحة ${names[best] || ''}`);
      }
      if (result) {
        result.hidden = false;
        result.setAttribute('data-best', best);
      }
      document.querySelectorAll<HTMLElement>('.shubab__card').forEach((card) => {
        card.classList.toggle('is-best', card.id === best);
      });
    });
  });
  matcher.querySelector('[data-restart]')?.addEventListener('click', () => {
    Object.keys(scores).forEach((k) => delete scores[k]);
    index = 0;
    show(0);
    document.querySelectorAll('.shubab__card').forEach((c) => c.classList.remove('is-best'));
  });
}

/* ------------------- الرفّ: سحب + سناب ------------------- */
document.querySelectorAll<HTMLElement>('.shelf__row').forEach((row) => {
  let down = false;
  let startX = 0;
  let startScroll = 0;
  let moved = 0;
  row.addEventListener('pointerdown', (e) => {
    down = true;
    moved = 0;
    startX = e.clientX;
    startScroll = row.scrollLeft;
    row.classList.add('is-dragging');
  });
  row.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - startX;
    moved = Math.max(moved, Math.abs(dx));
    row.scrollLeft = startScroll - dx;
  });
  const end = () => {
    if (!down) return;
    down = false;
    row.classList.remove('is-dragging');
  };
  row.addEventListener('pointerup', end);
  row.addEventListener('pointercancel', end);
  row.addEventListener('pointerleave', end);
  row.addEventListener('click', (e) => {
    if (moved > 6) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
});

/* ------------------- اللهب بيبقى عمود حجر (مع السكرول) ------------------- */
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduce) {
  let frame = 0;
  const slogans = [...document.querySelectorAll<HTMLElement>('.slogan__text')];
  const paintMorph = () => {
    frame = 0;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    document.body.style.setProperty('--morph', p.toFixed(3));
    const mid = window.innerHeight / 2;
    slogans.forEach((el) => {
      const r = el.getBoundingClientRect();
      const d = (r.top + r.height / 2 - mid) / window.innerHeight;
      const k = Math.max(-1, Math.min(1, d));
      el.style.transform = `translateY(${(k * -6).toFixed(1)}px)`;
      el.style.opacity = String(1 - Math.min(0.28, Math.abs(k) * 0.3));
    });
  };
  window.addEventListener('scroll', () => {
    if (!frame) frame = window.requestAnimationFrame(paintMorph);
  }, { passive: true });
  paintMorph();
}

/* ------------------- «اقرأ المزيد» للنصوص الطويلة ------------------- */
document.querySelectorAll<HTMLElement>('#main .prose').forEach((prose) => {
  const paras = prose.querySelectorAll(':scope > p');
  if (paras.length < 3) return;
  if (prose.getBoundingClientRect().height < 460) return;
  prose.classList.add('is-clamped');
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'read-more';
  btn.textContent = 'اقرأ المزيد';
  btn.setAttribute('aria-expanded', 'false');
  btn.addEventListener('click', () => {
    const open = prose.classList.toggle('is-open');
    prose.classList.toggle('is-clamped', !open);
    btn.textContent = open ? 'اقرأ أقل' : 'اقرأ المزيد';
    btn.setAttribute('aria-expanded', String(open));
    if (!open) prose.scrollIntoView({ block: 'start', behavior: 'smooth' });
  });
  prose.after(btn);
});

/* ------------------------------ المشاركة ------------------------------ */
document.querySelectorAll<HTMLElement>('[data-share]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const url = window.location.href;
    const title = btn.dataset.shareTitle || document.title;
    const note = btn.parentElement?.querySelector('.share__note');
    const say = (text: string) => {
      if (!note) return;
      note.textContent = text;
      window.setTimeout(() => {
        note.textContent = '';
      }, 2400);
    };
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        /* المستخدم قفل نافذة المشاركة */
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      say('اتنقل لينك الصفحة');
    } catch {
      say('انسخ اللينك من شريط العنوان');
    }
  });
});

/* ------------------------------ الرفّ ------------------------------ */
const bookPanel = document.getElementById('book-panel');
const books = document.querySelectorAll<HTMLElement>('.book');

function selectBook(book: HTMLElement) {
  books.forEach((b) => b.setAttribute('aria-pressed', b === book ? 'true' : 'false'));
  if (!bookPanel) return;
  const year = bookPanel.querySelector('#book-year');
  const head = bookPanel.querySelector('#book-head');
  const vice = bookPanel.querySelector('#book-vice');
  if (year) year.textContent = book.dataset.year || '';
  if (head) head.textContent = book.dataset.head || '';
  if (vice) vice.textContent = book.dataset.vice || '';
}

books.forEach((book) => {
  book.addEventListener('click', () => selectBook(book));
});

/* ----------------------------- الأرقام ----------------------------- */
const counters = document.querySelectorAll<HTMLElement>('[data-count]');

function runCounter(el: HTMLElement) {
  const target = Number(el.dataset.count || '0');
  if (reduceMotion || !Number.isFinite(target)) {
    el.textContent = String(target);
    return;
  }
  const duration = 900;
  const start = performance.now();
  const tick = (now: number) => {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = String(Math.round(target * eased));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

if ('IntersectionObserver' in window && counters.length) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          runCounter(entry.target as HTMLElement);
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 },
  );
  counters.forEach((el) => io.observe(el));
}

/* --------------------- الدوك لما الفوتر يبان --------------------- */
const dockAside = document.querySelector<HTMLElement>('.dock');
const footerSeen = document.querySelector<HTMLElement>('.footer');
if (dockAside && footerSeen && 'IntersectionObserver' in window) {
  const dockIo = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => dockAside.classList.toggle('is-aside', entry.isIntersecting));
    },
    { threshold: 0.02 },
  );
  dockIo.observe(footerSeen);
}

/* ------------------------------ مفاتيح ------------------------------ */
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  closeSearch();
  closeSidebar();
});


/* --------------------------- حركة عند النزول --------------------------- */
const revealTargets = document.querySelectorAll<HTMLElement>(
  '.sec, .stage, .shubab__card, .tl__item, .mosaic__card, .pull, .shelf-hero',
);
if (!reduceMotion && 'IntersectionObserver' in window && revealTargets.length) {
  const ro = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          ro.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
  );
  revealTargets.forEach((el) => {
    el.classList.add('reveal');
    ro.observe(el);
  });
}

/* --------------------- حالة التنقل النشطة مع الهاش --------------------- */
/* عناصر التنقل اللي بتوصل لهاش جوه صفحة (زي «القيادات» → /archive#shelf)
   مينفعش تتحدد من السيرفر، فالتحقق هنا بعد التحميل ومع كل تغيير في الهاش. */
const hashNavItems = Array.from(document.querySelectorAll<HTMLElement>('[data-nav-path]'));
if (hashNavItems.length) {
  const rawHashes =
    document.querySelector('[data-leadership-hashes]')?.getAttribute('data-leadership-hashes') || '';
  const leadership = new Set(rawHashes.split(',').filter(Boolean));
  const normPath = (p: string) => p.replace(/\/$/, '') || '/';

  const syncNav = () => {
    const path = normPath(window.location.pathname);
    const hash = window.location.hash;
    const inLeadership = leadership.has(hash);
    hashNavItems.forEach((el) => {
      const target = el.getAttribute('data-nav-path') || '';
      const [targetPath, targetHash] = target.split('#');
      if (normPath(targetPath) !== path) return;
      const on = targetHash ? inLeadership : !inLeadership;
      if (on) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
      const cls = el.getAttribute('data-nav-class');
      if (cls) el.classList.toggle(cls, on);
    });
  };

  syncNav();
  window.addEventListener('hashchange', syncNav);
}
