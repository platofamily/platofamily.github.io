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
  apply: 'التقديمات',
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
  shelfHero: 'لمحة الأجيال',
  generations: 'الأجيال والقيادات',
  contactList: 'بيانات تواصل',
  applyBlock: 'بلوك التقديم',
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

  function input(labelText: string, value: string, onInput: (v: string) => void, ltr = false) {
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
    lab.appendChild(inp);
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
          }, /href|src|cover|image|poster|year/.test(k))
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
