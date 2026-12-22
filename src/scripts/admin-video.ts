/* لوحة الفيلم: استبدال ملف الفيلم والبوستر، وتحرير السطر اللي تحته.
   الرفع بيمشي على نفس مسار الصور (assets/video)، والنشر بيكتب مفتاح video في site.json. */
import { resolveSiteData } from './site-data';
import { publishSitePatch, uploadAsset } from './admin-store';

const h = (tag: string, cls: string, text?: string) => {
  const el = document.createElement(tag);
  el.className = cls;
  if (text) el.textContent = text;
  return el;
};

const hash = (s: string) => {
  let n = 5381;
  for (let i = 0; i < s.length; i += 97) n = ((n * 33) ^ s.charCodeAt(i)) >>> 0;
  return n.toString(36).slice(0, 6);
};

const toBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result || '').split(',')[1] || '');
    r.onerror = () => reject(new Error('read'));
    r.readAsDataURL(file);
  });

export function videoEditor() {
  const host = document.getElementById('video-panel');
  if (!host) return;

  const state = { url: '', poster: '', caption: '', light: '' };

  const current = h('p', 'admin__note');
  const captionField = h('label', 'admin__field');
  const captionLabel = h('span', '', 'السطر تحت العنوان (فوق الفيلم)');
  const captionInput = document.createElement('input');
  captionInput.type = 'text';
  captionInput.dir = 'auto';
  captionField.append(captionLabel, captionInput);

  const filmField = h('label', 'admin__field');
  filmField.append(h('span', '', 'استبدال الفيلم (mp4)'));
  const filmInput = document.createElement('input');
  filmInput.type = 'file';
  filmInput.accept = 'video/mp4';
  filmField.append(filmInput);

  const lightField = h('label', 'admin__field');
  lightField.append(h('span', '', 'النسخة الخفيفة (mp4)'));
  const lightInput = document.createElement('input');
  lightInput.type = 'file';
  lightInput.accept = 'video/mp4';
  lightField.append(lightInput);

  const posterField = h('label', 'admin__field');
  posterField.append(h('span', '', 'بوستر الفيلم (صورة)'));
  const posterInput = document.createElement('input');
  posterInput.type = 'file';
  posterInput.accept = 'image/jpeg,image/png,image/webp';
  posterField.append(posterInput);

  const tools = h('div', 'admin__tools');
  const push = h('button', 'btn btn--solid', 'نشر الفيلم') as HTMLButtonElement;
  push.type = 'button';
  tools.append(push);
  const status = h('p', 'admin__status');
  status.setAttribute('role', 'status');

  const grid = h('div', 'admin__grid');
  grid.append(captionField, filmField, lightField, posterField);

  host.append(
    h('h3', 'admin__pass-title', 'فيلم الرئيسية'),
    h('p', 'admin__note', 'الفيلم اللي في بلوك الفيديو على الرئيسية. الرفع بيحل محل الملف القديم، والنشر بيحدّث الموقع.'),
    current,
    grid,
    tools,
    status,
  );

  const paint = () => {
    current.textContent = state.url ? `الملف الحالي: ${state.url}` : 'مفيش فيلم منشور.';
    captionInput.value = state.caption;
  };

  void resolveSiteData().then(({ data }) => {
    const v = data.video;
    if (v) {
      state.url = v.url || '';
      state.poster = v.poster || '';
      state.caption = v.caption || '';
      state.light = v.light || '';
    }
    paint();
  });

  push.addEventListener('click', async () => {
    push.disabled = true;
    status.dataset.state = '';
    const caption = captionInput.value.trim();
    let url = state.url;
    let poster = state.poster;
    let light = state.light;

    const film = filmInput.files?.[0];
    if (film) {
      status.textContent = 'بنرفع الفيلم…';
      const b64 = await toBase64(film);
      const name = `plato-intro-${hash(b64)}.mp4`;
      const up = await uploadAsset(`public/assets/video/${name}`, b64, 'فيلم الرئيسية من لوحة الإدارة');
      if (!up.ok) {
        status.textContent = `الفيلم ما اترفعش: ${up.message}`;
        status.dataset.state = 'err';
        push.disabled = false;
        return;
      }
      url = `/assets/video/${name}`;
    }

    const cover = posterInput.files?.[0];
    if (cover) {
      status.textContent = 'بنرفع البوستر…';
      const b64 = await toBase64(cover);
      const ext = (cover.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
      const name = `plato-intro-poster-${hash(b64)}.${ext}`;
      const up = await uploadAsset(`public/assets/video/${name}`, b64, 'بوستر الفيلم من لوحة الإدارة');
      if (!up.ok) {
        status.textContent = `البوستر ما اترفعش: ${up.message}`;
        status.dataset.state = 'err';
        push.disabled = false;
        return;
      }
      poster = `/assets/video/${name}`;
    }

    const lightFile = lightInput.files?.[0];
    if (lightFile) {
      status.textContent = 'بنرفع النسخة الخفيفة…';
      const b64 = await toBase64(lightFile);
      const name = `plato-intro-light-${hash(b64)}.mp4`;
      const up = await uploadAsset(`public/assets/video/${name}`, b64, 'نسخة خفيفة من فيلم الرئيسية');
      if (!up.ok) {
        status.textContent = `النسخة الخفيفة ما اترفعتش: ${up.message}`;
        status.dataset.state = 'err';
        push.disabled = false;
        return;
      }
      light = `/assets/video/${name}`;
    }

    status.textContent = 'بننشر…';
    const patch: Record<string, unknown> = { video: { url, caption } };
    if (poster) (patch.video as Record<string, unknown>).poster = poster;
    if (light) (patch.video as Record<string, unknown>).light = light;
    const res = await publishSitePatch(patch);
    status.textContent = res.message;
    status.dataset.state = res.ok ? 'ok' : 'err';
    if (res.ok) {
      state.url = url;
      state.poster = poster;
      state.caption = caption;
      state.light = light;
      filmInput.value = '';
      posterInput.value = '';
      lightInput.value = '';
      paint();
    }
    push.disabled = false;
  });
}
