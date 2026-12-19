// أصول الصور الحقيقية — كلها من فولدر الأصول، وكلها web-ready.
// الترتيب مقصود: الغلاف الأول، وبعده صور الألبوم.

const seq = (n: number, ext = 'webp') => Array.from({ length: n }, (_, i) => `${i + 1}.${ext}`);

export const covers = {
  page: 'covers/cover-page.webp',
  levels: ['covers/cover-level-1.webp', 'covers/cover-level-2.webp', 'covers/cover-level-3.webp', 'covers/cover-level-4.webp'],
};

export const events = {
  cover: 'events/events-cover.webp',
  album: seq(21).map((f) => `events/${f}`),
};

export const exams = {
  cover: 'exams/exams-other-cover.webp',
  album: seq(46).map((f) => `exams/${f}`),
};

export const fayoum = {
  cover: 'fayoum/fayoum-trip-cover.webp',
  album: seq(2).map((f) => `fayoum/${f}`),
};

export const outings = {
  cover: 'outings/outing-cover.webp',
  album: seq(3).map((f) => `outings/${f}`),
};

export const ramadan = {
  cover: 'ramadan/1.webp',
  album: seq(14).map((f) => `ramadan/${f}`),
};

export const brand = {
  avatar: 'brand/admin-avatar-148.webp',
  logo: 'logo/plato-mark.svg',
  statue: 'preload/plato-statue.webp',
};

export const albums = [
  { id: 'ramadan', title: 'إفطار رمضان', cover: ramadan.cover, album: ramadan.album },
  { id: 'fayoum', title: 'رحلة الفيوم', cover: fayoum.cover, album: fayoum.album },
  { id: 'outings', title: 'الخروجات', cover: outings.cover, album: outings.album },
  { id: 'events', title: 'الفعاليات', cover: events.cover, album: events.album },
  { id: 'exams', title: 'الامتحانات', cover: exams.cover, album: exams.album },
];

// فيديوهات الأرشيف — mp4 خفيف + بوستر لكل واحد
export const videos = [
  { id: 'iftar-4-1', title: 'إفطار الفلاسفة الرابع الجزء الأول', poster: 'videos/iftar-4-1.jpg', src: 'videos/iftar-4-1.mp4', note: '٢:٢٢' },
  { id: 'iftar-4-2', title: 'إفطار الفلاسفة الرابع الجزء الثاني', poster: 'videos/iftar-4-2.jpg', src: 'videos/iftar-4-2.mp4', note: '٢:٢٨' },
  { id: 'iftar-5', title: 'إفطار الفلاسفة الخامس', poster: 'videos/iftar-5.jpg', src: 'videos/iftar-5.mp4', note: '٢:١٩' },
  { id: 'iftar-6', title: 'إفطار الفلاسفة السادس', poster: 'videos/iftar-6.jpg', src: 'videos/iftar-6.mp4', note: '٥:١٠' },
  { id: 'iftar-7', title: 'إفطار الفلاسفة السابع', poster: 'videos/iftar-7.jpg', src: 'videos/iftar-7.mp4', note: '٣:١١' },
  { id: 'laqatat-1', title: 'تجديد القسم 2025', poster: 'videos/laqatat-1.jpg', src: 'videos/laqatat-1.mp4', note: '٠:٥٦' },
];
