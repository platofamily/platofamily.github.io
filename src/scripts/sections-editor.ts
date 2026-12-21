/* محرّر الأقسام: هيكل الموقع كله، إضافة وحذف وترتيب وتحرير عناصر حسب النوع. */

type AnySection = { id: string; type: string; [k: string]: any };
type Model = Record<string, AnySection[]>;

const PAGE_LABEL: Record<string, string> = {
  home: 'الرئيسية',
  about: 'احنا مين',
  work: 'بنعمل ايه',
  philosophy: 'قسم الفلسفة',
  archive: 'أرشيف PLATO',
  media: 'ميديا PLATO',
  join: 'خليك معانا',
  apply: 'التقديمات لأسرة PLATO',
};

const TYPE_LABEL: Record<string, string> = {
  hero: 'واجهة',
  textBlock: 'نصوص',
  slogan: 'شعار',
  numbers: 'أرقام',
  finale: 'خاتمة',
  pullQuote: 'اقتباس',
  pullLines: 'سطور اقتباس',
  seasonBar: 'شريط الموسم',
  doors: 'أبواب',
  cardGrid: 'شبكة كروت',
  posterGrid: 'كروت الشُّعب',
  albumGrid: 'شبكة ألبومات',
  photoFlow: 'شبكة صور',
  videoBlock: 'فيديوهات',
  mosaic: 'موزاييك',
  latestList: 'قائمة أنشطة',
  stageList: 'مراحل',
  examMosaic: 'موزاييك امتحانات',
  natureBlock: 'بلوك طبيعة الدراسة',
  branchMatcher: 'محدد الشُّعبة',
  shelfHero: 'القيادة الحالية',
  generations: 'القيادات والأجيال',
  contactList: 'بيانات تواصل',
  applyBlock: 'بلوك التقديم',
  brandTop: 'واجهة العلامة',
  grades: 'جدول التقديرات',
  linkLine: 'سطر بيودّي على صفحة',
};

const FIELD_LABEL: Record<string, string> = {
  heading: 'العنوان',
  title: 'العنوان',
  label: 'التسمية',
  text: 'النص',
  line: 'السطر',
  value: 'القيمة',
  count: 'العدد',
  kind: 'النوع',
  href: 'اللينك',
  src: 'الرابط',
  cover: 'الغلاف',
  image: 'الصورة',
  poster: 'البوستر',
  alt: 'النص البديل',
  q: 'سؤال',
  tone: 'اللون',
  icon: 'الأيقونة',
  note: 'الملاحظة',
  year: 'السنة',
  yearFrom: 'السنة من',
  yearTo: 'السنة إلى',
  head: 'مقرر الأسرة',
  vice: 'نائب مقرر الأسرة',
  paragraphs: 'الفقرات',
  photos: 'الصور',
  videos: 'الفيديوهات',
  items: 'العناصر',
  cards: 'الكروت',
  doors: 'الأبواب',
  stages: 'المراحل',
  blocks: 'البلوكات',
  lines: 'السطور',
  tagline: 'السطر التعريفي',
  primary: 'الزر الأساسي',
  secondary: 'الزر التاني',
  workLabel: 'تسمية مجالات العمل',
  total: 'الإجمالي',
  closedText: 'نص الإغلاق',
  menuLabel: 'اسم قصير في القائمة (اختياري)',
  open: 'مفتوح',
  shareTitle: 'عنوان المشاركة',
  hero: 'نمط الهيرو',
  firstClass: 'ستايل أول فقرة',
  proseClass: 'ستايل النص',
  sectionClass: 'ستايل القسم',
  wrapClass: 'ستايل الحاوية',
  flush: 'بلا هوامش',
  single: 'بلوك واحد',
  mark: 'علامة',
};

const HIDE = new Set(['id', 'type', 'anchor', 'sloganId', 'name', 'current']);

const isObj = (v: any) => v && typeof v === 'object' && !Array.isArray(v);

function label(k: string) {
  return FIELD_LABEL[k] || k;
}

