/* الألبومات (الإيفنتات): سجل واحد لكل إيفنت — عنوان، تاريخ، وصف، غلاف، صور، فيديوهات.
   المصدر: public/data/albums.json اللي لوحة الإدارة بتنشره. */
import fs from 'node:fs';
import path from 'node:path';

export type AlbumVideo = { src: string; poster: string; title: string; note?: string };
export type Album = {
  id: string;
  title: string;
  date?: string;
  description?: string;
  cover: string;
  count?: string;
  photos?: string[];
  videos?: AlbumVideo[];
  href?: string;
  photosHeading?: string;
  videosHeading?: string;
};

const FILE = path.join(process.cwd(), 'public', 'data', 'albums.json');

export function loadAlbums(): Album[] {
  try {
    const data = JSON.parse(fs.readFileSync(FILE, 'utf8'));
    const list = Array.isArray(data?.albums) ? data.albums : [];
    return list.filter((a: Album) => a && typeof a.id === 'string' && typeof a.title === 'string');
  } catch {
    return [];
  }
}

let titleToId: Map<string, string> | null = null;

/** لينك غلاف الألبوم: يفتح الألبوم نفسه جوه صفحة الميديا. */
export function albumHrefByTitle(title: string): string | null {
  if (!titleToId) titleToId = new Map(loadAlbums().map((a) => [a.title, a.id]));
  const id = titleToId.get(title);
  return id ? `/archive/media/#album-${id}` : null;
}

const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
export const arNum = (n: number): string => String(n).split('').map((d) => AR_DIGITS[Number(d)] ?? d).join('');

/** عدّ صحيح بالعربي: مفرد ومثنى وجمع (٣–١٠ جمع، ١١+ مفرد). */
export function countLabel(kind: 'photo' | 'video', n: number): string {
  if (kind === 'photo') {
    if (n === 1) return 'صورة واحدة';
    if (n === 2) return 'صورتان';
    if (n >= 3 && n <= 10) return `${arNum(n)} صور`;
    return `${arNum(n)} صورة`;
  }
  if (n === 1) return 'فيديو واحد';
  if (n === 2) return 'فيديوهان';
  if (n >= 3 && n <= 10) return `${arNum(n)} فيديوهات`;
  return `${arNum(n)} فيديو`;
}

/** نص العدّاد: صور وفيديوهات، أو الصور بس، أو الفيديوهات بس. */
export function albumCount(a: Album): string {
  const photos = (a.photos || []).length;
  const videos = (a.videos || []).length;
  if (photos && videos) return `${countLabel('photo', photos)} و${countLabel('video', videos)}`;
  if (photos) return countLabel('photo', photos);
  if (videos) return countLabel('video', videos);
  return a.count || '';
}
