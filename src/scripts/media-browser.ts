/* متصفح الميديا: ألبوم ← مجلد ← صورة، كله في نفس الصفحة.
   مفيش تحميل لأي صورة إلا لما المستوى بتاعها يفتح. */

type Item = { src: string; thumb: string; w: number; h: number; title?: string; note?: string; poster?: string };
type Group = { id: string; title: string; kind: 'photo' | 'video'; count: string; items: Item[] };
type Album = { id: string; title: string; count: string; cover: string; groups: Group[] };

const boot = () => {
  const root = document.querySelector('[data-media-browser]') as HTMLElement | null;
  const raw = document.getElementById('mb-data');
  if (!root || !raw) return;
  const albums: Album[] = JSON.parse(raw.textContent || '[]');
  const base = document.documentElement.getAttribute('data-base') || '/';
  const AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  const ar = (n: number) => String(n).split('').map((d) => AR[Number(d)] ?? d).join('');
  /* أرقام عربي-هندي في أي عنوان جاي من البيانات، زي باقي الموقع */
  const arText = (t: string) => t.replace(/[0-9]/g, (d) => AR[Number(d)] ?? d);
  const grid = root.querySelector('[data-mb-grid]') as HTMLElement;
  const stage = root.querySelector('[data-mb-stage]') as HTMLElement;
  const bar = root.querySelector('[data-mb-bar]') as HTMLElement;
  const backBtn = root.querySelector('[data-mb-back]') as HTMLButtonElement;
  const backLabel = root.querySelector('[data-mb-back-label]') as HTMLElement;
  const crumb = root.querySelector('[data-mb-crumb]') as HTMLElement;
  const viewer = root.querySelector('[data-mb-viewer]') as HTMLDialogElement;
  const vImg = root.querySelector('[data-mb-img]') as HTMLImageElement;
  const vCap = root.querySelector('[data-mb-cap]') as HTMLElement;
  const vPrev = root.querySelector('[data-mb-prev]') as HTMLButtonElement;
  const vNext = root.querySelector('[data-mb-next]') as HTMLButtonElement;
  const vClose = root.querySelector('[data-mb-close]') as HTMLButtonElement;
  const media = root.querySelector('[data-mb-media]') as HTMLElement;

  let level: 'albums' | 'folders' | 'items' = 'albums';
  let album: Album | null = null;
  let group: Group | null = null;
  let lastFocus: HTMLElement | null = null;

  /* العنوان بيفضل مكتوب فيه الألبوم المفتوح، عشان اللينك يوصّل لنفس المكان */
  const setHash = (id: string | null) => {
    try {
      const next = id ? `#album-${id}` : `${location.pathname}${location.search}`;
      if (id && location.hash === next) return;
      if (!id && !location.hash) return;
      history.replaceState(null, '', next);
    } catch {
      /* المتصفح رافض */
    }
  };

  const el = (tag: string, cls?: string, text?: string) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };

  const setStage = (on: boolean) => {
    grid.hidden = on;
    stage.hidden = !on;
    bar.hidden = !on;
  };

  const paintCrumb = () => {
    const parts = ['كل الألبومات'];
    if (album) parts.push(arText(album.title));
    if (group && level === 'items' && group.title !== album?.title) parts.push(arText(group.title));
    crumb.textContent = parts.join(' / ');
    backLabel.textContent = 'رجوع';
  };

  const folderCard = (g: Group) => {
    const b = el('button', 'album-card album-card--link') as HTMLButtonElement;
    b.type = 'button';
    const cover = el('span', 'album-card__cover photo');
    const img = el('img') as HTMLImageElement;
    const first = g.items[0];
    img.src = `${base}assets/${first.thumb}`;
    img.alt = g.title;
    img.width = 820;
    img.height = Math.round((820 * first.h) / first.w);
    img.loading = 'lazy';
    img.decoding = 'async';
    cover.appendChild(img);
    const body = el('span', 'album-card__body');
    body.appendChild(el('span', 'album-card__title', arText(g.title)));
    body.appendChild(el('span', 'album-card__count', g.count));
    b.append(cover, body);
    b.addEventListener('click', () => openGroup(g));
    return b;
  };

  const tile = (it: Item, i: number, g: Group) => {
    const b = el('button', g.kind === 'video' ? 'mb__tile mb__tile--video' : 'mb__tile') as HTMLButtonElement;
    b.type = 'button';
    const img = el('img') as HTMLImageElement;
    img.src = `${base}assets/${it.thumb}`;
    img.alt = it.title || '';
    img.loading = 'lazy';
    img.decoding = 'async';
    const w = 820;
    img.width = w;
    img.height = Math.round((w * it.h) / it.w);
    b.appendChild(img);
    if (g.kind === 'video') {
      const play = el('span', 'mb__play');
      play.setAttribute('aria-hidden', 'true');
      b.appendChild(play);
      if (it.note) b.appendChild(el('span', 'mb__note', it.note));
    }
    b.setAttribute('aria-label', it.title ? arText(it.title) : g.kind === 'video' ? 'تشغيل الفيديو' : 'فتح الصورة');
    b.addEventListener('click', () => (g.kind === 'video' ? playVideo(it) : openViewer(g, i)));
    return b;
  };

  const openAlbum = (a: Album) => {
    album = a;
    lastFocus = document.activeElement as HTMLElement;
    stage.replaceChildren();
    if (a.groups.length === 1) {
      group = a.groups[0];
      level = 'items';
      stage.appendChild(itemsGrid(group));
    } else {
      group = null;
      level = 'folders';
      const wrap = el('div', 'albums albums--folders');
      a.groups.forEach((g) => wrap.appendChild(folderCard(g)));
      stage.appendChild(wrap);
    }
    setStage(true);
    paintCrumb();
    setHash(a.id);
    scrollToTop();
    backBtn.focus({ preventScroll: true });
  };

  const itemsGrid = (g: Group) => {
    const wrap = el('div', g.kind === 'video' ? 'mb__grid mb__grid--video' : 'mb__grid');
    g.items.forEach((it, i) => wrap.appendChild(tile(it, i, g)));
    return wrap;
  };

  const scrollToTop = () => {
    const top = root.getBoundingClientRect().top + window.scrollY - 74;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  };

  const openGroup = (g: Group) => {
    group = g;
    level = 'items';
    stage.replaceChildren(itemsGrid(g));
    paintCrumb();
    backBtn.focus({ preventScroll: true });
  };

  const back = () => {
    if (viewer.open) { viewer.close(); return; }
    if (level === 'items' && album && album.groups.length > 1) {
      group = null;
      level = 'folders';
      stage.replaceChildren();
      const wrap = el('div', 'albums albums--folders');
      album.groups.forEach((g) => wrap.appendChild(folderCard(g)));
      stage.appendChild(wrap);
      paintCrumb();
      return;
    }
    album = null;
    group = null;
    level = 'albums';
    stage.replaceChildren();
    setStage(false);
    paintCrumb();
    setHash(null);
    (lastFocus || (grid.querySelector('button') as HTMLElement | null))?.focus({ preventScroll: true });
  };

  /* عارض الصورة */
  let vi = 0;
  const openViewer = (g: Group, i: number) => {
    group = g;
    vi = i;
    if (!media.contains(vImg)) media.replaceChildren(vImg);
    const it = g.items[i];
    vImg.src = `${base}assets/${it.src}`;
    vImg.alt = it.title ? arText(it.title) : '';
    vCap.textContent = `${ar(i + 1)} من ${ar(g.items.length)}`;
    vPrev.hidden = vNext.hidden = g.items.length < 2;
    if (!viewer.open) viewer.showModal();
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.classList.add('mb-viewing');
  };

  const step = (d: number) => {
    if (!group) return;
    vi = (vi + d + group.items.length) % group.items.length;
    if (!media.contains(vImg)) media.replaceChildren(vImg);
    const it = group.items[vi];
    vImg.src = `${base}assets/${it.src}`;
    vCap.textContent = `${ar(vi + 1)} من ${ar(group.items.length)}`;
  };

  const playVideo = (it: Item) => {
    const wrap = el('div', 'mb__player');
    const v = el('video', 'mb__video') as HTMLVideoElement;
    v.controls = true;
    v.playsInline = true;
    v.preload = 'metadata';
    v.poster = `${base}assets/${it.poster || it.thumb}`;
    v.src = `${base}assets/${it.src}`;
    wrap.appendChild(v);
    vCap.textContent = it.title ? arText(it.title) : '';
    vPrev.hidden = vNext.hidden = true;
    media.replaceChildren(wrap);
    if (!viewer.open) viewer.showModal();
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.classList.add('mb-viewing');
    void v.play().catch(() => {});
  };

  vPrev.addEventListener('click', () => step(-1));
  vNext.addEventListener('click', () => step(1));
  vClose.addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => {
    document.documentElement.style.overflow = '';
    document.documentElement.classList.remove('mb-viewing');
    const vv = viewer.querySelector('video');
    if (vv) { vv.pause(); vv.removeAttribute('src'); vv.load(); }
    media.replaceChildren(vImg);
  });
  viewer.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') step(1);
    if (e.key === 'ArrowRight') step(-1);
  });

  /* سحب بالإصبع بين الصور */
  let sx = 0, sy = 0, moved = false;
  viewer.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    sx = e.touches[0].clientX; sy = e.touches[0].clientY; moved = false;
  }, { passive: true });
  viewer.addEventListener('touchmove', () => { moved = true; }, { passive: true });
  viewer.addEventListener('touchend', (e) => {
    if (!moved || viewer.querySelector('video')) return;
    const dx = e.changedTouches[0].clientX - sx;
    const dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) step(dx > 0 ? -1 : 1);
  }, { passive: true });

  backBtn.addEventListener('click', back);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !viewer.open && level !== 'albums') { e.preventDefault(); back(); }
  });

  /* أي كارت غلاف بيفتح ألبومه، حتى لو الكارت نفسه اتستبدل بعد التحميل */
  root.addEventListener('click', (e) => {
    const card = (e.target as Element | null)?.closest?.('[data-mb-album]') as HTMLElement | null;
    if (!card || !root.contains(card)) return;
    const a = albums.find((x) => x.id === card.dataset.mbAlbum);
    if (a && a.groups.length) openAlbum(a);
  });

  /* لينك قديم على ألبوم: /archive/media/#album-philosophers يفتح المستوى بتاعه */
  const fromHash = () => {
    const id = location.hash.replace('#album-', '');
    if (!location.hash.startsWith('#album-')) return;
    const a = albums.find((x) => x.id === id);
    if (a && a.groups.length) openAlbum(a);
  };
  window.addEventListener('hashchange', fromHash);
  fromHash();
};

/* الموديول بيشتغل بعد ما الصفحة تكون جاهزة، ولو اتأخر بيستنى */
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
else boot();