export function sectionsEditor() {
  const root = document.getElementById('ed-root');
  const statusEl = document.getElementById('ed-status');
  if (!root) return;

  const raw = document.documentElement.dataset.base || '/';
  const BASE = raw.endsWith('/') ? raw : `${raw}/`;

  let model: Model = {};
  let page = 'home';

  const say = (msg: string, state: '' | 'ok' | 'err' = '') => {
    if (!statusEl) return;
    statusEl.textContent = msg;
    if (state) statusEl.dataset.state = state;
    else delete statusEl.dataset.state;
  };

  /* ---------- اختيار صورة أو فيديو من ملفات الموقع ---------- */
  let assetList: string[] | null = null;
  let assetDialog: HTMLDialogElement | null = null;

  async function loadAssets(): Promise<string[]> {
    if (assetList) return assetList;
    try {
      const res = await fetch(`${BASE}data/assets-index.json`, { cache: 'no-store' });
      const data = await res.json();
      assetList = Array.isArray(data) ? (data as string[]) : [];
    } catch {
      assetList = [];
    }
    return assetList;
  }

  async function pickAsset(current: string, onPick: (v: string) => void) {
    const list = await loadAssets();
    if (!assetDialog) {
      const dlg = document.createElement('dialog');
      dlg.className = 'dialog picker';
      const bar = document.createElement('div');
      bar.className = 'picker__bar';
      const search = document.createElement('input');
      search.type = 'search';
      search.placeholder = 'دوّر على اسم الصورة…';
      search.className = 'picker__search';
      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'btn btn--ghost';
      close.textContent = 'إغلاق';
      close.addEventListener('click', () => dlg.close());
      bar.appendChild(search);
      bar.appendChild(close);
      const grid = document.createElement('div');
      grid.className = 'picker__grid';
      dlg.appendChild(bar);
      dlg.appendChild(grid);
      document.body.appendChild(dlg);
      assetDialog = dlg;
      (dlg as any).__grid = grid;
      (dlg as any).__search = search;
    }
    const grid = (assetDialog as any).__grid as HTMLElement;
    const search = (assetDialog as any).__search as HTMLInputElement;
    const draw = () => {
      const q = search.value.trim().toLowerCase();
      grid.innerHTML = '';
      list
        .filter((f) => (!q ? true : f.toLowerCase().includes(q)))
        .slice(0, 240)
        .forEach((f) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'picker__item';
          btn.title = f;
          btn.dataset.asset = f;
          if (/\.(mp4|webm|mov)$/i.test(f)) {
            const t = document.createElement('span');
            t.className = 'picker__video';
            t.textContent = 'فيديو';
            btn.appendChild(t);
          } else {
            const img = document.createElement('img');
            img.src = `${BASE}assets/${f}`;
            img.alt = f;
            img.loading = 'lazy';
            btn.appendChild(img);
          }
          const cap = document.createElement('span');
          cap.className = 'picker__cap';
          cap.textContent = f.split('/').pop() || f;
          btn.appendChild(cap);
          btn.addEventListener('click', () => {
            onPick(f);
            assetDialog?.close();
          });
          grid.appendChild(btn);
        });
    };
    search.value = '';
    search.oninput = draw;
    draw();
    /* الصورة الحالية متعلّمة، والشبكة بتوصلها لوحدها */
    const cur = current.replace(/^\/?assets\//, '');
    const hit = cur ? grid.querySelector<HTMLElement>(`[data-asset="${CSS.escape(cur)}"]`) : null;
    if (hit) {
      hit.classList.add('is-current');
      hit.scrollIntoView({ block: 'center' });
    }
    assetDialog.showModal();
  }

  function input(labelText: string, value: string, onInput: (v: string) => void, ltr = false, pickable = false) {
    const lab = document.createElement('label');
    lab.className = 'ed__field';
    const sp = document.createElement('span');
    sp.textContent = labelText;
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.dir = ltr ? 'ltr' : 'auto';
    inp.value = value;
    inp.addEventListener('input', () => onInput(inp.value));
    lab.appendChild(sp);
    const row = document.createElement('div');
    row.className = 'ed__row';
    row.appendChild(inp);
    if (pickable) {
      const pick = document.createElement('button');
      pick.type = 'button';
      pick.className = 'ed__pick';
      pick.textContent = 'اختيار';
      pick.addEventListener('click', () => {
        void pickAsset(inp.value, (v) => {
          inp.value = v;
          onInput(v);
        });
      });
      row.appendChild(pick);
    }
    lab.appendChild(row);
    return lab;
  }

  function area(labelText: string, values: string[], onChange: (v: string[]) => void) {
    const lab = document.createElement('label');
    lab.className = 'ed__field ed__field--area';
    const sp = document.createElement('span');
    sp.textContent = labelText;
    const ta = document.createElement('textarea');
    ta.rows = Math.min(8, Math.max(2, values.length));
    ta.value = values.join('\n');
    ta.addEventListener('input', () => onChange(ta.value.split('\n').filter((x) => x.trim() !== '')));
    lab.appendChild(sp);
    lab.appendChild(ta);
    return lab;
  }

  function objectFields(obj: any, container: HTMLElement, depth: number) {
    Object.keys(obj).forEach((k) => {
      if (HIDE.has(k) && depth === 0) return;
      const v = obj[k];
      if (typeof v === 'string' || typeof v === 'number') {
        container.appendChild(
          input(label(k), String(v), (val) => {
            obj[k] = typeof v === 'number' ? Number(val) || 0 : val;
          }, /href|src|cover|image|poster|year/.test(k), /^(image|src|cover|poster|thumb|photo)$/i.test(k))
        );
        return;
      }
      if (typeof v === 'boolean') {
        const lab = document.createElement('label');
        lab.className = 'ed__check';
        const box = document.createElement('input');
        box.type = 'checkbox';
        box.checked = v;
        box.addEventListener('change', () => (obj[k] = box.checked));
        const t = document.createElement('span');
        t.textContent = label(k);
        lab.appendChild(box);
        lab.appendChild(t);
        container.appendChild(lab);
        return;
      }
      if (Array.isArray(v) && v.every((x) => typeof x === 'string')) {
        container.appendChild(area(label(k), v as string[], (arr) => (obj[k] = arr)));
        return;
      }
      if (Array.isArray(v) && v.every(isObj) && depth < 2) {
        const box = document.createElement('div');
        box.className = 'ed__sub';
        const h = document.createElement('p');
        h.className = 'ed__subtitle';
        h.textContent = label(k);
        box.appendChild(h);
        (v as any[]).forEach((item, i) => {
          const card = document.createElement('div');
          card.className = 'ed__subitem';
          const bar = document.createElement('div');
          bar.className = 'ed__subbar';
          const t = document.createElement('span');
          t.textContent = `${label(k)} ${i + 1}`;
          const del = document.createElement('button');
          del.type = 'button';
          del.className = 'ed__del';
          del.textContent = 'حذف';
          del.addEventListener('click', () => {
            (v as any[]).splice(i, 1);
            render();
          });
          bar.appendChild(t);
          bar.appendChild(del);
          card.appendChild(bar);
          objectFields(item, card, depth + 1);
          box.appendChild(card);
        });
        const add = document.createElement('button');
        add.type = 'button';
        add.className = 'ed__add';
        add.textContent = `إضافة ${label(k)}`;
        add.addEventListener('click', () => {
          (v as any[]).push({});
          render();
        });
        box.appendChild(add);
        container.appendChild(box);
        return;
      }
      if (isObj(v) && depth < 2) {
        const box = document.createElement('div');
        box.className = 'ed__sub';
        const h = document.createElement('p');
        h.className = 'ed__subtitle';
        h.textContent = label(k);
        box.appendChild(h);
        objectFields(v, box, depth + 1);
        container.appendChild(box);
      }
    });
  }

  function sectionCard(sec: AnySection, index: number, list: AnySection[]) {
    const card = document.createElement('details');
    card.className = 'ed__sec';
    card.draggable = true;
    card.dataset.index = String(index);

    const sum = document.createElement('summary');
    const handle = document.createElement('span');
    handle.className = 'ed__handle';
    handle.textContent = '⋮⋮';
    const t = document.createElement('span');
    t.className = 'ed__sectype';
    t.textContent = TYPE_LABEL[sec.type] || sec.type;
    const title = document.createElement('span');
    title.className = 'ed__sectitle';
    title.textContent = String(sec.heading || sec.title || sec.label || sec.text || '').slice(0, 48);
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'ed__del';
    del.textContent = 'حذف القسم';
    del.addEventListener('click', (e) => {
      e.preventDefault();
      list.splice(index, 1);
      render();
    });
    /* بساطة الطلب: سهم لفوق وسهم لتحت، مفيش سحب بالسحب */
    const mkMove = (dir: -1 | 1, glyph: string, label: string) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ed__move';
      b.textContent = glyph;
      b.title = label;
      b.setAttribute('aria-label', label);
      b.disabled = dir === -1 ? index === 0 : index === list.length - 1;
      b.addEventListener('click', (e) => {
        e.preventDefault();
        const to = index + dir;
        if (to < 0 || to >= list.length) return;
        const [moved] = list.splice(index, 1);
        list.splice(to, 0, moved);
        render();
      });
      return b;
    };
    sum.appendChild(mkMove(-1, '▲', 'قدّم القسم'));
    sum.appendChild(mkMove(1, '▼', 'أخّر القسم'));
    sum.appendChild(handle);
    sum.appendChild(t);
    sum.appendChild(title);
    sum.appendChild(del);
    card.appendChild(sum);

    const body = document.createElement('div');
    body.className = 'ed__secbody';
    objectFields(sec, body, 0);
    card.appendChild(body);

    card.addEventListener('dragstart', (e) => {
      card.classList.add('is-drag');
      e.dataTransfer?.setData('text/plain', String(index));
    });
    card.addEventListener('dragend', () => card.classList.remove('is-drag'));
    card.addEventListener('dragover', (e) => {
      e.preventDefault();
      card.classList.add('is-over');
    });
    card.addEventListener('dragleave', () => card.classList.remove('is-over'));
    card.addEventListener('drop', (e) => {
      e.preventDefault();
      card.classList.remove('is-over');
      const from = Number(e.dataTransfer?.getData('text/plain'));
      if (!Number.isFinite(from) || from === index) return;
      const [moved] = list.splice(from, 1);
      list.splice(index, 0, moved);
      render();
    });

    return card;
  }

  function addSection() {
    const box = document.createElement('div');
    box.className = 'ed__addbox';
    const sel = document.createElement('select');
    Object.keys(TYPE_LABEL).forEach((k) => {
      const o = document.createElement('option');
      o.value = k;
      o.textContent = TYPE_LABEL[k];
      sel.appendChild(o);
    });
    const ok = document.createElement('button');
    ok.type = 'button';
    ok.className = 'btn btn--solid admin__mini';
    ok.textContent = 'إضافة';
    ok.addEventListener('click', () => {
      const type = sel.value;
      const sec: AnySection = { id: `s${Date.now().toString(36)}`, type, heading: 'قسم جديد' };
      if (type === 'textBlock') sec.paragraphs = [{ text: '' }];
      if (type === 'photoFlow') sec.photos = [];
      if (type === 'videoBlock') sec.videos = [];
      if (type === 'albumGrid' || type === 'cardGrid' || type === 'latestList' || type === 'numbers') sec.items = [];
      if (type === 'linkLine') { sec.label = 'سطر جديد'; sec.href = '/'; }
      if (type === 'grades' || type === 'brandTop') delete sec.heading;
      (model[page] as AnySection[]).push(sec);
      render();
    });
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'btn btn--ghost admin__mini';
    cancel.textContent = 'إلغاء';
    cancel.addEventListener('click', () => box.remove());
    box.appendChild(sel);
    box.appendChild(ok);
    box.appendChild(cancel);
    root.appendChild(box);
  }

  function render() {
    root.innerHTML = '';
    const nav = document.createElement('div');
    nav.className = 'ed__pages';
    Object.keys(model).forEach((key) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `ed__page${key === page ? ' is-on' : ''}`;
      b.textContent = `${PAGE_LABEL[key] || key} (${(model[key] || []).length})`;
      b.addEventListener('click', () => {
        page = key;
        render();
      });
      nav.appendChild(b);
    });
    root.appendChild(nav);

    const list = (model[page] || []) as AnySection[];
    const wrap = document.createElement('div');
    wrap.className = 'ed__items';
    list.forEach((sec, i) => wrap.appendChild(sectionCard(sec, i, list)));
    root.appendChild(wrap);

    const add = document.createElement('button');
    add.type = 'button';
    add.className = 'ed__add ed__add--section';
    add.textContent = 'إضافة قسم';
    add.addEventListener('click', addSection);
    root.appendChild(add);
  }

  async function load() {
    root.innerHTML = '<p class="admin__status">جاري التحميل…</p>';
    try {
      const res = await fetch(`${BASE}data/pages.json`, { cache: 'no-cache' });
      model = await res.json();
    } catch {
      model = {};
      say('تعذّر تحميل ملف الأقسام.', 'err');
    }
    if (!model.home) page = Object.keys(model)[0] || 'home';
    render();
  }

  (window as any).__platoPages = () => model;
  window.addEventListener('plato:sections-open', () => void load());
  void load();
}
