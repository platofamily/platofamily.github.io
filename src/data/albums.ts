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

const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
export const arNum = (n: number): string => String(n).split('').map((d) => AR_DIGITS[Number(d)] ?? d).join('');

/** نص العدّاد: صور وفيديوهات، أو الصور بس، أو الفيديوهات بس. */
export function albumCount(a: Album): string {
  const photos = (a.photos || []).length;
  const videos = (a.videos || []).length;
  if (photos && videos) return `${arNum(photos)} صورة و${arNum(videos)} فيديوهات`;
  if (photos) return `${arNum(photos)} صورة`;
  if (videos) return videos === 1 ? 'فيديو واحد' : `${arNum(videos)} فيديوهات`;
  return a.count || '';
}
