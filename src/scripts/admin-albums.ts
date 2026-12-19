/* محرّر الألبومات (الإيفنتات): إضافة ألبوم، رفع صور، ترتيب، غلاف، حذف — والنشر على الريبو. */
import { fetchAlbums, publishAlbums, type Album } from './admin-store';

const esc = (s: string) =>
  (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const baseUrl = () => {
  const raw = document.documentElement.dataset.base || '/';
  return raw.endsWith('/') ? raw : `${raw}/`;
};

const assetUrl = (p: string) => (/^https?:/.test(p) ? p : `${baseUrl()}assets/${p}`);

let albums: Album[] = [];
let pending = new Map<string, string>(); // مسار الريبو → base64
let root: HTMLElement | null = null;
let statusEl: HTMLElement | null = null;
let busy = false;

const newId = () => `alb-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

function setStatus(text: string) {
  if (statusEl) statusEl.textContent = text;
}

async function shrink(file: File): Promise<string | null> {
  try {
    const bmp = await createImageBitmap(file);
    const max = 1600;
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const w = Math.max(1, Math.round(bmp.width * scale));
    const h = Math.max(1, Math.round(bmp.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(bmp, 0, 0, w, h);
    const url = canvas.toDataURL('image/jpeg', 0.86);
    return url.split(',')[1] || null;
  } catch {
    return null;
  }
}

function render() {
  if (!root) return;
  if (!albums.length) {
    root.innerHTML = '<p class="admin__status">مفيش ألبومات لسه. اضغط «أضف ألبوم».</p>';
    return;
  }
  root.innerHTML = albums
    .map((a, i) => {
      const photos = a.photos || [];
      const cover = a.cover || photos[0] || '';
      const photoRows = photos
        .map(
          (p, j) => `
        <figure class="albe__ph${p === cover ? ' is-cover' : ''}" data-i="${i}" data-j="${j}">
          <img src="${esc(assetUrl(p))}" alt="" loading="lazy" />
          <figcaption>
            <button type="button" class="btn btn--ghost albe__mini" data-act="ph-up" title="قدّم">↑</button>
            <button type="button" class="btn btn--ghost albe__mini" data-act="ph-down" title="أخّر">↓</button>
            <button type="button" class="btn btn--ghost albe__mini" data-act="ph-cover" title="خليها الغلاف">الغلاف</button>
            <button type="button" class="btn btn--ghost albe__mini" data-act="ph-del" title="احذف الصورة">حذف</button>
          </figcaption>
        </figure>`
        )
        .join('');
      return `
      <article class="albe__card" data-i="${i}">
        <header class="albe__head">
          <div class="albe__cover">${cover ? `<img src="${esc(assetUrl(cover))}" alt="" loading="lazy" />` : '<span>مفيش غلاف</span>'}</div>
          <div class="albe__fields">
            <label class="admin__field"><span>اسم الألبوم</span><input type="text" data-act="title" value="${esc(a.title)}" /></label>
            <label class="admin__field"><span>التاريخ (اختياري)</span><input type="date" dir="ltr" data-act="date" value="${esc(a.date || '')}" /></label>
            <label class="admin__field"><span>الوصف (اختياري)</span><textarea rows="2" data-act="desc">${esc(a.description || '')}</textarea></label>
          </div>
          <div class="albe__ord">
            <button type="button" class="btn btn--ghost albe__mini" data-act="up" ${i === 0 ? 'disabled' : ''} title="قدّم الألبوم">↑</button>
            <button type="button" class="btn btn--ghost albe__mini" data-act="down" ${i === albums.length - 1 ? 'disabled' : ''} title="أخّر الألبوم">↓</button>
            <button type="button" class="btn btn--ghost albe__mini albe__del" data-act="del">احذف الألبوم</button>
          </div>
        </header>
        <div class="albe__photos">${photoRows || '<p class="admin__status">مفيش صور في الألبوم ده لسه.</p>'}</div>
        <label class="btn btn--ghost albe__add">
          <span>أضف صور</span>
          <input type="file" accept="image/*" multiple hidden data-act="files" />
        </label>
        <p class="admin__status">${photos.length ? `${photos.length} صورة` : ''}</p>
      </article>`;
    })
    .join('');
}

async function addPhotos(i: number, files: FileList) {
  const album = albums[i];
  if (!album) return;
  setStatus('بنجهّز الصور…');
  const list = album.photos || [];
  let n = 0;
  for (const file of Array.from(files)) {
    if (!file.type.startsWith('image/')) continue;
    const b64 = await shrink(file);
    if (!b64) continue;
    n += 1;
    const name = `${Date.now().toString(36)}-${n}.jpg`;
    const rel = `albums/${album.id}/${name}`;
    pending.set(`public/assets/${rel}`, b64);
    list.push(rel);
  }
  album.photos = list;
  if (!album.cover) album.cover = album.photos[0] || '';
  album.count = '';
  setStatus(`اتضاف ${n} صورة. اضغط «تطبيق على الموقع» عشان تظهر.`);
  render();
}

function bind() {
  if (!root) return;
  root.addEventListener('click', (ev) => {
    const btn = (ev.target as HTMLElement).closest('button[data-act]') as HTMLButtonElement | null;
    if (!btn) return;
    const act = btn.dataset.act || '';
    const card = btn.closest('.albe__card') as HTMLElement | null;
    const i = card ? Number(card.dataset.i) : -1;
    const fig = btn.closest('.albe__ph') as HTMLElement | null;
    const j = fig ? Number(fig.dataset.j) : -1;
    const album = albums[i];
    if (!album) return;
    const photos = album.photos || [];
    if (act === 'up' && i > 0) {
      [albums[i - 1], albums[i]] = [albums[i], albums[i - 1]];
      render();
    } else if (act === 'down' && i < albums.length - 1) {
      [albums[i + 1], albums[i]] = [albums[i], albums[i + 1]];
      render();
    } else if (act === 'del') {
      if (window.confirm(`تحذف ألبوم «${album.title}»؟ الصور هتفضل في الريبو بس مش هتظهر.`)) {
        albums.splice(i, 1);
        render();
        setStatus('اتحذف من القائمة. اضغط «تطبيق على الموقع» عشان يختفي.');
      }
    } else if (act === 'ph-up' && j > 0) {
      [photos[j - 1], photos[j]] = [photos[j], photos[j - 1]];
      album.photos = photos;
      render();
    } else if (act === 'ph-down' && j >= 0 && j < photos.length - 1) {
      [photos[j + 1], photos[j]] = [photos[j], photos[j + 1]];
      album.photos = photos;
      render();
    } else if (act === 'ph-cover' && j >= 0) {
      album.cover = photos[j];
      render();
      setStatus('الغلاف اتغيّر. اضغط «تطبيق على الموقع».');
    } else if (act === 'ph-del' && j >= 0) {
      const [gone] = photos.splice(j, 1);
      album.photos = photos;
      if (album.cover === gone) album.cover = photos[0] || '';
      render();
      setStatus('الصورة اتشالت من الألبوم. اضغط «تطبيق على الموقع».');
    }
  });

  root.addEventListener('change', (ev) => {
    const input = ev.target as HTMLInputElement;
    if (!input || input.dataset.act !== 'files' || !input.files) return;
    const card = input.closest('.albe__card') as HTMLElement | null;
    const i = card ? Number(card.dataset.i) : -1;
    if (i >= 0) void addPhotos(i, input.files);
  });

  root.addEventListener('input', (ev) => {
    const el = ev.target as HTMLInputElement | HTMLTextAreaElement;
    const act = el.dataset.act;
    if (!act || act === 'files') return;
    const card = el.closest('.albe__card') as HTMLElement | null;
    const i = card ? Number(card.dataset.i) : -1;
    const album = albums[i];
    if (!album) return;
    if (act === 'title') album.title = el.value;
    if (act === 'date') album.date = el.value;
    if (act === 'desc') album.description = el.value;
  });
}

async function push() {
  if (busy) return;
  const bad = albums.find((a) => !a.title.trim());
  if (bad) {
    setStatus('فيه ألبوم من غير اسم. اكتب الاسم الأول.');
    return;
  }
  busy = true;
  setStatus('بنرفع على GitHub…');
  const images = [...pending.entries()].map(([path, base64]) => ({ path, base64 }));
  const clean: Album[] = albums.map((a) => ({
    id: a.id,
    title: a.title.trim(),
    date: a.date || '',
    description: a.description || '',
    cover: a.cover || (a.photos || [])[0] || '',
    count: (a.photos || []).length || (a.videos || []).length ? '' : a.count || '',
    photos: a.photos || [],
    videos: a.videos || [],
    href: a.href || '',
    photosHeading: a.photosHeading || '',
    videosHeading: a.videosHeading || '',
  }));
  const res = await publishAlbums(clean, images);
  busy = false;
  setStatus(res.message);
  if (res.ok) {
    pending = new Map();
    albums = clean;
    render();
  }
}

export async function albumsEditor() {
  root = document.getElementById('alb-root');
  statusEl = document.getElementById('alb-status');
  if (!root) return;
  albums = await fetchAlbums();
  bind();
  render();
  document.getElementById('alb-add')?.addEventListener('click', () => {
    const id = newId();
    albums.push({ id, title: '', date: '', description: '', cover: '', count: '', photos: [], videos: [], href: `#album-${id}` });
    render();
    setStatus('ألبوم جديد. اكتب اسمه وأضف صور.');
  });
  document.getElementById('alb-push')?.addEventListener('click', () => void push());
}
